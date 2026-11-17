// Response contract of our own API endpoints (today only POST /api/contact).
// The server builds these bodies (server/apiResponse.ts) and the browser reads
// them (src/services/contact.service.ts). Keystone is NOT covered: it answers
// in the standard GraphQL format ({ data, errors }).
//
// This folder is compiled for both the browser and Node, so it must never
// import from src/ or server/.
import type { ContactErrors } from './contact.types.ts'

// Why a request failed. The HTTP status gives the category (4xx: the request,
// 5xx: the server); the code gives the exact cause, so the client never has to
// guess from the status alone.
export type ApiErrorCode =
  | 'METHOD_NOT_ALLOWED'
  | 'INVALID_JSON'
  | 'PAYLOAD_TOO_LARGE'
  | 'VALIDATION_FAILED'
  | 'RECAPTCHA_FAILED'
  | 'SERVER_MISCONFIGURED'
  | 'UPSTREAM_UNAVAILABLE'
  | 'INTERNAL'

export type ApiSuccess<T = undefined> = { ok: true; data?: T }

// `message` is a short generic text for developers. It never contains details
// from external services or credentials; the UI picks its own text from `code`.
export type ApiFailure = {
  ok: false
  code: ApiErrorCode
  message: string
  fields?: ContactErrors
}

export type ApiResponse<T = undefined> = ApiSuccess<T> | ApiFailure
