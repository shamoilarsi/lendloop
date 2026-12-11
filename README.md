# LendLoop

LendLoop is a neighbourhood tool-lending board. Neighbours list tools they're willing to lend, ask to borrow each other's tools for a date range, and get emails and overdue reminders sent by n8n.

| Part | Used for |
|---|---|
| Next.js (App Router) + Mantine | Public page and dashboard |
| Clerk | Sign-in |
| Convex | Database, backend functions, role checks, HTTP endpoints for n8n |
| n8n (Docker) + ngrok | Request emails, daily overdue reminders, error alerts |

## How it fits together

```
Browser ──Clerk token──▶ Convex queries/mutations (roles checked here)
                               │
            loan created or status changed
                               ▼
        Convex action ──signed POST──▶ n8n "Loan notification" ──▶ email
                               ▲                                    │
                               └──── signed write-back ◀────────────┘
                                     /n8n/automation-events

n8n "Overdue reminders" (daily 09:00) ──signed GET /n8n/overdue-loans──▶ Convex
        └── email each borrower ──signed write-back──▶ Convex
```

- **Public page (`/`).** Shows the tools available today: name and category only. The list is rendered on the server, then stays live in the browser.
- **Dashboard (`/dashboard`).**
  - **All tools:** filter by category; the filter is kept in the URL (`?category=Garden`), so a filtered view can be shared.
  - **My listings, My requests, Incoming requests.**
  - **Admin:** shown to admins only.
- **Loan status:** `pending` → `approved` or `declined` → `returned`. Only the tool's owner can set approved, declined or returned. Approving is refused if the dates overlap a loan that's already approved.
- **Automation activity:** each loan shows its latest result, for example "Reminder sent 2 days ago".

## Roles

Every Convex function checks the caller's role and ownership on the server, so hiding a button in the UI is never the only protection. The wrappers that do this are in `convex/lib/auth.ts`: `userQuery`, `userMutation`, `adminQuery` and `adminMutation`.

| | user | admin |
|---|---|---|
| Create, edit, delete own listings | ✓ | ✓ |
| Request, approve, decline, mark returned (own tools and own requests only) | ✓ | ✓ |
| Remove any listing | | ✓ |
| View all loans | | ✓ |
| Mark a lender as Trusted | | ✓ |

New users always start as `user`. An admin can only be made from the command line:

```bash
npx convex run users:setRole '{"email":"you@example.com","role":"admin"}'
```

## Integration security

- **Signed in both directions.** Each request carries an HMAC-SHA256 signature of `timestamp.body`, in the `x-lendloop-signature` and `x-lendloop-timestamp` headers.
- **Checked on arrival.** The receiver compares signatures in constant time and rejects anything older than 5 minutes.
- **Separate secrets per direction:**
  - `CONVEX_TO_N8N_SECRET` signs Convex → n8n.
  - `N8N_TO_CONVEX_SECRET` signs n8n → Convex.
- **No secrets in the workflow files.** The workflows read secrets from environment variables (`$env`) and from n8n credentials, so the exported JSON in `n8n/workflows/` holds none.
- **Only webhooks are public.** ngrok exposes just `/webhook/*` (see `n8n/ngrok-policy.yml`); the n8n editor stays on localhost.
- **Duplicate-safe write-backs.** Each write-back has a unique key, so a retry can't create a second record or a second reminder:
  - `loanId:status` for request emails
  - `loanId:reminder:YYYY-MM-DD` for reminders
- **Retries:**
  - Convex retries the webhook up to 5 times (10s, 20s, 40s, 80s).
  - n8n retries email sending and HTTP calls 3 times.
- **Failures are recorded, never silent.**
  - A failed email is still written back to Convex with status `failed` and shows on the loan.
  - A failed workflow run triggers the "Error alert" workflow, which emails `ALERT_EMAIL`.

## Data minimisation

