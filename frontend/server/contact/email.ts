import type { ContactPayload } from '../../shared/contact.types.ts'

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
