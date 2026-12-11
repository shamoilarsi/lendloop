// Endpoints n8n calls. Every request must carry a valid HMAC signature made with N8N_TO_CONVEX_SECRET.
import { httpRouter } from "convex/server";
import { internal } from "./_generated/api";
import { env, httpAction } from "./_generated/server";
import { SIGNATURE_HEADER, TIMESTAMP_HEADER, verify } from "./lib/hmac";

const http = httpRouter();

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const isSigned = (request: Request, body: string) =>
  verify(env.N8N_TO_CONVEX_SECRET, request.headers.get(TIMESTAMP_HEADER), body, request.headers.get(SIGNATURE_HEADER));

http.route({
  path: "/n8n/overdue-loans",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    if (!(await isSigned(request, ""))) return json({ error: "Invalid signature" }, 401);
    return json(await ctx.runQuery(internal.automation.overdueLoans, {}));
  }),
});

http.route({
  path: "/n8n/automation-events",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.text(); // verify the exact bytes that were signed
    if (!(await isSigned(request, body))) return json({ error: "Invalid signature" }, 401);
    try {
      const { loanId, key, kind, status, error } = JSON.parse(body);
      const id = await ctx.runMutation(internal.automation.recordEvent, { loanId, key, kind, status, error });
      return json({ id });
    } catch (e) {
      // Bad JSON or arguments that fail the mutation's validators.
      return json({ error: String(e) }, 400);
    }
  }),
});

export default http;
