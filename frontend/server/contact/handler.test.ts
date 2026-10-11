import { afterEach, describe, expect, it, vi } from 'vitest'
import { handleContactRequest, type ContactEnv } from './handler.ts'

afterEach(() => vi.unstubAllGlobals())

const env: ContactEnv = {
  RECAPTCHA_SECRET_KEY: 'google_secret',
  RESEND_API_KEY: 're_secret_key',
  CONTACT_TO_EMAIL: 'me@example.com',
}

const valid = {
  name: 'Ada',
  email: 'ada@example.com',
  subject: 'Hello',
  message: 'Hi there',
  recaptchaToken: 'token',
}

type Upstream = Response | Error

function stubUpstreams(google: Upstream, resend: Upstream) {
  const fetchMock = vi.fn(async (url: string) => {
    const result = String(url).includes('google.com') ? google : resend
    if (result instanceof Error) throw result
    return result.clone()
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const googleOk = () => new Response(JSON.stringify({ success: true }))
const resendOk = () => new Response('{}', { status: 200 })

function post(body: unknown, init: RequestInit = {}) {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
    ...init,
  })
}

describe('handleContactRequest', () => {
  it('returns 200 and sends the email for a valid request', async () => {
    const fetchMock = stubUpstreams(googleOk(), resendOk())

    const response = await handleContactRequest(post(valid), env)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    const resendCall = fetchMock.mock.calls[1] as unknown as [string, RequestInit]
    expect(JSON.parse(String(resendCall[1].body)).subject).toBe('[Portfolio] Hello')
  })

  it('uses CONTACT_FROM_EMAIL when it is set', async () => {
    const fetchMock = stubUpstreams(googleOk(), resendOk())

    await handleContactRequest(post(valid), { ...env, CONTACT_FROM_EMAIL: 'Me <me@mydomain.com>' })

    const resendCall = fetchMock.mock.calls[1] as unknown as [string, RequestInit]
    expect(JSON.parse(String(resendCall[1].body)).from).toBe('Me <me@mydomain.com>')
  })

  it('returns 405 for methods other than POST', async () => {
    const fetchMock = stubUpstreams(googleOk(), resendOk())

    const response = await handleContactRequest(
      new Request('http://localhost/api/contact', { method: 'GET' }),
      env,
    )

    expect(response.status).toBe(405)
    expect(response.headers.get('Allow')).toBe('POST')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each(['RECAPTCHA_SECRET_KEY', 'RESEND_API_KEY', 'CONTACT_TO_EMAIL'] as const)(
    'returns 500 when %s is missing',
    async (key) => {
      const fetchMock = stubUpstreams(googleOk(), resendOk())

      const response = await handleContactRequest(post(valid), { ...env, [key]: undefined })

      expect(response.status).toBe(500)
      expect(fetchMock).not.toHaveBeenCalled()
    },
  )

  it.each(['{not json', '', 'null', '[]', '"text"', '5'])(
    'returns 400 for the body %j',
    async (raw) => {
      const fetchMock = stubUpstreams(googleOk(), resendOk())

      const response = await handleContactRequest(post(raw), env)

      expect(response.status).toBe(400)
      expect(fetchMock).not.toHaveBeenCalled()
    },
  )

  it('returns 400 with field errors for invalid data and calls nobody', async () => {
    const fetchMock = stubUpstreams(googleOk(), resendOk())

    const response = await handleContactRequest(post({ ...valid, email: 'nope' }), env)

    expect(response.status).toBe(400)
    const body = (await response.json()) as { errors: Record<string, string> }
    expect(body.errors).toHaveProperty('email')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns 400 for a subject trying to inject a header and never calls Resend', async () => {
    const fetchMock = stubUpstreams(googleOk(), resendOk())

    const response = await handleContactRequest(
      post({ ...valid, subject: 'Hi\r\nBcc: x@y.com' }),
      env,
    )

    expect(response.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns 400 for a body larger than the allowed size', async () => {
    const fetchMock = stubUpstreams(googleOk(), resendOk())

    const response = await handleContactRequest(post({ ...valid, message: 'a'.repeat(30_000) }), env)

    expect(response.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns 400 and does not send when Google rejects the token', async () => {
    const fetchMock = stubUpstreams(new Response(JSON.stringify({ success: false })), resendOk())

    const response = await handleContactRequest(post(valid), env)

    expect(response.status).toBe(400)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('returns 502 when the Google request fails on the network', async () => {
    stubUpstreams(new Error('network down'), resendOk())
    expect((await handleContactRequest(post(valid), env)).status).toBe(502)
  })

  it('returns 502 when Google answers with an error status', async () => {
    stubUpstreams(new Response('boom', { status: 503 }), resendOk())
    expect((await handleContactRequest(post(valid), env)).status).toBe(502)
  })

  it('returns 502 when Resend answers with an error, without leaking secrets', async () => {
    stubUpstreams(googleOk(), new Response('{"message":"bad key re_secret_key"}', { status: 401 }))

    const response = await handleContactRequest(post(valid), env)
    const text = await response.text()

    expect(response.status).toBe(502)
    expect(text).not.toContain('re_secret_key')
    expect(text).not.toContain('google_secret')
  })

  it('returns 502 when the Resend request fails on the network', async () => {
    stubUpstreams(googleOk(), new Error('network down'))
    expect((await handleContactRequest(post(valid), env)).status).toBe(502)
  })

  it('always answers with JSON', async () => {
    stubUpstreams(googleOk(), resendOk())
    const response = await handleContactRequest(post(valid), env)
    expect(response.headers.get('Content-Type')).toContain('application/json')
  })
})