- **Public page:** shows tool name and category only. No owner, condition or description is exposed, and `tools.listPublic` returns nothing more than those fields.
- **Webhook payload to n8n:** only what the email needs: recipient email and name, tool name, loan dates and new status, plus the loan ID and duplicate-check key for the write-back. No user IDs, roles or the other party's details.
- **Overdue loans endpoint:** returns only borrower email and name, tool name, end date, loan ID and duplicate-check key, and skips loans whose reminder was already sent today.
- **Write-backs from n8n:** carry only loan ID, kind, status and the duplicate-check key. Email contents are never sent back or stored.
- **User records:** Convex keeps name, email, role and the Trusted flag. Passwords and sessions stay with Clerk.
- **Who sees what in the dashboard:** a lender sees a borrower's name only on requests for their own tools; only admins see the full user and loan lists.

## Setup

You need Node 20+, pnpm, Docker, and ngrok with a free static domain.

### 1. App and Convex

```bash
pnpm install
npx convex dev
```

`npx convex dev` creates the Convex deployment and writes `CONVEX_DEPLOYMENT`, `NEXT_PUBLIC_CONVEX_URL` and `NEXT_PUBLIC_CONVEX_SITE_URL` to `.env.local`.

### 2. Clerk

1. Create a Clerk application.
2. Add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` to `.env.local`.
3. In the Clerk dashboard, turn on the **Convex integration**. It adds `aud: "convex"` to session tokens.
4. Under **Sessions → Customize session token**, set these claims:
   ```json
   { "aud": "convex", "email": "{{user.primary_email_address}}", "name": "{{user.full_name}}" }
   ```

### 3. Generate secrets

Generate three random values:

```bash
openssl rand -hex 32
```

Use one each for `N8N_ENCRYPTION_KEY`, `CONVEX_TO_N8N_SECRET` and `N8N_TO_CONVEX_SECRET`.

### 4. Convex environment variables

These are stored on the Convex deployment, not in `.env.local`:

```bash
npx convex env set CLERK_JWT_ISSUER_DOMAIN https://<your-app>.clerk.accounts.dev
npx convex env set CONVEX_TO_N8N_SECRET <secret>
npx convex env set N8N_TO_CONVEX_SECRET <secret>
npx convex env set N8N_NOTIFY_WEBHOOK_URL https://<your-ngrok-domain>/webhook/loan-events
```

### 5. n8n

1. Copy `n8n/.env.example` to `n8n/.env` and fill it in. `CONVEX_SITE_URL` is the `.convex.site` URL from step 1.
2. Start n8n and import the workflows (run these from `n8n/`):

   ```bash
   docker compose up -d
   ```

   ```bash
   docker compose cp workflows n8n:/tmp/workflows
   ```

   ```bash
   docker compose exec n8n n8n import:workflow --separate --input=/tmp/workflows
   ```

3. In the editor at http://localhost:5678, create an **SMTP credential** named **LendLoop SMTP**. A Mailtrap sandbox works for testing.
4. Select that credential in the **Send email** node (workflow "Deliver") and the **Email admin** node (workflow "Error alert").
5. Publish the workflows in this order: **Deliver**, **Error alert**, **Loan notification**, **Overdue reminders**. Deliver and Error alert go first because the other two call them.

### 6. Run

Run each of these in its own terminal:

```bash
npx convex dev
```

```bash
pnpm dev
```

```bash
ngrok http 5678 --url https://<your-ngrok-domain> --traffic-policy-file n8n/ngrok-policy.yml
```

Open http://localhost:3000, sign in, then make yourself admin with the `setRole` command above.

To try the overdue workflow without waiting for 09:00, open **Overdue reminders** in n8n and click **Run now**.

## Project layout

```
convex/          schema, functions, role wrappers (lib/auth.ts), HMAC (lib/hmac.ts), HTTP endpoints (http.ts)
convex/shared.ts constants, validators and rules shared by server and UI
src/app/         public page and /dashboard
src/components/  UI; dashboard tabs live in components/dashboard
src/lib/         client helpers: routes, toasts, current-user hook, formatting
n8n/             docker-compose, ngrok policy, exported workflows
```

## Known limits

- **Availability and overdue status don't update at midnight on their own.** Convex queries re-run when data changes, not when the date changes. A page left open overnight shows yesterday's state until something changes. A daily Convex cron would fix it.
- **Overlapping pending requests stay pending.** Approving one request doesn't decline other pending requests for the same dates; the lender declines them by hand.
