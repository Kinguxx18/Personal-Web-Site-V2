# Contact Form Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A working Contact page: a validated form with reCAPTCHA whose message reaches Jeramy by email through Resend.

**Architecture:** Server logic is a pure function `handleContactRequest(request, env)` (`Request -> Response`) built from three small modules (validation, reCAPTCHA check, Resend call). A Vite dev plugin serves it at `/api/contact` during `npm run dev`. The React side is a service, a hook and two components.

**Tech Stack:** React 19, TypeScript 6, Vite 8, vitest, `react-google-recaptcha`, Resend REST API, Google reCAPTCHA v2 `siteverify`.

**Spec:** `docs/superpowers/specs/2026-10-10-contact-form-design.md`

## Global Constraints

- All work happens in `frontend/` on branch `feature/contact`. Run every command from `frontend/` unless stated.
- Validation limits: Name <= 100, Email valid and <= 254, Subject <= 150 and single line, Message <= 5000, reCAPTCHA token required.
- Handler status codes: 200 sent, 400 invalid data/token, 405 not POST, 500 missing env vars, 502 Google or Resend failure.
- Email subject is exactly `[Portfolio] <subject>`; the sender goes in `reply_to`. NEVER use `mailto:`.
- Private keys (`RECAPTCHA_SECRET_KEY`, `RESEND_API_KEY`) never use the `VITE_` prefix and must not appear in `dist/`.
- UI text is in English. CSS is plain CSS, all sizes in **rem (never px)**, camelCase file names (`contactForm.css`).
- TypeScript: `verbatimModuleSyntax` (use `import type`), `erasableSyntaxOnly` (no enums or constructor parameter properties). Imports between `server/`, `shared/` and `src/` use the explicit `.ts` extension.
- Use Google's public test reCAPTCHA keys for now. Hosting adapter and own reCAPTCHA keys are out of scope (stage 10).
- Commit messages end with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

Failure modes the spec implies but nobody would think to test; each is pinned by a test in the owning task.

1. Subject containing `\r\n` plus a fake header (`Hi\r\nBcc: x@y.com`) must give 400 and never reach Resend. (Task 1, Task 3)
2. Name/message containing HTML (`<script>`) must be escaped in the email HTML. (Task 2)
3. Body that is not a JSON object (malformed JSON, `null`, `[]`, `"x"`, `5`) must give 400, never 500 or a crash. (Task 1, Task 3)
4. Exactly-at-limit values are accepted and limit+1 or whitespace-only values are rejected. (Task 1)
5. Network failure or non-2xx from Google/Resend must give 502 and the response must not leak the API key or upstream details. An oversized body must give 400. (Task 2, Task 3)

---

### Task 1: Test tooling and shared validation

**Files:**
- Modify: `frontend/package.json` (script `test`, devDependency `vitest`)
- Modify: `frontend/tsconfig.app.json`
- Modify: `frontend/tsconfig.node.json`
- Create: `frontend/shared/contact.ts`
- Test: `frontend/shared/contact.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces (`frontend/shared/contact.ts`):
  - `LIMITS = { name: 100, email: 254, subject: 150, message: 5000 }`
  - `type ContactPayload = { name: string; email: string; subject: string; message: string; recaptchaToken: string }`
  - `type ContactErrors = Partial<Record<keyof ContactPayload, string>>`
  - `type ValidationResult = { ok: true; value: ContactPayload } | { ok: false; errors: ContactErrors }`
  - `validateContact(input: unknown): ValidationResult` (trims every string; never throws)

- [ ] **Step 1: Install vitest and add the script**

Run:
```bash
npm install --save-dev vitest
```
Then in `frontend/package.json` add to `scripts`: `"test": "vitest run"`.
If npm reports a peer-dependency conflict with Vite 8, STOP and report it instead of forcing the install.

- [ ] **Step 2: Include `shared/` and `server/` in the tsconfig files**

`frontend/tsconfig.app.json`: replace the last line
```json
  "include": ["src"]
```
with
```json
  "include": ["src", "shared"],
  "exclude": ["shared/**/*.test.ts"]
```

`frontend/tsconfig.node.json`: replace
```json
  "include": ["vite.config.ts"]
