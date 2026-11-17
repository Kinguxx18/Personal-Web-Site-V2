import type { ApiErrorCode, ApiFailure } from '../../shared/api.types.ts'
import type { ContactPayload } from '../../shared/contact.types.ts'
import { fetchJson, HttpError } from './http.service.ts'

// Error whose message is written for the visitor and safe to show as is.
export class ContactError extends Error {}

const NETWORK_MESSAGE = 'Network error. Check your connection and try again.'
// Exported so useContactForm shows the same text for unexpected errors.
export const CONTACT_GENERIC_MESSAGE = "Couldn't send your message. Please try again later."

// The visitor's text for each cause the server can report (shared/api.types.ts).
// Codes not listed here (server misconfigured, Google or Resend unavailable,
// internal errors...) are not the visitor's fault and get CONTACT_GENERIC_MESSAGE,
// which never exposes server details.
const MESSAGES: Partial<Record<ApiErrorCode, string>> = {
  VALIDATION_FAILED: 'Please check the form and try again.',
  RECAPTCHA_FAILED: 'The reCAPTCHA check failed. Please complete it again.',
}

function isApiFailure(body: unknown): body is ApiFailure {
  return typeof body === 'object' && body !== null && (body as ApiFailure).ok === false
}

// Posts the message to /api/contact. Resolves when it was sent; otherwise
// throws a ContactError with a message for the visitor.
export async function sendContact(payload: ContactPayload): Promise<void> {
  try {
    await fetchJson('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch (error) {
    if (error instanceof HttpError && error.kind === 'network') {
      throw new ContactError(NETWORK_MESSAGE)
    }
    const code = error instanceof HttpError && isApiFailure(error.body) ? error.body.code : undefined
    throw new ContactError((code && MESSAGES[code]) || CONTACT_GENERIC_MESSAGE)
  }
}
