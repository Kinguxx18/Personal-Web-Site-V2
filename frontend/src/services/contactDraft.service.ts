// The draft is kept in memory only. It survives navigating between About,
// Skills and Contact (the SPA does not reload, so this module stays loaded),
// but a page refresh (F5 or the refresh button) evaluates the module again and
// the form starts empty. Nothing is written to sessionStorage or localStorage,
// and the reCAPTCHA token is never part of the draft.
//
// Unlike the other services it makes no HTTP request: it is a tiny in-memory
// store used only by useContactForm.
import type { ContactFields } from '../../shared/contact.types.ts'

let draft: ContactFields = { name: '', email: '', subject: '', message: '' }

export function loadDraft(): ContactFields {
  return { ...draft }
}

export function saveDraft(next: ContactFields): void {
  // Copies the four fields one by one (not `{ ...next }`), so an object that
  // carries extra keys, such as recaptchaToken, never gets them stored.
  draft = {
    name: next.name,
    email: next.email,
    subject: next.subject,
    message: next.message,
  }
}