```
with
```json
  "include": ["vite.config.ts", "server", "shared"]
```

- [ ] **Step 3: Write the failing test**

Create `frontend/shared/contact.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { LIMITS, validateContact } from './contact.ts'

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
      expect(validateContact({ ...valid, [field]: 'a'.repeat(LIMITS[field]) }).ok).toBe(true)
      expect(errorsFor({ ...valid, [field]: 'a'.repeat(LIMITS[field] + 1) })).toHaveProperty(field)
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
```

- [ ] **Step 4: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL (cannot resolve `./contact.ts`).

- [ ] **Step 5: Write the implementation**

Create `frontend/shared/contact.ts`:

```ts
export const LIMITS = {
  name: 100,
  email: 254,
  subject: 150,
  message: 5000,
} as const

export type ContactPayload = {
  name: string
  email: string
  subject: string
  message: string
  recaptchaToken: string
}

export type ContactErrors = Partial<Record<keyof ContactPayload, string>>

export type ValidationResult =
  | { ok: true; value: ContactPayload }
  | { ok: false; errors: ContactErrors }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const LINE_BREAK = /[\r\n]/

function readText(source: Record<string, unknown>, key: string): string {
  const value = source[key]
  return typeof value === 'string' ? value.trim() : ''
}

export function validateContact(input: unknown): ValidationResult {
  const source =
    typeof input === 'object' && input !== null && !Array.isArray(input)
      ? (input as Record<string, unknown>)
      : {}

  const value: ContactPayload = {
    name: readText(source, 'name'),
    email: readText(source, 'email'),
    subject: readText(source, 'subject'),
    message: readText(source, 'message'),
    recaptchaToken: readText(source, 'recaptchaToken'),
  }

  const errors: ContactErrors = {}

  if (!value.name) errors.name = 'Name is required.'
  else if (value.name.length > LIMITS.name)
    errors.name = `Name must be at most ${LIMITS.name} characters.`

  if (!value.email) errors.email = 'Email is required.'
  else if (value.email.length > LIMITS.email)
    errors.email = `Email must be at most ${LIMITS.email} characters.`
  else if (!EMAIL_PATTERN.test(value.email))
    errors.email = 'Enter a valid email address.'

  if (!value.subject) errors.subject = 'Subject is required.'
  else if (value.subject.length > LIMITS.subject)
    errors.subject = `Subject must be at most ${LIMITS.subject} characters.`
  else if (LINE_BREAK.test(value.subject))
    errors.subject = 'Subject must be a single line.'

  if (!value.message) errors.message = 'Message is required.'
  else if (value.message.length > LIMITS.message)
    errors.message = `Message must be at most ${LIMITS.message} characters.`

  if (!value.recaptchaToken)
    errors.recaptchaToken = 'Please complete the reCAPTCHA.'

  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, value }
}
```

- [ ] **Step 6: Run the tests, type-check and lint**

Run: `npm test && npx tsc -b && npm run lint`
Expected: all tests PASS, no type or lint errors.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json tsconfig.app.json tsconfig.node.json shared
git commit -m "feat: add shared contact validation and vitest"
```

---

### Task 2: reCAPTCHA verification and Resend email

**Files:**
- Create: `frontend/server/contact/recaptcha.ts`
- Create: `frontend/server/contact/email.ts`
- Test: `frontend/server/contact/recaptcha.test.ts`
- Test: `frontend/server/contact/email.test.ts`

**Interfaces:**
- Consumes: `ContactPayload` from `../../shared/contact.ts`.
- Produces:
  - `verifyRecaptcha(token: string, secret: string): Promise<boolean>`: resolves `true`/`false` from Google's `success` field; THROWS if Google is unreachable or answers non-2xx.
  - `type EmailConfig = { apiKey: string; to: string; from: string }`
  - `escapeHtml(value: string): string`
  - `sendContactEmail(payload: ContactPayload, config: EmailConfig): Promise<void>`: THROWS if the network fails or Resend answers non-2xx. The thrown message never contains the API key.

- [ ] **Step 1: Write the failing tests**

Create `frontend/server/contact/recaptcha.test.ts`:

