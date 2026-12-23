# Portfolio frontend

React 19 + TypeScript + Vite. Content (profile, traits, skills) comes from the
Keystone backend in `../backend` through GraphQL. The contact form posts to
`/api/contact`, a small server endpoint that checks reCAPTCHA and sends the
email through Resend.

```bash
npm install
npm run dev      # http://localhost:5173 (also serves /api/contact)
npm test         # Vitest
npm run lint
npm run build    # type-check + static build in dist/
```

Copy `.env.example` to `.env.local` and fill it in. Variables prefixed with
`VITE_` are public (bundled into the browser JavaScript); the others are
secrets that only the server reads.

## Folder structure

The code is split by **where it runs**:

| Folder    | Runs in            | May import from        |
|-----------|--------------------|------------------------|
| `src/`    | Browser            | `src/`, `shared/`      |
| `server/` | Node (Vite dev)    | `server/`, `shared/`   |
| `shared/` | Browser **and** Node | `shared/` only       |

`shared/` is compiled by both `tsconfig.app.json` and `tsconfig.node.json`, so
its imports need the `.ts` extension and it must never import browser or
server code.

```
server/
  devApiPlugin.ts       Vite plugin: mounts /api/contact on the dev server
  apiResponse.ts        Builds every API response (apiSuccess, apiError)
  contact/              handler (HTTP flow), recaptcha (Google), email (Resend)
shared/
  api.types.ts          ApiResponse contract of our API (ok, code, message)
  contact.types.ts      ContactFields, ContactPayload, ContactErrors...
  contact.validation.ts CONTACT_LIMITS and validateContact (both sides use it)
src/
  config/               Environment variables (every VITE_* read)
  constants/            Static data: skill categories, logo and icon maps
  types/                Browser-only domain types (no runtime code)
  services/             Talk to the outside world (GraphQL, /api/contact)
  hooks/                React state and data loading
  utils/                Pure functions (no React, no requests)
  components/           Reusable UI, one folder each
  pages/                One folder per route
  layout/               MainLayout: navbar, <Outlet>, footer
  routes/               Paths and router
  Styles/               All the CSS (see below)
```

### Styles

`main.tsx` imports only `src/Styles/index.css`, which imports the rest:

- `variables.css`: colors, typography, spacing, radii and shadow.
- `reset.css` and `global.css`: base rules and shared classes (`.container`,
  `.card`, `.button`, `.error-text`).
- One file per section: `layout`, `navbar`, `footer`, `headings`, `about`,
  `traits`, `skills`, `contact`, `social-links` and `status-message`.

Classes are global, so each one starts with its block name:
`.navbar__link`, and `.navbar__link--active` for a variant.

### Where a type goes

- Used by the browser **and** the server → `shared/*.types.ts`.
- A domain type used by several browser files → `src/types/` (`profile.types.ts`, `skill.types.ts`).
- Used by a single file (component props, `ProfileResponse`, `AsyncState`) → stays in that file.

Classes such as `ContactError` or `GraphQLRequestError` are runtime code, so
they live in their service, not in `types/`.

### Naming

Files are named `<domain>.<role>.ts`, with the domain in singular:
`skill.service.ts`, `skill.util.ts`, `skill.types.ts`, `skill.constants.ts`.
Components and pages are `Name.component.tsx`. Tests sit next to the file they
test (`*.test.ts`).

"Contact" means two different things, kept apart by name:

- `ContactDetails` — public details edited in Keystone (intro, links).
- `ContactPayload` — the message a visitor sends through the form.

## Data flows

### Profile (About, Contact intro, footer)

```
MainLayout
  └─ useAsyncData(fetchProfile)          loading / error / success + retry
       └─ profile.service                maps the raw GraphQL arrays to Profile
            └─ graphql.service           POST to Keystone, throws on errors
                 └─ Keystone /api/graphql
MainLayout ─ <Outlet context={profile}> ─ useProfile() in About and Contact
           └─ props ─ Footer (name, social links)
```

The profile is requested **once** for the whole site. The pages read it from
the router outlet context instead of fetching it again.

### Skills

```
Skills page
  └─ useAsyncData(fetchSkills) ─ skill.service ─ graphql.service ─ Keystone
  └─ groupSkillsByCategory (utils) ─ SkillCategory ─ SkillLogo
```

### Contact form

```
Browser                                   Server (/api/contact)
ContactForm                               devApiPlugin (Node req -> Web Request)
  └─ useContactForm                         └─ handler
       ├─ validateContact (shared)               ├─ size + JSON checks
       ├─ contactDraft.service (memory)          ├─ validateContact (shared, again)
       └─ contact.service ── POST ──────────►    ├─ verifyRecaptcha (Google)
                                                 └─ sendContactEmail (Resend)
```

- Validation runs twice: in the browser for instant feedback and on the server
  because the browser can be bypassed.
- reCAPTCHA is verified before any email is sent, so bots cannot use up the
  Resend quota.
- `contactDraft.service` keeps the typed fields in memory while navigating
  between pages. It makes no request and never stores the reCAPTCHA token.

### Loading and errors

`useAsyncData` cancels the request with an `AbortController` when the component
unmounts, so a late response never updates a page that is gone. Services throw
on any failure; the hook turns that into a generic message and the page shows
it with a "Try again" button (`StatusMessage`).

## Error handling

Each layer has one job:

| Layer | File | Job |
|-------|------|-----|
| Contract | `shared/api.types.ts` | Shape of our API's answers: `{ ok: true }` or `{ ok: false, code, message, fields? }` |
| Server | `server/apiResponse.ts` | Builds those answers; one table maps each `code` to its HTTP status |
| Browser | `src/services/http.service.ts` | `fetchJson` turns network, status and non-JSON failures into `HttpError` |
| Browser | `graphql.service.ts`, `contact.service.ts` | Add their API's rules on top and choose what the visitor reads |

Status codes of `/api/contact`:

| Code | Status | Visitor sees |
|------|--------|--------------|
| `METHOD_NOT_ALLOWED` | 405 | — (the form always uses POST) |
| `INVALID_JSON`, `PAYLOAD_TOO_LARGE` | 400 | Generic message |
| `VALIDATION_FAILED` | 400 | "Please check the form…" |
| `RECAPTCHA_FAILED` | 400 | "The reCAPTCHA check failed…" |
| `SERVER_MISCONFIGURED`, `INTERNAL` | 500 | Generic message |
| `UPSTREAM_UNAVAILABLE` (Google or Resend) | 502 | Generic message |
| (no answer at all) | — | "Network error…" |

Rules that keep it safe:

- **Log the detail, answer generically.** The server logs upstream failures to
  its own console; the response only carries the code and a generic message.
  Logged errors contain an HTTP status, never keys or tokens (tested).
- **The UI never shows server text.** The visitor's messages live in the
  browser (`contact.service.ts`, `useAsyncData`) and are chosen by `code`.
- **Keystone keeps its own format.** GraphQL answers `{ data, errors }`, usually
  with status 200 even on errors, so `graphql.service` checks `errors` itself
  and throws `GraphQLRequestError`. Wrapping it in `ApiResponse` would break
  the GraphQL standard and the Admin UI.
- **A 200 that is not JSON is a failure.** For example, a static host answering
  `/api/contact` with `index.html` would otherwise look like a sent message.

## Deployment

`/api/contact` only exists inside the Vite dev server. `npm run build` produces
static files with no API, so production needs the handler deployed on its own.
