// Types for the contact form message. This folder is compiled for both the
// browser (src/) and Node (server/), so it must never import from either one.

// The four fields the visitor types. Used by the form state, the in-memory
// draft and, with the reCAPTCHA token added, the request body.
export type ContactFields = {
  name: string
  email: string
  subject: string
  message: string
}

// Body of POST /api/contact.
export type ContactPayload = ContactFields & {
  recaptchaToken: string
}

export type ContactErrors = Partial<Record<keyof ContactPayload, string>>

export type ValidationResult =
  | { ok: true; value: ContactPayload }
  | { ok: false; errors: ContactErrors }
