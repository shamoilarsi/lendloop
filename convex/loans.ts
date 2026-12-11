import { ConvexError, v } from "convex/values";
import type { QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { scheduleLoanNotification } from "./automation";
import { adminQuery, userMutation, userQuery } from "./lib/auth";
import {
  ALLOWED_TRANSITIONS,
  type DateRange,
  dateRangeError,
  PENDING_BADGE_CAP,
  rangesOverlap,
  today,
  vLenderDecision,
} from "./shared";

// Approved loans decide both availability (tools.ts) and date clashes (below), so they're read in one place.
export const approvedLoansOf = (ctx: QueryCtx, toolId: Id<"tools">) =>
  ctx.db
    .query("loans")
    .withIndex("by_tool_status", (q) => q.eq("toolId", toolId).eq("status", "approved"))
    .collect();

async function clashesWithApprovedLoan(ctx: QueryCtx, toolId: Id<"tools">, range: DateRange, ignoreLoanId?: Id<"loans">) {
  const approved = await approvedLoansOf(ctx, toolId);
  return approved.some((loan) => loan._id !== ignoreLoanId && rangesOverlap(loan, range));
}

// Adds what the UI shows: tool name, both parties' names, overdue flag, recent automation activity.
async function withDisplayFields(ctx: QueryCtx, loans: Doc<"loans">[]) {
  return Promise.all(
    loans.map(async (loan) => {
      const [tool, borrower, owner, events] = await Promise.all([
        ctx.db.get("tools", loan.toolId),
        ctx.db.get("users", loan.borrowerId),
        ctx.db.get("users", loan.ownerId),
        ctx.db.query("automationEvents").withIndex("by_loan", (q) => q.eq("loanId", loan._id)).order("desc").take(3),
      ]);
      return {
        ...loan,
        toolName: tool?.name ?? "Removed tool",
        borrowerName: borrower?.name ?? "Unknown",
        ownerName: owner?.name ?? "Unknown",
        overdue: loan.status === "approved" && loan.endDate < today(),
        activity: events.map(({ _creationTime, kind, status }) => ({ at: _creationTime, kind, status })),
      };
    }),
  );
}

export const request = userMutation({
  args: { toolId: v.id("tools"), startDate: v.string(), endDate: v.string() },
  handler: async (ctx, { toolId, startDate, endDate }) => {
    const error = dateRangeError(startDate, endDate);
    if (error) throw new ConvexError(error);
    const tool = await ctx.db.get("tools", toolId);
    if (!tool) throw new ConvexError("Tool not found");
    if (tool.ownerId === ctx.user._id) throw new ConvexError("You can't borrow your own tool");
    if (await clashesWithApprovedLoan(ctx, toolId, { startDate, endDate })) {
      throw new ConvexError("The tool is already booked for some of those dates");
    }
    const loanId = await ctx.db.insert("loans", {
      toolId,
      ownerId: tool.ownerId,
      borrowerId: ctx.user._id,
      startDate,
      endDate,
      status: "pending",
    });
    await scheduleLoanNotification(ctx, loanId, "pending");
    return loanId;
  },
});

// Approve, decline or mark returned. Only the tool's owner may do this.
export const setStatus = userMutation({
  args: { loanId: v.id("loans"), status: vLenderDecision },
  handler: async (ctx, { loanId, status }) => {
    const loan = await ctx.db.get("loans", loanId);
    if (!loan) throw new ConvexError("Request not found");
    if (loan.ownerId !== ctx.user._id) throw new ConvexError("Only the lender can do this");
    if (!ALLOWED_TRANSITIONS[loan.status].includes(status)) {
      throw new ConvexError(`Can't change a ${loan.status} request to ${status}`);
    }
    // Mutations are serializable transactions, so two overlapping approvals can't both succeed.
    if (status === "approved" && (await clashesWithApprovedLoan(ctx, loan.toolId, loan, loanId))) {
      throw new ConvexError("Another approved loan overlaps these dates");
    }
    await ctx.db.patch("loans", loanId, { status });
    await scheduleLoanNotification(ctx, loanId, status);
  },
});

// "My requests" tab: what I asked to borrow.
export const listMyRequests = userQuery({
  args: {},
  handler: async (ctx) =>
    withDisplayFields(ctx, await ctx.db.query("loans").withIndex("by_borrower", (q) => q.eq("borrowerId", ctx.user._id)).order("desc").collect()),
});

// "Incoming requests" tab: what others asked to borrow from me.
export const listIncomingRequests = userQuery({
  args: {},
  handler: async (ctx) =>
    withDisplayFields(ctx, await ctx.db.query("loans").withIndex("by_owner", (q) => q.eq("ownerId", ctx.user._id)).order("desc").collect()),
});

// Dates the borrow calendar greys out. Only dates leave the server, never who booked them.
export const bookedRanges = userQuery({
  args: { toolId: v.id("tools") },
  handler: async (ctx, { toolId }) =>
    (await approvedLoansOf(ctx, toolId))
      .filter((loan) => loan.endDate >= today())
      .map(({ startDate, endDate }) => ({ startDate, endDate })),
});

// Sidebar badge. Reads at most PENDING_BADGE_CAP + 1 rows; the UI shows "9+" past the cap.
export const countPendingIncoming = userQuery({
  args: {},
  handler: async (ctx) =>
    (
      await ctx.db
        .query("loans")
        .withIndex("by_owner_status", (q) => q.eq("ownerId", ctx.user._id).eq("status", "pending"))
        .take(PENDING_BADGE_CAP + 1)
    ).length,
});

export const listAll = adminQuery({
  args: {},
  handler: async (ctx) => withDisplayFields(ctx, await ctx.db.query("loans").order("desc").collect()),
});
