import { ConvexError, v, type Infer } from "convex/values";
import { query, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { approvedLoansOf } from "./loans";
import { userMutation, userQuery } from "./lib/auth";
import { today, toolFieldsError, vCategory, vCondition } from "./shared";

const vToolFields = v.object({ name: v.string(), category: vCategory, condition: vCondition, description: v.string() });
type ToolFields = Infer<typeof vToolFields>;

// Availability is derived from loans rather than stored, so it can never drift out of sync:
// a tool is on loan while an approved loan has started. `nextBooking` is the soonest approved
// loan that hasn't ended, so the UI can say "Booked Dec 14 → Dec 16" before it starts.
async function withAvailability(ctx: QueryCtx, tools: Doc<"tools">[]) {
  return Promise.all(
    tools.map(async (tool) => {
      const approved = await approvedLoansOf(ctx, tool._id);
      const upcoming = approved
        .filter((loan) => loan.endDate >= today())
        .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
      return {
        ...tool,
        available: !approved.some((loan) => loan.startDate <= today()),
        nextBooking: upcoming ? { startDate: upcoming.startDate, endDate: upcoming.endDate } : null,
      };
    }),
  );
}

// Same rules for create and update: shared validation, then a trimmed name.
function cleanToolFields(fields: ToolFields): ToolFields {
  const error = toolFieldsError(fields.name, fields.description);
  if (error) throw new ConvexError(error);
  return { ...fields, name: fields.name.trim() };
}

async function requireOwnTool(ctx: QueryCtx, toolId: Id<"tools">, userId: Id<"users">) {
  const tool = await ctx.db.get("tools", toolId);
  if (!tool) throw new ConvexError("Tool not found");
  if (tool.ownerId !== userId) throw new ConvexError("Not your listing");
  return tool;
}

// Home page. No auth, and only name, category and condition leave the server.
// ponytail: scans every tool, paginate once listings reach the thousands.
export const listPublic = query({
  args: {},
  handler: async (ctx) => {
    const tools = await withAvailability(ctx, await ctx.db.query("tools").collect());
    return tools.filter((tool) => tool.available).map(({ _id, name, category, condition }) => ({ _id, name, category, condition }));
  },
});

// "All tools" tab, optionally filtered by category.
export const listAll = userQuery({
  args: { category: v.optional(vCategory) },
  handler: async (ctx, { category }) => {
    const tools = category
      ? await ctx.db.query("tools").withIndex("by_category", (q) => q.eq("category", category)).collect()
      : await ctx.db.query("tools").collect();
    return Promise.all(
      (await withAvailability(ctx, tools)).map(async (tool) => {
        const owner = await ctx.db.get("users", tool.ownerId);
        return {
          ...tool,
          isMine: tool.ownerId === ctx.user._id,
          owner: { name: owner?.name ?? "Unknown", isTrusted: owner?.isTrusted ?? false },
        };
      }),
    );
  },
});

// "My listings" tab.
export const listMine = userQuery({
  args: {},
  handler: async (ctx) =>
    withAvailability(ctx, await ctx.db.query("tools").withIndex("by_owner", (q) => q.eq("ownerId", ctx.user._id)).collect()),
});

export const create = userMutation({
  args: vToolFields,
  handler: async (ctx, fields) => ctx.db.insert("tools", { ...cleanToolFields(fields), ownerId: ctx.user._id }),
});

export const update = userMutation({
  args: { toolId: v.id("tools"), fields: vToolFields },
  handler: async (ctx, { toolId, fields }) => {
    await requireOwnTool(ctx, toolId, ctx.user._id);
    await ctx.db.patch("tools", toolId, cleanToolFields(fields));
  },
});

// Owners remove their own listings; admins can remove any.
export const remove = userMutation({
  args: { toolId: v.id("tools") },
  handler: async (ctx, { toolId }) => {
    if (ctx.user.role === "admin") {
      if (!(await ctx.db.get("tools", toolId))) throw new ConvexError("Tool not found");
    } else {
      await requireOwnTool(ctx, toolId, ctx.user._id);
    }
    const loans = await ctx.db.query("loans").withIndex("by_tool_status", (q) => q.eq("toolId", toolId)).collect();
    if (loans.some((loan) => loan.status === "approved")) {
      throw new ConvexError("Tool is lent out or booked; resolve its loans first");
    }
    // Delete the tool's whole history so nothing points at a missing tool.
    for (const loan of loans) {
      const events = await ctx.db.query("automationEvents").withIndex("by_loan", (q) => q.eq("loanId", loan._id)).collect();
      for (const event of events) await ctx.db.delete("automationEvents", event._id);
      await ctx.db.delete("loans", loan._id);
    }
    await ctx.db.delete("tools", toolId);
  },
});
