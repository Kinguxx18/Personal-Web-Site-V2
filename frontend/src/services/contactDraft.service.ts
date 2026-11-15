// The draft is kept in memory only. It survives navigating between About,
// Skills and Contact (the SPA does not reload, so this module stays loaded),
// but a page refresh (F5 or the refresh button) evaluates the module again and
// the form starts empty. Nothing is written to sessionStorage or localStorage,
// and the reCAPTCHA token is never part of the draft.
export type ContactDraft = {
  name: string
  email: string
  subject: string
  message: string
}

let draft: ContactDraft = { name: '', email: '', subject: '', message: '' }

export function loadDraft(): ContactDraft {
  return { ...draft }
}

export function saveDraft(next: ContactDraft): void {
  draft = {
    name: next.name,
    email: next.email,
    subject: next.subject,
    message: next.message,
  }
}
