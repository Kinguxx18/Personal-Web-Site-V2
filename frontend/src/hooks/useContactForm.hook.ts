import { useEffect, useState, type FormEvent } from 'react'
import type { ContactErrors, ContactFields } from '../../shared/contact.types.ts'
import { validateContact } from '../../shared/contact.validation.ts'
import { loadDraft, saveDraft } from '../services/contactDraft.service.ts'
import { CONTACT_GENERIC_MESSAGE, ContactError, sendContact } from '../services/contact.service.ts'

export type ContactStatus = 'idle' | 'sending' | 'sent' | 'error'

const EMPTY_VALUES: ContactFields = { name: '', email: '', subject: '', message: '' }

export function useContactForm() {
  // Starts from the draft kept while navigating between pages (empty after a
  // page refresh).
  const [values, setValues] = useState<ContactFields>(loadDraft)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<ContactStatus>('idle')
  const [formError, setFormError] = useState('')
  const [token, setToken] = useState('')

  // Keeps the in-memory draft in sync, so leaving and coming back to the
  // Contact page keeps the fields. An empty form (after a send) clears it.
  useEffect(() => {
    saveDraft(values)
  }, [values])

  function setField(field: keyof ContactFields, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function updateToken(next: string) {
    setToken(next)
    if (next) setErrors((current) => ({ ...current, recaptchaToken: undefined }))
  }

  // Resolves true when a request was actually sent (whatever its outcome), so
  // the caller knows the reCAPTCHA token was used and the widget must be reset.
  // Resolves false when nothing was sent: invalid form or a send in progress.
  async function submit(event: FormEvent<HTMLFormElement>): Promise<boolean> {
    event.preventDefault()
    if (status === 'sending') return false

    const result = validateContact({ ...values, recaptchaToken: token })
    if (!result.ok) {
      setErrors(result.errors)
      return false
    }

    setErrors({})
    setFormError('')
    setStatus('sending')

    try {
      await sendContact(result.value)
      setValues(EMPTY_VALUES)
      setStatus('sent')
    } catch (error) {
      setFormError(error instanceof ContactError ? error.message : CONTACT_GENERIC_MESSAGE)
      setStatus('error')
    } finally {
      // The token was consumed by the server (or rejected); drop it so the
      // visitor must solve a fresh reCAPTCHA for the next message.
      setToken('')
    }

    return true
  }

  return { values, errors, status, formError, setField, setToken: updateToken, submit }
}
