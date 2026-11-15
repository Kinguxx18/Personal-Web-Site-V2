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

describe('sendContact', () => {
  it('posts the payload as JSON to /api/contact', async () => {
    const fetchMock = stubFetch(new Response('{"ok":true}', { status: 200 }))

    await expect(sendContact(payload)).resolves.toBeUndefined()

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/contact')
    expect(init.method).toBe('POST')
    expect(JSON.parse(String(init.body))).toEqual(payload)
  })

  it('throws a ContactError asking to check the form on a 400', async () => {
    stubFetch(new Response('{}', { status: 400 }))
    const error = await sendContact(payload).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ContactError)
    expect((error as Error).message).toMatch(/check the form/i)
  })

  it.each([500, 502])('throws the generic ContactError on a %i', async (status) => {
    stubFetch(new Response('{}', { status }))
    const error = await sendContact(payload).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ContactError)
    expect((error as Error).message).toMatch(/try again later/i)
  })

  it('throws a ContactError when the network fails', async () => {
    stubFetch(new Error('offline'))
    const error = await sendContact(payload).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ContactError)
    expect((error as Error).message).toMatch(/network/i)
  })
})
