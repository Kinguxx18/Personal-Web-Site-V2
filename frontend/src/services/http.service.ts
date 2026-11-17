// The one place where the browser turns HTTP failures into errors. Services
// that call a server (graphql.service, contact.service) use fetchJson and only
// add the rules of their own API on top.

// - 'network': no answer at all (offline, server down, CORS, DNS...).
// - 'status': the server answered with a non-2xx status.
// - 'invalid-response': a 2xx answer whose body is not valid JSON.
export type HttpErrorKind = 'network' | 'status' | 'invalid-response'

export class HttpError extends Error {
  readonly kind: HttpErrorKind
  // Set for 'status' errors.
  readonly status?: number
  // Parsed JSON body of a 'status' error, when there is one. Our own API puts
  // an ApiFailure here (see shared/api.types.ts); other servers may not.
  readonly body?: unknown

  constructor(kind: HttpErrorKind, message: string, details: { status?: number; body?: unknown } = {}) {
    super(message)
    this.name = 'HttpError'
    this.kind = kind
    this.status = details.status
    this.body = details.body
  }
}

// Sends a request and returns the parsed JSON body. Throws HttpError on any
// failure. An aborted request rethrows the original AbortError instead, so
// callers can tell "cancelled on purpose" from "failed".
export async function fetchJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, init)
  } catch (error) {
    if (init.signal?.aborted) throw error
    throw new HttpError('network', 'Could not reach the server.')
  }

  // Read as text first: an error page (HTML) or an empty body must not crash
  // the caller with a SyntaxError.
  const text = await response.text()
  let body: unknown
  try {
    body = text ? JSON.parse(text) : undefined
  } catch {
    body = undefined
    if (response.ok) {
      throw new HttpError('invalid-response', 'The server returned an invalid response.')
    }
  }

  if (!response.ok) {
    throw new HttpError('status', `The server responded with status ${response.status}.`, {
      status: response.status,
      body,
    })
  }

  return body as T
}
