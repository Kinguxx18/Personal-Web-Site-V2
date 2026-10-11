import type { ContactPayload } from '../../shared/contact.ts'

export class ContactError extends Error {}

const GENERIC_MESSAGE = "Couldn't send your message. Please try again later."

export async function sendContact(payload: ContactPayload): Promise<void> {
  let response: Response
  try {
    response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new ContactError('Network error. Check your connection and try again.')
  }

  if (response.ok) return

  throw new ContactError(
    response.status === 400
      ? 'Please check the form and complete the reCAPTCHA again.'
      : GENERIC_MESSAGE,
  )
}
