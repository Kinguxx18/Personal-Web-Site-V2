// Every environment variable the browser code reads, in one place.
//
// Vite only puts variables prefixed with VITE_ into the browser bundle, so
// everything here is PUBLIC: anyone can read it in the downloaded JavaScript.
// Secrets (RECAPTCHA_SECRET_KEY, RESEND_API_KEY...) have no VITE_ prefix and
// are only read on the server (server/devApiPlugin.ts). See .env.example.

// Keystone GraphQL endpoint. Defaults to the local `npm run dev` server in
// backend/; set VITE_GRAPHQL_URL for other environments.
export const GRAPHQL_URL: string =
  import.meta.env.VITE_GRAPHQL_URL || 'http://localhost:3000/api/graphql'

// reCAPTCHA v2 site key. Public by design: Google pairs it with the secret key
// that stays on the server. Undefined when not configured, and the contact
// form then shows an error instead of the widget.
export const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined
