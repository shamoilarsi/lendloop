// Everything Convex does with n8n. None of these are callable from the browser.
import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { env, internalAction, internalMutation, internalQuery, type MutationCtx } from "./_generated/server";
import { SIGNATURE_HEADER, TIMESTAMP_HEADER, sign } from "./lib/hmac";
import { type LoanStatus, today, vEventKind, vEventStatus, vLoanStatus } from "./shared";

const MAX_ATTEMPTS = 5;
const RETRY_BASE_MS = 10_000; // 10s, 20s, 40s, 80s

// Called from loan mutations. Scheduled inside the transaction, so the email only goes out if the change commits.
export const scheduleLoanNotification = (ctx: MutationCtx, loanId: Id<"loans">, status: LoanStatus) =>
  ctx.scheduler.runAfter(0, internal.automation.sendLoanNotification, { loanId, status, attempt: 1 });

// Only the fields the email needs: who to tell, and what about.
export const notificationPayload = internalQuery({
  args: { loanId: v.id("loans") },
  handler: async (ctx, { loanId }) => {
    const loan = await ctx.db.get("loans", loanId);
    if (!loan) return null;
    const [tool, borrower, owner] = await Promise.all([
      ctx.db.get("tools", loan.toolId),
      ctx.db.get("users", loan.borrowerId),
      ctx.db.get("users", loan.ownerId),
    ]);
    // A new request goes to the lender; every later change goes to the borrower.
    const recipient = loan.status === "pending" ? owner : borrower;
    if (!tool || !recipient) return null;
    return {
      recipientEmail: recipient.email,
      recipientName: recipient.name,
      toolName: tool.name,
      startDate: loan.startDate,
      endDate: loan.endDate,
    };
  },
});

export const sendLoanNotification = internalAction({
  args: { loanId: v.id("loans"), status: vLoanStatus, attempt: v.number() },
  handler: async (ctx, args) => {
    const key = `${args.loanId}:${args.status}`;
    const payload = await ctx.runQuery(internal.automation.notificationPayload, { loanId: args.loanId });
    if (!payload) return; // loan or tool was removed in the meantime
    const body = JSON.stringify({ key, loanId: args.loanId, status: args.status, ...payload });
    const timestamp = String(Date.now());
    try {
      const res = await fetch(env.N8N_NOTIFY_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          [TIMESTAMP_HEADER]: timestamp,
          [SIGNATURE_HEADER]: await sign(env.CONVEX_TO_N8N_SECRET, timestamp, body),
        },
        body,
      });
      if (!res.ok) throw new Error(`n8n responded ${res.status}`);
    } catch (error) {
      if (args.attempt < MAX_ATTEMPTS) {
        const delay = RETRY_BASE_MS * 2 ** (args.attempt - 1);
        await ctx.scheduler.runAfter(delay, internal.automation.sendLoanNotification, { ...args, attempt: args.attempt + 1 });
      } else {
        // Out of retries: record it so the failure shows on the loan instead of disappearing.
        await ctx.runMutation(internal.automation.recordEvent, {
          loanId: args.loanId,
          key,
          kind: "notification",
          status: "failed",
          error: String(error),
        });
      }
    }
  },
});

// Approved loans past their end date that haven't had today's reminder yet.
export const overdueLoans = internalQuery({
  args: {},
  handler: async (ctx) => {
    const day = today();
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_status_end", (q) => q.eq("status", "approved").lt("endDate", day))
      .collect();
    const rows = await Promise.all(
      loans.map(async (loan) => {
        const key = `${loan._id}:reminder:${day}`;
        const done = await ctx.db.query("automationEvents").withIndex("by_key", (q) => q.eq("key", key)).unique();
        if (done?.status === "sent") return null;
        const [tool, borrower] = await Promise.all([ctx.db.get("tools", loan.toolId), ctx.db.get("users", loan.borrowerId)]);
        if (!tool || !borrower) return null;
        return {
          loanId: loan._id,
          key,
          borrowerEmail: borrower.email,
          borrowerName: borrower.name,
          toolName: tool.name,
          endDate: loan.endDate,
        };
      }),
    );
    return rows.filter((row) => row !== null);
  },
});

// Idempotent: one row per key. A retry of the same write-back changes nothing,
// and a later "sent" can replace an earlier "failed", never the other way round.
export const recordEvent = internalMutation({
  args: { loanId: v.id("loans"), key: v.string(), kind: vEventKind, status: vEventStatus, error: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.key.startsWith(`${args.loanId}:`)) throw new Error("Key does not belong to this loan");
    if (!(await ctx.db.get("loans", args.loanId))) throw new Error("Loan not found");
    const existing = await ctx.db.query("automationEvents").withIndex("by_key", (q) => q.eq("key", args.key)).unique();
    if (!existing) return ctx.db.insert("automationEvents", args);
    if (existing.status !== "sent") await ctx.db.patch("automationEvents", existing._id, { status: args.status, error: args.error });
    return existing._id;
  },
});
