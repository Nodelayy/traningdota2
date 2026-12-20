# Dota Training Hub — starter

A private-per-player Dota 2 training log. Steam OpenID is used to identify a player; the app does **not** ask for or store Steam passwords or Steam Guard codes.

## Architecture

- Next.js pages/API routes
- Steam OpenID 2.0 for sign-in
- Iron Session: encrypted, HttpOnly, SameSite=Lax session cookie
- Supabase Postgres: workout records, partitioned by verified Steam ID
- Deploy on Vercel; source on GitHub

## Before running

Requirements: Node.js 20+ and a Supabase project.

1. Create a Supabase project.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. In Supabase Project Settings → API, copy the Project URL and `service_role` key.
4. Copy `.env.example` to `.env.local` and fill in:
   - `APP_URL=http://localhost:3000`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SESSION_PASSWORD` (generate with `openssl rand -base64 32`)
5. Install and run:

```bash
npm install
npm run dev
```

6. Open http://localhost:3000 and use **Войти через Steam**.

## Deploy

1. Push this repository to GitHub.
2. Import it into Vercel.
3. Add all four environment variables in Vercel Project Settings → Environment Variables.
4. Set `APP_URL` to the exact production URL, e.g. `https://your-app.vercel.app`.
5. Redeploy after setting environment variables.

Steam OpenID uses a return URL generated from `APP_URL`; no Steam password, Steam Guard code, or Steam Web API key is required for this sign-in flow.

## Security notes — read before public launch

- Never commit `.env.local` or paste secrets into source files.
- `SUPABASE_SERVICE_ROLE_KEY` is privileged and must remain server-only. It is intentionally not prefixed with `NEXT_PUBLIC_`.
- All workout reads and writes derive `steam_id` from the verified server-side session. The API ignores any client-supplied owner ID.
- The database table has RLS enabled and no browser-facing policies. Do not add a public SELECT/INSERT policy.
- Keep dependencies updated and enable GitHub secret scanning.
- This is a starter implementation, not a completed security audit. Before inviting other users, add rate limiting to sign-in and write endpoints, CSRF/origin protections for state-changing requests, monitoring, backups, and a review of Steam OpenID callback behavior in the deployed environment.
- Steam OpenID authenticates identity; it does not grant access to private Steam profile data or match history. Public match/stat integrations can be added separately where permitted.
- Valve/Steam branding and services are not affiliated with this project.
