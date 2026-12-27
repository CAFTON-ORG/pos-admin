# Cafton POS Admin

The platform admin app for Cafton POS: one admin signs in and manages every account and business on the platform.

- **Users:** list and search every account; block (signed out everywhere at once, can't sign in until unblocked), unblock, or delete.
- **Businesses:** every business users have created, with its owner, member count and status.
- **Business requests:** everyone may own **one** business. When someone who already owns one creates another, pos-web sends it here instead of making it. Approve it (the business is made for them, ready to use, and they get an email) or reject it, optionally with a reason (emailed and shown to them in pos-web).

Sign-in only: no sign-up and no password reset. The one account is seeded in pos-api.

## How it works

pos-admin has no database of its own. It's a Next.js app whose server calls pos-api's platform routes (`/api/platform/*`):

- Pages are server components; changes (sign in, block, approve…) are server actions. The browser never calls pos-api.
- The token pos-api issues at sign-in is kept in an httpOnly cookie on this app, so browser code can't read it. It lasts 12 hours (`PLATFORM_ADMIN_TOKEN_EXPIRY` in pos-api) and signing out revokes it in pos-api.
- A platform admin's token and a POS token can't stand in for each other: pos-api signs them with different keys.

## Run it locally

Needs Node 24 and pnpm, and pos-api running (default `http://localhost:3000`).

1. In **pos-api**, set the admin account in `.env`, then seed it (safe to re-run; re-running with a new password changes it):

   ```sh
   PLATFORM_ADMIN_EMAIL=pos@cafton.com
   PLATFORM_ADMIN_PASSWORD=...        # at least 12 characters
   yarn db:seed:platform-admin
   ```

2. Here:

   ```sh
   cp .env.example .env.local         # API_ORIGIN=http://localhost:3000
   pnpm install
   pnpm dev                           # http://localhost:3002
   ```

| Script           | What it does                         |
| ---------------- | ------------------------------------ |
| `pnpm dev`       | Dev server on port 3002              |
| `pnpm build`     | Production build                     |
| `pnpm start`     | Serve the build on port 3002         |
| `pnpm lint`      | ESLint (shadcn-only UI rules)        |
| `pnpm typecheck` | Route types + `tsc --noEmit`         |

## Deploy (Vercel)

Production runs on Vercel through its GitHub integration: every push to `main` builds a production deployment, and every other branch or PR gets a preview. Vercel holds a production deployment off the custom domain until CI's "Lint and type-check" job passes (Settings → Build and Deployment → Deployment Checks).

Vercel project settings: framework Next.js, root directory `./`, default build, install and output settings (pnpm comes from `packageManager`), Node.js 24 (from `engines`). Set the function region close to pos-api.

`API_ORIGIN` lives in GitHub (Settings → Environments → `production`), like pos-api's and pos-web's settings. After changing it, run **Actions → Production → Run workflow**: it copies it to Vercel's Production environment and redeploys `main` (setup steps are at the top of `.github/workflows/production.yml`). Preview values are set in Vercel directly.

`GET /healthz` returns `200` without calling pos-api. pos-api needs no CORS change: only this app's server calls it.

## Environment

| Variable     | Where       | What                                      |
| ------------ | ----------- | ----------------------------------------- |
| `API_ORIGIN` | server only | pos-api's origin, e.g. `https://api.example.com` |