```ts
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
```

Create `frontend/server/contact/email.test.ts`:

```ts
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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL (cannot resolve `./recaptcha.ts` and `./email.ts`).

- [ ] **Step 3: Write the implementations**

Create `frontend/server/contact/recaptcha.ts`:

```ts
const VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify'

export async function verifyRecaptcha(
  token: string,
  secret: string,
): Promise<boolean> {
  const response = await fetch(VERIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token }),
  })

  if (!response.ok) {
    throw new Error(`reCAPTCHA verification failed with status ${response.status}`)
  }

  const data: { success?: boolean } = await response.json()
  return data.success === true
}
```

Create `frontend/server/contact/email.ts`:

```ts
import type { ContactPayload } from '../../shared/contact.ts'

const RESEND_URL = 'https://api.resend.com/emails'

export type EmailConfig = {
  apiKey: string
  to: string
  from: string
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function sendContactEmail(
  payload: ContactPayload,
  config: EmailConfig,
): Promise<void> {
  const { name, email, subject, message } = payload

  const html = [
    `<p><strong>Name:</strong> ${escapeHtml(name)}</p>`,
    `<p><strong>Email:</strong> ${escapeHtml(email)}</p>`,
    `<p>${escapeHtml(message).replace(/\r?\n/g, '<br>')}</p>`,
  ].join('')

  const text = `Name: ${name}\nEmail: ${email}\n\n${message}`

  const response = await fetch(RESEND_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: config.from,
      to: [config.to],
      reply_to: email,
      subject: `[Portfolio] ${subject}`,
      html,
      text,
    }),
  })

  if (!response.ok) {
    throw new Error(`Resend responded with status ${response.status}`)
  }
}
```

- [ ] **Step 4: Run the tests and type-check**

Run: `npm test && npx tsc -b`
Expected: all tests PASS, no type errors.

- [ ] **Step 5: Commit**

```bash
git add server
git commit -m "feat: add recaptcha verification and resend email modules"
```

---

### Task 3: Request handler

**Files:**
- Create: `frontend/server/contact/handler.ts`
- Test: `frontend/server/contact/handler.test.ts`

**Interfaces:**
- Consumes: `validateContact` (Task 1), `verifyRecaptcha` (Task 2), `sendContactEmail` (Task 2).
- Produces:
  - `type ContactEnv = { RECAPTCHA_SECRET_KEY?: string; RESEND_API_KEY?: string; CONTACT_TO_EMAIL?: string; CONTACT_FROM_EMAIL?: string }`
  - `handleContactRequest(request: Request, env: ContactEnv): Promise<Response>`: always resolves with a JSON `Response`, never throws. Success body `{ ok: true }`; failures `{ error: string }` (400 invalid data also includes `errors`).

- [ ] **Step 1: Write the failing test**

Create `frontend/server/contact/handler.test.ts`:

```ts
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
    expect((await response.json()).errors).toHaveProperty('email')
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL (cannot resolve `./handler.ts`).

- [ ] **Step 3: Write the implementation**

Create `frontend/server/contact/handler.ts`:

```ts
import { validateContact } from '../../shared/contact.ts'
import { sendContactEmail } from './email.ts'
import { verifyRecaptcha } from './recaptcha.ts'

export type ContactEnv = {
  RECAPTCHA_SECRET_KEY?: string
  RESEND_API_KEY?: string
  CONTACT_TO_EMAIL?: string
  CONTACT_FROM_EMAIL?: string
}

const MAX_BODY_CHARS = 20_000
const DEFAULT_FROM = 'Portfolio <onboarding@resend.dev>'

function json(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  })
}

export async function handleContactRequest(
  request: Request,
  env: ContactEnv,
): Promise<Response> {
  if (request.method !== 'POST') {
    return json(405, { error: 'Method not allowed' }, { Allow: 'POST' })
  }

  const secret = env.RECAPTCHA_SECRET_KEY
  const apiKey = env.RESEND_API_KEY
  const to = env.CONTACT_TO_EMAIL
  if (!secret || !apiKey || !to) {
    return json(500, { error: 'Server is not configured' })
  }

  let body: unknown
  try {
    const raw = await request.text()
    if (raw.length > MAX_BODY_CHARS) {
      return json(400, { error: 'Request too large' })
    }
    body = JSON.parse(raw)
  } catch {
    return json(400, { error: 'Invalid JSON' })
  }

  const result = validateContact(body)
  if (!result.ok) {
    return json(400, { error: 'Invalid data', errors: result.errors })
  }

  let isHuman: boolean
  try {
    isHuman = await verifyRecaptcha(result.value.recaptchaToken, secret)
  } catch {
    return json(502, { error: 'Could not verify reCAPTCHA' })
  }
  if (!isHuman) {
    return json(400, { error: 'Invalid reCAPTCHA' })
  }

  try {
    await sendContactEmail(result.value, {
      apiKey,
      to,
      from: env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
    })
  } catch {
    return json(502, { error: 'Could not send the message' })
  }

  return json(200, { ok: true })
}
```

