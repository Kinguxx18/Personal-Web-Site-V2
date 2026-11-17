import { describe, expect, it } from 'vitest'
import { CONTACT_LIMITS, validateContact } from './contact.validation.ts'

const valid = {
  name: 'Ada',
  email: 'ada@example.com',
  subject: 'Hello',
  message: 'Hi there',
  recaptchaToken: 'token',
}

function errorsFor(input: unknown) {
  const result = validateContact(input)
  return result.ok ? {} : result.errors
}

describe('validateContact', () => {
  it('accepts valid data and trims the strings', () => {
    const result = validateContact({ ...valid, name: '  Ada  ', subject: ' Hello ' })
    expect(result).toEqual({ ok: true, value: valid })
  })

  it.each(['name', 'email', 'subject', 'message', 'recaptchaToken'])(
    'requires %s',
    (field) => {
      const input: Record<string, string> = { ...valid }
      delete input[field]
      expect(errorsFor(input)).toHaveProperty(field)
    },
  )

  it.each(['name', 'subject', 'message'])('rejects whitespace-only %s', (field) => {
    expect(errorsFor({ ...valid, [field]: '   \n  ' })).toHaveProperty(field)
  })

  it.each(['name', 'subject', 'message'] as const)(
    'accepts %s at its limit and rejects it one character over',
    (field) => {
      expect(validateContact({ ...valid, [field]: 'a'.repeat(CONTACT_LIMITS[field]) }).ok).toBe(true)
      expect(errorsFor({ ...valid, [field]: 'a'.repeat(CONTACT_LIMITS[field] + 1) })).toHaveProperty(field)
    },
  )

  it('accepts a 254-character email and rejects 255', () => {
    const at254 = `${'a'.repeat(254 - '@example.com'.length)}@example.com`
    expect(validateContact({ ...valid, email: at254 }).ok).toBe(true)
    expect(errorsFor({ ...valid, email: `a${at254}` })).toHaveProperty('email')
  })

  it.each(['plain', 'a@b', 'a b@c.com', '@c.com', 'a@@c.com'])(
    'rejects the invalid email %s',
    (email) => {
      expect(errorsFor({ ...valid, email })).toHaveProperty('email')
    },
  )

  it.each(['Hi\nthere', 'Hi\rthere', 'Hi\r\nBcc: x@y.com'])(
    'rejects a subject with a line break (%j)',
    (subject) => {
      expect(errorsFor({ ...valid, subject })).toHaveProperty('subject')
    },
  )

  it('keeps line breaks inside the message', () => {
    const result = validateContact({ ...valid, message: 'line 1\nline 2' })
    expect(result.ok && result.value.message).toBe('line 1\nline 2')
  })

  it.each([null, undefined, [], 'text', 5, true])(
    'rejects the non-object input %j without throwing',
    (input) => {
      const result = validateContact(input)
      expect(result.ok).toBe(false)
    },
  )

  it('treats non-string field values as missing', () => {
    expect(errorsFor({ ...valid, name: 42, message: { a: 1 } })).toMatchObject({
      name: expect.any(String),
      message: expect.any(String),
    })
  })
})
