# Recal

Recal is a patient advocacy web app. It helps patients — especially those
whose pain and symptoms get dismissed — understand their own medical records
in plain language, log symptoms with server timestamps, and build a
professional paper trail: visit prep sheets, visit records, and letters that
exercise rights patients already hold under HIPAA.

Recal provides information to discuss with your care team. It is not medical
advice, diagnosis, or treatment.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase: auth, Postgres (with row-level security on every table), file storage
- Anthropic API (Claude) for the record flag engine — server-side only
- `@react-pdf/renderer` for PDF exports
- Deploys on Vercel

## Setup (once)

1. **Create a Supabase project** at [supabase.com](https://supabase.com).
2. **Run the schema.** In the Supabase dashboard, open SQL Editor, paste the
   contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This
   creates the tables, row-level security policies, the signup trigger, and
   two private storage buckets.
3. **Get an Anthropic API key** at [console.anthropic.com](https://console.anthropic.com).
4. **Configure environment variables.** Copy `.env.example` to `.env.local`
   and fill in the values. The service-role key and Anthropic key are
   server-only secrets — never commit them and never prefix them with
   `NEXT_PUBLIC_`.
5. **Set the auth redirect URL.** In Supabase → Authentication → URL
   Configuration, set the Site URL to your deployed URL (or
   `http://localhost:3000` in development) and add
   `https://your-domain/auth/callback` to the redirect allow list.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy (Vercel)

Import the repo in Vercel, add the same four environment variables from
`.env.example` in Project Settings → Environment Variables, and deploy.
Then update the Supabase Site URL / redirect list to the production domain.

## Where things live

- `app/` — routes. Public pages at the root; the signed-in app lives in
  `app/(app)/`; server-side API routes in `app/api/`.
- `lib/supabase/` — Supabase client factories (browser, server, service-role).
- `lib/flag-engine.ts` — the flag engine system prompt, JSON schema, and
  validation.
- `supabase/schema.sql` — the entire database, in one reviewable file.
- `proxy.ts` — session refresh and signed-out redirects for protected routes.

## Product rules the code enforces

- Every screen showing AI output carries the disclaimer above.
- Symptom log entries are immutable at the database level (no UPDATE
  policy); corrections are appended notes.
- Deleting a record or an account is a true, permanent delete.
- The Anthropic API key is used only in server routes; it is never sent to
  the browser.
- Free tier: 2 record analyses per calendar month (metered by timestamps
  only, in `analysis_events`).
