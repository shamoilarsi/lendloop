import { defineApp } from "convex/server";
import { v } from "convex/values";

// Declared so a deploy fails early when one is missing.
const app = defineApp({
  env: {
    CLERK_JWT_ISSUER_DOMAIN: v.string(),
    CONVEX_TO_N8N_SECRET: v.string(),
    N8N_TO_CONVEX_SECRET: v.string(),
    N8N_NOTIFY_WEBHOOK_URL: v.string(),
  },
});

export default app;
