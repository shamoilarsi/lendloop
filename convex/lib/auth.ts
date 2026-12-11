// Every public function is built from these wrappers, so access rules run on the server for every call.
import { customCtx, customMutation, customQuery } from "convex-helpers/server/customFunctions";
import { ConvexError } from "convex/values";
import { mutation, query, type QueryCtx } from "../_generated/server";
import type { Doc } from "../_generated/dataModel";

async function requireUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError("Sign in first");
  const user = await ctx.db
    .query("users")
    .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
    .unique();
  if (!user) throw new ConvexError("User not stored yet");
  return user;
}

function requireAdmin(user: Doc<"users">) {
  if (user.role !== "admin") throw new ConvexError("Admins only");
  return user;
}

export const userQuery = customQuery(query, customCtx(async (ctx) => ({ user: await requireUser(ctx) })));
export const userMutation = customMutation(mutation, customCtx(async (ctx) => ({ user: await requireUser(ctx) })));
export const adminQuery = customQuery(query, customCtx(async (ctx) => ({ user: requireAdmin(await requireUser(ctx)) })));
export const adminMutation = customMutation(
  mutation,
  customCtx(async (ctx) => ({ user: requireAdmin(await requireUser(ctx)) })),
);
