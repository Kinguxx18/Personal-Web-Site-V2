import { afterEach, describe, expect, it, vi } from 'vitest'
import { verifyRecaptcha } from './recaptcha.ts'

afterEach(() => vi.unstubAllGlobals())

function stubFetch(response: Response | Error) {
  const fetchMock = vi.fn(async () => {
    if (response instanceof Error) throw response
    return response
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('verifyRecaptcha', () => {
  it('posts the secret and token to Google and returns true on success', async () => {
    const fetchMock = stubFetch(new Response(JSON.stringify({ success: true })))

    await expect(verifyRecaptcha('tok', 'sec')).resolves.toBe(true)

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://www.google.com/recaptcha/api/siteverify')
    expect(init.method).toBe('POST')
    expect(String(init.body)).toBe('secret=sec&response=tok')
  })

  it('returns false when Google says the token is not valid', async () => {
    stubFetch(new Response(JSON.stringify({ success: false })))
    await expect(verifyRecaptcha('tok', 'sec')).resolves.toBe(false)
  })

  it('throws when Google answers with an error status', async () => {
    stubFetch(new Response('boom', { status: 500 }))
    await expect(verifyRecaptcha('tok', 'sec')).rejects.toThrow()
  })

  it('throws when the network fails', async () => {
    stubFetch(new Error('network down'))
    await expect(verifyRecaptcha('tok', 'sec')).rejects.toThrow()
  })
})
