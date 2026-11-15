# Deployment guide

Nothing here has been deployed. This is the plan and checklist for taking the
portfolio to production.

## Architecture

| Part | Tech | Runs as |
|---|---|---|
| `frontend/` | React 19 + Vite 8 SPA | Static files (`npm run build` → `frontend/dist/`) |
| `frontend/server/contact/` | `/api/contact` handler (reCAPTCHA + Resend) | **Only exists in `vite dev` today** (see below) |
| `backend/` | Keystone 6 (core 8) + Prisma 7 + SQLite | Long-running Node server (GraphQL API + Admin UI) |

The frontend reads public content (About, Contact, Traits, Skills) from Keystone's
GraphQL API. Content can only be changed by a signed-in admin.

## 1. Blocker: the contact form endpoint

`/api/contact` is registered by `frontend/server/devApiPlugin.ts`, a Vite
dev-server plugin. A static production build has **no** `/api/contact`, so the
form would fail in production.

The handler is already written against the standard `Request`/`Response` API
(`handleContactRequest(request, env)`), so it can be wrapped as a serverless
function with little code:

- **Vercel**: `frontend/api/contact.ts` exporting `POST(request)` that calls
  `handleContactRequest(request, process.env)`.
- **Netlify**: a function in `netlify/functions/contact.ts` with a redirect from
  `/api/contact`.
- **Or** mount it in Keystone with `server.extendExpressApp` (then the form posts
  to the backend URL and CORS applies).

Pick one before launch. Rate limiting (per-IP) is recommended in addition to
reCAPTCHA.

## 2. Frontend

- Build: `cd frontend && npm ci && npm run build` → output `frontend/dist/`.
- Hosting: any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages*).
  *GitHub Pages cannot run the contact function.
- **SPA fallback**: routes `/skills` and `/contact` are client-side, so the host
  must rewrite unknown paths to `/index.html` (Netlify `_redirects`:
  `/* /index.html 200`; Vercel does this for Vite projects).
- Environment variables (build time, public):
  - `VITE_GRAPHQL_URL` = `https://<backend-domain>/api/graphql`
  - `VITE_RECAPTCHA_SITE_KEY` = production site key (replace Google's test key)
- Server-only variables (contact function): `RECAPTCHA_SECRET_KEY`,
  `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (needs a domain
  verified in Resend). **Never** prefix these with `VITE_`.
- HTTPS and the custom domain are configured in the host's dashboard.

## 3. Backend (Keystone)

- Needs a **long-running Node 20+ server with a persistent disk** (not
  serverless): e.g. Render (web service + disk), Railway (service + volume),
  Fly.io (machine + volume). Run **one instance** only (see SQLite below).
- Build and start:
  ```bash
  cd backend
  npm ci
  npm run build      # keystone build
  npm run start      # keystone start
  ```
- Environment variables (see `backend/.env.example`):
  - `NODE_ENV=production`
  - `SESSION_SECRET` — 32+ random characters. Startup fails without it in production.
  - `CORS_ORIGIN=https://<frontend-domain>` (comma-separated for several)
  - `DATABASE_URL=file:/data/keystone.db` (path on the persistent disk)
- Admin UI: `https://<backend-domain>/` (sign-in required). In production no
  admin is auto-created; copy the existing database (which already has your
  admin) or create the first admin deliberately.
- GraphQL playground is disabled automatically when `NODE_ENV=production`.

### Access control (already in place)

- `User`: no public access; signed-in admins only.
- `Skill`, `Trait`, `About`, `Contact`: public read, write only when signed in.
- Do not put private data in `Contact`: everything in it is public.

## 4. Database (SQLite)

SQLite is fine for a low-traffic portfolio **if**:

- the file lives on a **persistent disk** (ephemeral filesystems on Render free
  tier, Heroku, serverless, etc. lose it on every deploy/restart), and
- only **one** app instance writes to it (no horizontal scaling).

If you need multiple instances or a managed backup story, move to PostgreSQL
(Keystone supports `provider: 'postgresql'`). That is a migration project and
should be planned separately.

### Schema changes

Development uses `keystone dev`, which syncs the schema with `prisma db push`
(no migration files exist yet). For production, before the first deploy:

1. Generate a baseline migration from the current schema and mark it as applied
   on the existing database (`prisma migrate diff` + `prisma migrate resolve --applied`).
2. From then on, create migrations for schema changes and run them on deploy
   (`keystone start --with-migrations`).

Always back up `keystone.db` before applying a migration.

### Moving the current data

Upload a copy of `backend/keystone.db` to the persistent disk (stop the server
while copying). A pre-redesign backup is kept locally in `backend/backups/`
(git-ignored).

### Backups

Schedule a copy of the database file (e.g. daily `sqlite3 keystone.db ".backup ..."`
to object storage). Test a restore at least once.

## 5. Release checklist

- [ ] Contact endpoint implemented for the chosen host (section 1)
- [ ] Production reCAPTCHA keys and verified Resend sender domain
- [ ] `SESSION_SECRET`, `CORS_ORIGIN`, `DATABASE_URL`, `NODE_ENV` set on the backend
- [ ] `VITE_GRAPHQL_URL` points at the HTTPS backend
- [ ] Persistent disk mounted; database copied; single instance
- [ ] Prisma baseline migration created and marked applied
- [ ] Admin password is strong; no default `admin@example.com` user in production
- [ ] SPA fallback rewrite configured
- [ ] `npm test`, `npm run lint`, `npm run build` pass in `frontend/`
- [ ] Backend type errors from missing `@types/*` packages reviewed (pre-existing)
- [ ] `npm audit` reviewed in both packages
- [ ] Database backup scheduled
- [ ] Smoke test: every page loads, Admin UI sign-in works, contact form delivers
