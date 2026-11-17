import { describe, expect, it } from 'vitest'
import type { ApiErrorCode, ApiFailure } from '../shared/api.types.ts'
import { apiError, apiSuccess } from './apiResponse.ts'

describe('apiSuccess', () => {
  it('answers 200 with { ok: true } as JSON', async () => {
    const response = apiSuccess()
    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toContain('application/json')
    expect(await response.json()).toEqual({ ok: true })
  })
})

describe('apiError', () => {
  it.each<[ApiErrorCode, number]>([
    ['METHOD_NOT_ALLOWED', 405],
    ['INVALID_JSON', 400],
    ['PAYLOAD_TOO_LARGE', 400],
    ['VALIDATION_FAILED', 400],
    ['RECAPTCHA_FAILED', 400],
    ['SERVER_MISCONFIGURED', 500],
    ['UPSTREAM_UNAVAILABLE', 502],
    ['INTERNAL', 500],
  ])('maps %s to status %i', async (code, status) => {
    const response = apiError(code)
    expect(response.status).toBe(status)
    expect(await response.json()).toEqual({ ok: false, code, message: expect.any(String) })
  })

  it('includes field errors and extra headers when given', async () => {
    const response = apiError('METHOD_NOT_ALLOWED', { headers: { Allow: 'POST' } })
    expect(response.headers.get('Allow')).toBe('POST')

    const invalid = apiError('VALIDATION_FAILED', { fields: { email: 'Enter a valid email address.' } })
    expect(((await invalid.json()) as ApiFailure).fields).toEqual({ email: 'Enter a valid email address.' })
  })
})