- [ ] **Step 4: Run the tests, type-check and lint**

Run: `npm test && npx tsc -b && npm run lint`
Expected: all tests PASS, no errors.

- [ ] **Step 5: Commit**

```bash
git add server/contact/handler.ts server/contact/handler.test.ts
git commit -m "feat: add contact request handler"
```

---

### Task 4: Vite dev API plugin and environment files

**Files:**
- Create: `frontend/server/devApiPlugin.ts`
- Modify: `frontend/vite.config.ts`
- Create: `frontend/.env.example`
- Create: `frontend/.env.local` (git-ignored by the existing `*.local` rule)

**Interfaces:**
- Consumes: `handleContactRequest`, `ContactEnv` (Task 3).
- Produces: `devApiPlugin(): Plugin`: while `npm run dev` runs, `/api/contact` is answered by the handler. `import.meta.env.VITE_RECAPTCHA_SITE_KEY` is the public site key for the UI.

- [ ] **Step 1: Write the plugin**

Create `frontend/server/devApiPlugin.ts`:

```ts
import type { IncomingMessage, ServerResponse } from 'node:http'
import { loadEnv, type Plugin } from 'vite'
import { handleContactRequest } from './contact/handler.ts'

async function toWebRequest(req: IncomingMessage): Promise<Request> {
  const headers = new Headers()
  for (const [name, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) value.forEach((item) => headers.append(name, item))
    else if (value !== undefined) headers.set(name, value)
  }

  const method = req.method ?? 'GET'
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk as Buffer)
  const hasBody = method !== 'GET' && method !== 'HEAD'

  return new Request(`http://${req.headers.host ?? 'localhost'}/api/contact`, {
    method,
    headers,
    body: hasBody ? new Uint8Array(Buffer.concat(chunks)) : undefined,
  })
}

async function sendWebResponse(response: Response, res: ServerResponse) {
  res.statusCode = response.status
  response.headers.forEach((value, name) => res.setHeader(name, value))
  res.end(Buffer.from(await response.arrayBuffer()))
}

export function devApiPlugin(): Plugin {
  return {
    name: 'dev-contact-api',
    configureServer(server) {
      // Loads every key from .env files (not only VITE_*). They stay on the
      // server: only VITE_* keys are ever exposed to the browser bundle.
      const env = loadEnv(server.config.mode, server.config.envDir, '')

      server.middlewares.use('/api/contact', async (req, res) => {
        try {
          const response = await handleContactRequest(await toWebRequest(req), env)
          await sendWebResponse(response, res)
        } catch {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Unexpected server error' }))
        }
      })
    },
  }
}
```

- [ ] **Step 2: Register the plugin**

Replace `frontend/vite.config.ts` with:

```ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { devApiPlugin } from './server/devApiPlugin.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devApiPlugin()],
})
```

- [ ] **Step 3: Create the env files**

Create `frontend/.env.example`:

```
# Public: exposed to the browser. Google's public TEST site key (always passes).
VITE_RECAPTCHA_SITE_KEY=6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI

# Server only. NEVER prefix with VITE_. Google's public TEST secret key.
RECAPTCHA_SECRET_KEY=6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe

# Server only. Create it at https://resend.com/api-keys
RESEND_API_KEY=

