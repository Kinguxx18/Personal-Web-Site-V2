import { useEffect, useState, type FormEvent } from 'react'
import { validateContact, type ContactErrors } from '../../shared/contact.ts'
import { loadDraft, saveDraft } from '../services/contactDraft.service.ts'
import { ContactError, sendContact } from '../services/contact.service.ts'

export type ContactValues = {
  name: string
  email: string
  subject: string
  message: string
}

export type ContactStatus = 'idle' | 'sending' | 'sent' | 'error'

const EMPTY_VALUES: ContactValues = { name: '', email: '', subject: '', message: '' }
const GENERIC_ERROR = "Couldn't send your message. Please try again later."

export function useContactForm() {
  // Starts from the draft kept while navigating between pages (empty after a
  // page refresh).
  const [values, setValues] = useState<ContactValues>(loadDraft)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<ContactStatus>('idle')
  const [formError, setFormError] = useState('')
  const [token, setToken] = useState('')

  // Keeps the in-memory draft in sync, so leaving and coming back to the
  // Contact page keeps the fields. An empty form (after a send) clears it.
  useEffect(() => {
    saveDraft(values)
  }, [values])

  function setField(field: keyof ContactValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function updateToken(next: string) {
    setToken(next)
    if (next) setErrors((current) => ({ ...current, recaptchaToken: undefined }))
  }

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
      setFormError(error instanceof ContactError ? error.message : GENERIC_ERROR)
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
