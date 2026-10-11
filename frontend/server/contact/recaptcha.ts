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

  const data = (await response.json()) as { success?: boolean }
  return data.success === true
}
