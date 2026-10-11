import { afterEach, describe, expect, it, vi } from 'vitest'
import { escapeHtml, sendContactEmail } from './email.ts'

afterEach(() => vi.unstubAllGlobals())

const payload = {
  name: 'Ada',
  email: 'ada@example.com',
  subject: 'Hello',
  message: 'Line 1\nLine 2',
  recaptchaToken: 'token',
}
const config = { apiKey: 're_secret_key', to: 'me@example.com', from: 'Portfolio <onboarding@resend.dev>' }

function stubFetch(response: Response | Error) {
  const fetchMock = vi.fn(async () => {
    if (response instanceof Error) throw response
    return response
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('escapeHtml', () => {
  it('escapes the five HTML special characters', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;',
    )
  })
})

describe('sendContactEmail', () => {
  it('sends the email through Resend with the expected fields', async () => {
    const fetchMock = stubFetch(new Response('{}', { status: 200 }))

    await sendContactEmail(payload, config)

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init.method).toBe('POST')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer re_secret_key')

    const body = JSON.parse(String(init.body))
    expect(body.from).toBe(config.from)
    expect(body.to).toEqual([config.to])
    expect(body.reply_to).toBe('ada@example.com')
    expect(body.subject).toBe('[Portfolio] Hello')
    expect(body.text).toContain('Ada')
    expect(body.text).toContain('Line 1\nLine 2')
  })

  it('escapes HTML in the name and message', async () => {
    const fetchMock = stubFetch(new Response('{}', { status: 200 }))

    await sendContactEmail(
      { ...payload, name: '<b>Ada</b>', message: '<script>alert(1)</script>' },
      config,
    )

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    const { html } = JSON.parse(String(init.body))
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('<b>Ada</b>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('turns message line breaks into <br> in the HTML version', async () => {
    const fetchMock = stubFetch(new Response('{}', { status: 200 }))
    await sendContactEmail(payload, config)
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(String(init.body)).html).toContain('Line 1<br>Line 2')
  })

  it('throws without leaking the API key when Resend answers with an error', async () => {
    stubFetch(new Response('{"message":"invalid key re_secret_key"}', { status: 401 }))

    const error = await sendContactEmail(payload, config).catch((e: Error) => e)

    expect(error).toBeInstanceOf(Error)
    expect((error as Error).message).not.toContain('re_secret_key')
  })

  it('throws when the network fails', async () => {
    stubFetch(new Error('network down'))
    await expect(sendContactEmail(payload, config)).rejects.toThrow()
  })
})
