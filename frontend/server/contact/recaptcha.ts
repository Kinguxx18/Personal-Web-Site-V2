const VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify'

// Step 3 (server): the browser's token is never trusted on its own. We send it
// to Google together with the secret key; Google answers { success: true }
// only for a valid, unused token. Resolves true/false for that answer and
// throws if Google cannot be reached, so the handler can answer 502 instead of
// wrongly blaming the visitor.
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

  const data = (await response.json()) as { success?: boolean }
  return data.success === true
}
