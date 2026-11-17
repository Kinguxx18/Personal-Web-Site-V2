import { afterEach, describe, expect, it, vi } from 'vitest'
import { ContactError, sendContact } from './contact.service.ts'

afterEach(() => vi.unstubAllGlobals())

const payload = {
  name: 'Ada',
  email: 'ada@example.com',
  subject: 'Hello',
  message: 'Hi there',
  recaptchaToken: 'token',
}

function stubFetch(response: Response | Error) {
  const fetchMock = vi.fn(async () => {
    if (response instanceof Error) throw response
    return response
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// A failure body as server/apiResponse.ts builds it.
function apiFailure(status: number, code: string) {
  return Response.json({ ok: false, code, message: 'internal text' }, { status })
}

async function errorFrom(promise: Promise<void>) {
  const error = await promise.catch((e: unknown) => e)
  expect(error).toBeInstanceOf(ContactError)
  return (error as Error).message
}

describe('sendContact', () => {
  it('posts the payload as JSON to /api/contact', async () => {
    const fetchMock = stubFetch(Response.json({ ok: true }))

    await expect(sendContact(payload)).resolves.toBeUndefined()

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/contact')
    expect(init.method).toBe('POST')
    expect(JSON.parse(String(init.body))).toEqual(payload)
  })

  it('asks to redo the reCAPTCHA when the server reports RECAPTCHA_FAILED', async () => {
    stubFetch(apiFailure(400, 'RECAPTCHA_FAILED'))
    expect(await errorFrom(sendContact(payload))).toMatch(/recaptcha/i)
  })

  it('asks to check the form when the server reports VALIDATION_FAILED', async () => {
    stubFetch(apiFailure(400, 'VALIDATION_FAILED'))
    expect(await errorFrom(sendContact(payload))).toMatch(/check the form/i)
  })

  it.each([
    [500, 'SERVER_MISCONFIGURED'],
    [502, 'UPSTREAM_UNAVAILABLE'],
    [500, 'INTERNAL'],
  ])('shows the generic message on a %i %s, never the server text', async (status, code) => {
    stubFetch(apiFailure(status, code))
    const message = await errorFrom(sendContact(payload))
    expect(message).toMatch(/try again later/i)
    expect(message).not.toContain('internal text')
  })

  it('shows the generic message when the error body is not our format', async () => {
    stubFetch(new Response('<html>Bad gateway</html>', { status: 502 }))
    expect(await errorFrom(sendContact(payload))).toMatch(/try again later/i)
  })

  it('does not report success when a 200 answer is not JSON', async () => {
    stubFetch(new Response('<!doctype html><html></html>', { status: 200 }))
    expect(await errorFrom(sendContact(payload))).toMatch(/try again later/i)
  })

  it('shows the network message when the request fails', async () => {
    stubFetch(new Error('offline'))
    expect(await errorFrom(sendContact(payload))).toMatch(/network/i)
  })
})
