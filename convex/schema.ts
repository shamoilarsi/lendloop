import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { vCategory, vCondition, vEventKind, vEventStatus, vLoanStatus, vRole } from "./shared";

export default defineSchema({
  users: defineTable({
    tokenIdentifier: v.string(),
    name: v.string(),
    email: v.string(),
    role: vRole,
    isTrusted: v.boolean(),
  })
    .index("by_token", ["tokenIdentifier"])
    .index("by_email", ["email"]),

  tools: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    category: vCategory,
    condition: vCondition,
    description: v.string(),
  })
    .index("by_owner", ["ownerId"])
    .index("by_category", ["category"]),

  // A borrow request; it becomes a loan once approved.
  loans: defineTable({
    toolId: v.id("tools"),
    ownerId: v.id("users"), // copied from the tool so "incoming requests" is one index lookup
    borrowerId: v.id("users"),
    startDate: v.string(),
    endDate: v.string(),
    status: vLoanStatus,
  })
    .index("by_tool_status", ["toolId", "status"])
    .index("by_owner", ["ownerId"])
    .index("by_owner_status", ["ownerId", "status"])
    .index("by_borrower", ["borrowerId"])
    .index("by_status_end", ["status", "endDate"]),

  // What n8n did for a loan. `key` makes write-backs idempotent: one row per event.
  automationEvents: defineTable({
    loanId: v.id("loans"),
    key: v.string(),
    kind: vEventKind,
    status: vEventStatus,
    error: v.optional(v.string()),
  })
    .index("by_key", ["key"])
    .index("by_loan", ["loanId"]),
});