# Inbox that receives the messages. Until a domain is verified in Resend this
# must be the same email used to create the Resend account.
CONTACT_TO_EMAIL=

# Optional. Defaults to "Portfolio <onboarding@resend.dev>".
CONTACT_FROM_EMAIL=
```

Create `frontend/.env.local` with the same content as `.env.example` (leave `RESEND_API_KEY=` and `CONTACT_TO_EMAIL=` empty here; Jeramy fills them in locally. Never paste a real key into a committed file or into chat).

- [ ] **Step 4: Verify `.env.local` is ignored and example is tracked**

Run: `git check-ignore -v .env.local && git status --short`
Expected: `.env.local` is reported as ignored; `.env.example` shows as untracked (to be added).

- [ ] **Step 5: Verify the endpoint with the dev server**

Run (background): `npm run dev` and note the port (usually 5173). Then in another shell:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5173/api/contact
curl -s -w " %{http_code}\n" -X POST http://localhost:5173/api/contact -H "Content-Type: application/json" -d '{"name":"Ada"}'
```
Expected: the GET prints `405` (the method check runs first). The POST prints a JSON error followed by `500`, because `RESEND_API_KEY` and `CONTACT_TO_EMAIL` are still empty.
Then temporarily set `RESEND_API_KEY=x` and `CONTACT_TO_EMAIL=a@b.com` in `.env.local`, restart `npm run dev`, and repeat the POST: expect `400` with `"errors"` listing the missing fields. Restore the two values to empty afterwards. Stop the dev server.

- [ ] **Step 6: Type-check, lint and commit**

Run: `npx tsc -b && npm run lint && npm test`
Expected: PASS.

```bash
git add server/devApiPlugin.ts vite.config.ts .env.example
git commit -m "feat: serve /api/contact in the vite dev server"
```

---

### Task 5: Contact service and form hook

**Files:**
- Create: `frontend/src/services/contactService.ts`
- Create: `frontend/src/hooks/useContactForm.ts`

**Interfaces:**
- Consumes: `ContactPayload`, `ContactErrors`, `validateContact` from `../../shared/contact.ts`.
- Produces:
  - `class ContactError extends Error` and `sendContact(payload: ContactPayload): Promise<void>` (throws `ContactError` with a user-facing English message).
  - `type ContactValues = { name: string; email: string; subject: string; message: string }`
  - `type ContactStatus = 'idle' | 'sending' | 'sent' | 'error'`
  - `useContactForm(): { values: ContactValues; errors: ContactErrors; status: ContactStatus; formError: string; setField(field: keyof ContactValues, value: string): void; setToken(token: string): void; submit(event: FormEvent<HTMLFormElement>): Promise<boolean> }`. `submit` resolves `true` only when a send was attempted (so the caller must reset the reCAPTCHA widget), `false` when client validation stopped it.

- [ ] **Step 1: Write the service**

Create `frontend/src/services/contactService.ts`:

```ts
import type { ContactPayload } from '../../shared/contact.ts'

export class ContactError extends Error {}

const GENERIC_MESSAGE = "Couldn't send your message. Please try again later."

export async function sendContact(payload: ContactPayload): Promise<void> {
  let response: Response
  try {
    response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new ContactError('Network error. Check your connection and try again.')
  }

  if (response.ok) return

  throw new ContactError(
    response.status === 400
      ? 'Please check the form and complete the reCAPTCHA again.'
      : GENERIC_MESSAGE,
  )
}
```

- [ ] **Step 2: Write the hook**

Create `frontend/src/hooks/useContactForm.ts`:

```ts
import { useState, type FormEvent } from 'react'
import { validateContact, type ContactErrors } from '../../shared/contact.ts'
import { ContactError, sendContact } from '../services/contactService.ts'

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
  const [values, setValues] = useState<ContactValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<ContactStatus>('idle')
  const [formError, setFormError] = useState('')
  const [token, setToken] = useState('')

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
      setToken('')
    }

    return true
  }

  return { values, errors, status, formError, setField, setToken: updateToken, submit }
}
```

- [ ] **Step 3: Type-check and lint**

