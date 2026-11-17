import { validateContact } from '../../shared/contact.validation.ts'
import { apiError, apiSuccess } from '../apiResponse.ts'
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

// Failures of external services are logged here, on the server only, and the
// visitor gets a generic UPSTREAM_UNAVAILABLE. The logged errors only carry an
// HTTP status (see recaptcha.ts and email.ts), never keys or tokens.
export async function handleContactRequest(
  request: Request,
  env: ContactEnv,
): Promise<Response> {
  if (request.method !== 'POST') {
    return apiError('METHOD_NOT_ALLOWED', { headers: { Allow: 'POST' } })
  }

  const secret = env.RECAPTCHA_SECRET_KEY
  const apiKey = env.RESEND_API_KEY
  const to = env.CONTACT_TO_EMAIL
  if (!secret || !apiKey || !to) {
    console.error('[api/contact] Missing RECAPTCHA_SECRET_KEY, RESEND_API_KEY or CONTACT_TO_EMAIL')
    return apiError('SERVER_MISCONFIGURED')
  }

  let body: unknown
  try {
    const raw = await request.text()
    if (raw.length > MAX_BODY_CHARS) {
      return apiError('PAYLOAD_TOO_LARGE')
    }
    body = JSON.parse(raw)
  } catch {
    return apiError('INVALID_JSON')
  }

  const result = validateContact(body)
  if (!result.ok) {
    return apiError('VALIDATION_FAILED', { fields: result.errors })
  }

  // reCAPTCHA is checked before sending any email, after the cheap local
  // validation, so bots cannot trigger Resend calls without a valid token.
  let isHuman: boolean
  try {
    isHuman = await verifyRecaptcha(result.value.recaptchaToken, secret)
  } catch (error) {
    console.error('[api/contact] reCAPTCHA verification failed:', error)
    return apiError('UPSTREAM_UNAVAILABLE')
  }
  if (!isHuman) {
    return apiError('RECAPTCHA_FAILED')
  }

  try {
    await sendContactEmail(result.value, {
      apiKey,
      to,
      from: env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
    })
  } catch (error) {
    console.error('[api/contact] Sending the email failed:', error)
    return apiError('UPSTREAM_UNAVAILABLE')
  }

  return apiSuccess()
}
