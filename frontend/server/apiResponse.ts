import type { ApiErrorCode, ApiFailure, ApiSuccess } from '../shared/api.types.ts'
import type { ContactErrors } from '../shared/contact.types.ts'

// Builds every response our API sends, so all endpoints share the format in
// shared/api.types.ts and each error code always maps to the same status.

const STATUS: Record<ApiErrorCode, number> = {
  METHOD_NOT_ALLOWED: 405,
  INVALID_JSON: 400,
  PAYLOAD_TOO_LARGE: 400,
  VALIDATION_FAILED: 400,
  RECAPTCHA_FAILED: 400,
  SERVER_MISCONFIGURED: 500,
  UPSTREAM_UNAVAILABLE: 502,
  INTERNAL: 500,
}

// Generic on purpose: these texts reach the browser, so they never include
// what an external service answered, stack traces or configuration details.
const MESSAGE: Record<ApiErrorCode, string> = {
  METHOD_NOT_ALLOWED: 'Method not allowed',
  INVALID_JSON: 'Invalid JSON',
  PAYLOAD_TOO_LARGE: 'Request too large',
  VALIDATION_FAILED: 'Invalid data',
  RECAPTCHA_FAILED: 'Invalid reCAPTCHA',
  SERVER_MISCONFIGURED: 'Server is not configured',
  UPSTREAM_UNAVAILABLE: 'An external service is unavailable',
  INTERNAL: 'Unexpected server error',
}

type ApiErrorOptions = {
  fields?: ContactErrors
  headers?: Record<string, string>
}

function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  })
}

export function apiSuccess(): Response {
  const body: ApiSuccess = { ok: true }
  return json(200, body)
}

export function apiError(code: ApiErrorCode, { fields, headers }: ApiErrorOptions = {}): Response {
  const body: ApiFailure = { ok: false, code, message: MESSAGE[code], ...(fields && { fields }) }
  return json(STATUS[code], body, headers)
}
