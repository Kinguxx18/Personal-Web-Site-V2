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

  // reCAPTCHA is checked before sending any email, after the cheap local
  // validation, so bots cannot trigger Resend calls without a valid token.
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