Run: `npx tsc -b && npm run lint`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/services src/hooks
git commit -m "feat: add contact service and form hook"
```

---

### Task 6: Contact form UI

**Files:**
- Modify: `frontend/package.json` (dependencies `react-google-recaptcha`, `@types/react-google-recaptcha`)
- Create: `frontend/src/components/FormField/formField.tsx`
- Create: `frontend/src/components/FormField/formField.css`
- Create: `frontend/src/components/ContactForm/contactForm.tsx`
- Create: `frontend/src/components/ContactForm/contactForm.css`
- Modify: `frontend/src/pages/Contact/contact.tsx`

**Interfaces:**
- Consumes: `useContactForm` (Task 5), `LIMITS` (Task 1), `import.meta.env.VITE_RECAPTCHA_SITE_KEY` (Task 4).
- Produces: `<ContactForm />` (no props) used by the Contact page.

- [ ] **Step 1: Install the reCAPTCHA component**

Run:
```bash
npm install react-google-recaptcha
npm install --save-dev @types/react-google-recaptcha
```
If npm reports a peer-dependency conflict with React 19, STOP and report it instead of forcing the install.

- [ ] **Step 2: Write `FormField`**

Create `frontend/src/components/FormField/formField.tsx`:

```tsx
import './formField.css'

type FormFieldProps = {
  id: string
  label: string
  value: string
  maxLength: number
  onChange: (value: string) => void
  error?: string
  multiline?: boolean
  type?: 'text' | 'email'
}

