import { ConvexError, v } from "convex/values";
import { internalMutation, mutation } from "./_generated/server";
import { adminMutation, adminQuery, userQuery } from "./lib/auth";
import { vRole } from "./shared";

// Called by the client right after sign-in: copies the Clerk identity into our users table.
export const saveCurrent = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError("Sign in first");
    // Email is how lenders get notified and how admins are granted, so a missing claim is a setup error.
    if (!identity.email) throw new ConvexError("Your sign-in is missing an email. Add the email claim to the Clerk session token.");
    const email = identity.email;
    const name = identity.name ?? email;
    const existing = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();
    if (existing) {
      if (existing.name !== name || existing.email !== email) await ctx.db.patch("users", existing._id, { name, email });
      return existing._id;
    }
    // First visit = sign-up. New users are never admins: roles are only granted through setRole below.
    return ctx.db.insert("users", { tokenIdentifier: identity.tokenIdentifier, name, email, role: "user", isTrusted: false });
  },
});

export const current = userQuery({ args: {}, handler: async (ctx) => ctx.user });

export const listAll = adminQuery({
  args: {},
  handler: async (ctx) =>
    (await ctx.db.query("users").collect()).map(({ _id, name, email, role, isTrusted }) => ({ _id, name, email, role, isTrusted })),
});

export const setTrusted = adminMutation({
  args: { userId: v.id("users"), isTrusted: v.boolean() },
  handler: async (ctx, { userId, isTrusted }) => {
    if (!(await ctx.db.get("users", userId))) throw new ConvexError("User not found");
    await ctx.db.patch("users", userId, { isTrusted });
  },
});

// Not callable from the browser. Grant the first admin from a terminal:
// npx convex run users:setRole '{"email":"you@example.com","role":"admin"}'
export const setRole = internalMutation({
  args: { email: v.string(), role: vRole },
  handler: async (ctx, { email, role }) => {
    const user = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email)).first();
    if (!user) throw new ConvexError("No user with that email has signed in yet");
    await ctx.db.patch("users", user._id, { role });
  },
});
