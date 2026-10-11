import { LIMITS } from '../../shared/contact.ts'

// The draft lives in sessionStorage: it survives a page refresh but is erased
// when the tab is closed, so a message with personal data is not left behind
// on a shared computer. The reCAPTCHA token is never stored (single-use).
export const DRAFT_KEY = 'contact-form-draft'

export type ContactDraft = {
  name: string
  email: string
  subject: string
  message: string
}

const FIELDS = ['name', 'email', 'subject', 'message'] as const

function emptyDraft(): ContactDraft {
  return { name: '', email: '', subject: '', message: '' }
}

export function loadDraft(): ContactDraft {
  const draft = emptyDraft()

  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    if (!raw) return draft

    const data: unknown = JSON.parse(raw)
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
      return draft
    }

    const source = data as Record<string, unknown>
    for (const field of FIELDS) {
      const value = source[field]
      if (typeof value === 'string') draft[field] = value.slice(0, LIMITS[field])
    }
  } catch {
    // Storage blocked or corrupt data: start with an empty form.
  }

  return draft
}

export function saveDraft(draft: ContactDraft): void {
  try {
    if (FIELDS.every((field) => draft[field] === '')) {
      sessionStorage.removeItem(DRAFT_KEY)
      return
    }

    const stored = emptyDraft()
    for (const field of FIELDS) stored[field] = draft[field]
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(stored))
  } catch {
    // Storage blocked or full: the form keeps working, it just isn't saved.
  }
}
