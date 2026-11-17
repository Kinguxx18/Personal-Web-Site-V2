import type { ContactErrors, ContactPayload, ValidationResult } from './contact.types.ts'

// Validation shared by the browser (instant feedback) and the server (the
// check that actually protects /api/contact, since the browser can be bypassed).
// This folder is compiled for both, so it must never import from src/ or server/.

// Maximum lengths. The form also uses them as the inputs' maxLength.
export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  subject: 150,
  message: 5000,
} as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const LINE_BREAK = /[\r\n]/

function readText(source: Record<string, unknown>, key: string): string {
  const value = source[key]
  return typeof value === 'string' ? value.trim() : ''
}

export function validateContact(input: unknown): ValidationResult {
  const source =
    typeof input === 'object' && input !== null && !Array.isArray(input)
      ? (input as Record<string, unknown>)
      : {}

  const value: ContactPayload = {
    name: readText(source, 'name'),
    email: readText(source, 'email'),
    subject: readText(source, 'subject'),
    message: readText(source, 'message'),
    recaptchaToken: readText(source, 'recaptchaToken'),
  }

  const errors: ContactErrors = {}

  if (!value.name) errors.name = 'Name is required.'
  else if (value.name.length > CONTACT_LIMITS.name)
    errors.name = `Name must be at most ${CONTACT_LIMITS.name} characters.`

  if (!value.email) errors.email = 'Email is required.'
  else if (value.email.length > CONTACT_LIMITS.email)
    errors.email = `Email must be at most ${CONTACT_LIMITS.email} characters.`
  else if (!EMAIL_PATTERN.test(value.email))
    errors.email = 'Enter a valid email address.'

  if (!value.subject) errors.subject = 'Subject is required.'
  else if (value.subject.length > CONTACT_LIMITS.subject)
    errors.subject = `Subject must be at most ${CONTACT_LIMITS.subject} characters.`
  else if (LINE_BREAK.test(value.subject))
    errors.subject = 'Subject must be a single line.'

  if (!value.message) errors.message = 'Message is required.'
  else if (value.message.length > CONTACT_LIMITS.message)
    errors.message = `Message must be at most ${CONTACT_LIMITS.message} characters.`

  if (!value.recaptchaToken)
    errors.recaptchaToken = 'Please complete the reCAPTCHA.'

  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, value }
}