function FormField({
  id,
  label,
  value,
  maxLength,
  onChange,
  error,
  multiline = false,
  type = 'text',
}: FormFieldProps) {
  const errorId = `${id}-error`
  const shared = {
    id,
    value,
    maxLength,
    className: 'formFieldControl',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
  }

  return (
    <div className="formField">
      <label className="formFieldLabel" htmlFor={id}>
        {label}
      </label>

      {multiline ? (
        <textarea {...shared} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input {...shared} type={type} onChange={(event) => onChange(event.target.value)} />
      )}

      {error && (
        <p id={errorId} className="formFieldError" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default FormField
```

Create `frontend/src/components/FormField/formField.css`:

```css
.formField {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.formFieldLabel {
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #a9a5b5;
}

.formFieldControl {
  width: 100%;
  box-sizing: border-box;
  padding: 0.75rem 1rem;

  font: inherit;
  color: #e5e1f0;

  border: 0.0625rem solid rgba(130, 120, 170, 0.3);
  border-radius: 0.5rem;
  background: rgba(15, 15, 23, 0.6);
}

.formFieldControl[aria-invalid='true'] {
  border-color: #ff6b81;
}

textarea.formFieldControl {
  min-height: 10rem;
  resize: vertical;
}

.formFieldError {
  margin: 0;
  font-size: 0.85rem;
  color: #ff8fa0;
}
```

- [ ] **Step 3: Write `ContactForm`**

Create `frontend/src/components/ContactForm/contactForm.tsx`:

```tsx
import './contactForm.css'
import { useRef, type FormEvent } from 'react'
import ReCAPTCHA from 'react-google-recaptcha'
import { LIMITS } from '../../../shared/contact.ts'
import { useContactForm } from '../../hooks/useContactForm'
import FormField from '../FormField/formField'

const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined

function ContactForm() {
  const { values, errors, status, formError, setField, setToken, submit } =
    useContactForm()
  const recaptchaRef = useRef<ReCAPTCHA>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const attempted = await submit(event)
    // A reCAPTCHA token is single-use, so the widget restarts after every send.
    if (attempted) recaptchaRef.current?.reset()
  }

  return (
    <form className="contactForm" onSubmit={handleSubmit} noValidate>
      <FormField
        id="contact-name"
        label="Name"
        value={values.name}
        maxLength={LIMITS.name}
        error={errors.name}
        onChange={(value) => setField('name', value)}
      />
      <FormField
        id="contact-email"
        label="Email"
        type="email"
        value={values.email}
        maxLength={LIMITS.email}
        error={errors.email}
        onChange={(value) => setField('email', value)}
      />
      <FormField
        id="contact-subject"
        label="Subject"
        value={values.subject}
        maxLength={LIMITS.subject}
        error={errors.subject}
        onChange={(value) => setField('subject', value)}
      />
      <FormField
        id="contact-message"
        label="Message"
        multiline
        value={values.message}
        maxLength={LIMITS.message}
        error={errors.message}
        onChange={(value) => setField('message', value)}
      />

      {SITE_KEY ? (
        <div className="contactRecaptcha">
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={SITE_KEY}
            theme="dark"
            onChange={(token) => setToken(token ?? '')}
            onExpired={() => setToken('')}
          />
          {errors.recaptchaToken && (
            <p className="formFieldError" role="alert">
              {errors.recaptchaToken}
            </p>
          )}
        </div>
      ) : (
        <p className="formFieldError" role="alert">
          reCAPTCHA is not configured. Set VITE_RECAPTCHA_SITE_KEY in .env.local.
        </p>
      )}

      <button className="contactSubmit" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'SENDING...' : 'SEND MESSAGE'}
      </button>

      <p className="contactStatus" role="status" aria-live="polite">
        {status === 'sent' && 'Message sent. Thank you!'}
        {status === 'error' && formError}
      </p>
    </form>
  )
}

export default ContactForm
```

Create `frontend/src/components/ContactForm/contactForm.css`:

```css
.contactForm {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  max-width: 40rem;
  margin: 0 auto;
}

.contactRecaptcha {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.contactSubmit {
  align-self: flex-start;
  padding: 0.75rem 2rem;

  border: 0;
  border-radius: 0.5rem;

  font: inherit;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #ffffff;

  background: var(--gradient-accent);
  cursor: pointer;
}

.contactSubmit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.contactStatus {
  margin: 0;
  min-height: 1.5rem;
  color: #e5e1f0;
}
```

- [ ] **Step 4: Use the form in the Contact page**

Replace `frontend/src/pages/Contact/contact.tsx` with:

```tsx
import ContactForm from '../../components/ContactForm/contactForm'

function Contact() {
  return (
    <section className="contentBox">
      <h1>Contact</h1>
      <ContactForm />
    </section>
  )
}

export default Contact
```

- [ ] **Step 5: Build, lint and test**

Run: `npm test && npm run lint && npm run build`
Expected: all PASS.

- [ ] **Step 6: Look at it in the browser**

Run: `npm run dev`, open `http://localhost:5173/contact`.
Check, with the empty `RESEND_API_KEY`:
- Submitting the empty form shows an error under every field and under the reCAPTCHA, and sends no request (Network tab).
- Fields stop accepting text at their limits (100 / 254 / 150 / 5000).
- After ticking the (test) reCAPTCHA and filling valid data, the request goes out and the page shows the generic error message (the server answers 500), and the reCAPTCHA widget resets to unchecked.
- Tab, Enter and Space work and the focus ring is visible.
- At 1440px and at phone width there is no horizontal scroll.
Stop the dev server.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json src
git commit -m "feat: add contact form page with recaptcha"
```

---

### Task 7: Real send and final checks

**Files:** none (verification only). Needs the Resend key from Jeramy.

- [ ] **Step 1: Jeramy fills the local secrets**

In `frontend/.env.local` (never committed, never shared in chat) set `RESEND_API_KEY` to the real key and `CONTACT_TO_EMAIL` to the email used to create the Resend account.

- [ ] **Step 2: Real send**

Run `npm run dev`, open `/contact`, fill the form with subject `Test from portfolio`, tick the reCAPTCHA and send.
Expected: "Message sent. Thank you!", the form is cleared, the reCAPTCHA is unchecked, and an email arrives with subject `[Portfolio] Test from portfolio`. Replying to it addresses the sender's email (`reply_to`).

- [ ] **Step 3: Check that no secret ends up in the bundle**

Run:
```bash
npm run build && grep -rlE "RESEND_API_KEY|RECAPTCHA_SECRET_KEY|re_[A-Za-z0-9]{10,}" dist || echo "clean"
```
Expected: `clean`.

- [ ] **Step 4: Full verification**

Run: `npm test && npm run lint && npm run build`
Expected: all PASS.

- [ ] **Step 5: Push**

```bash
git push -u origin feature/contact
```
Jeramy opens the PR.
