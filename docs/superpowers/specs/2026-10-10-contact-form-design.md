# Contact form with reCAPTCHA and Resend — design

Branch: `feature/contact` (stage 4 of `GUIA-DESARROLLO.txt`).

## Goal

A working Contact page: the visitor fills in a form, solves reCAPTCHA, and the
message reaches Jeramy by email. A real send is tested at the end. `mailto:` is
never used.

## Approach

The server logic is a pure function `handleContactRequest(request, env)`
(`Request -> Response`). A Vite dev plugin serves it at `/api/contact` during
`npm run dev`. Hosting adapters are out of scope (stage 10) and will only need
a thin wrapper around the same function. A separate Express server was
rejected: one more process and dependency, and it would be rewritten for
publishing.

## Shared validation (`frontend/shared/contact.ts`)

Types and `validateContact`, used by both browser and server.

| Field | Rule |
|---|---|
| name | required, <= 100 chars |
| email | valid format, <= 254 chars |
| subject | required, <= 150 chars, single line |
| message | required, <= 5000 chars |
| recaptchaToken | required |

The server always re-validates, even if the client already did.

## Server (`frontend/server/contact/`)

- `recaptcha.ts`: verifies the token against Google `siteverify` with
  `RECAPTCHA_SECRET_KEY`.
- `email.ts`: direct `fetch` to the Resend API. Subject is
  `[Portfolio] <subject>`, the sender goes in `reply_to`, and user content is
  escaped (no HTML or header injection).
- `handler.ts`: `handleContactRequest(request, env)`.

| Status | When |
|---|---|
| 200 | sent |
| 400 | invalid body, invalid data, or invalid token |
| 405 | method is not POST |
| 500 | missing environment variables |
| 502 | Google or Resend failed |

- `frontend/server/devApiPlugin.ts`: Vite plugin that turns the Node request
  into a `Request`, calls the handler and writes the `Response`. Private keys
  never use the `VITE_` prefix, so they never reach the browser.

## Frontend

- `FormField`, `ContactForm` and the `useContactForm` hook (state, validation,
  submit).
- `services/contactService.ts`: `POST /api/contact`.
- `pages/Contact/contact.tsx`: uses `contentBox`. The reCAPTCHA widget is reset
  after every submit. Error and success messages are in English.
- Plain CSS in rem, camelCase file names, like the rest of the project.

## Configuration

`frontend/.env.example` (committed) and `frontend/.env.local` (git-ignored):

- `VITE_RECAPTCHA_SITE_KEY` (public)
- `RECAPTCHA_SECRET_KEY` (server only)
- `RESEND_API_KEY` (server only)
- `CONTACT_TO_EMAIL` (must match the Resend account email until a domain is
  verified)
- `CONTACT_FROM_EMAIL` (optional)

Google's public test keys are used for now.

New dependencies: `react-google-recaptcha` (+ types) and `vitest`. `server/`
and `shared/` must be included in the tsconfig files that compile them
(`tsconfig.node.json` for the plugin, `tsconfig.app.json` for `shared/`).

## Tests

- `contact.test.ts`: validation rules, including the limits and the
  single-line subject.
- `handler.test.ts`: 200, 400, 405, 500 and 502 with `fetch` mocked for Google
  and Resend.
- Manual: one real send; the subject arrives as `[Portfolio] <subject>`.

## Out of scope

Hosting adapter and own reCAPTCHA keys (stage 10), CMS (stage 5).
