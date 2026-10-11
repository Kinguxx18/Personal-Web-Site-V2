import './contactForm.css'
import { useRef, type FormEvent } from 'react'
import ReCAPTCHA from 'react-google-recaptcha'
import { LIMITS } from '../../../shared/contact.ts'
import { useContactForm } from '../../hooks/useContactForm'
import FormField from '../FormField/formField'

// reCAPTCHA v2 flow, step 1 (browser): the widget shows the checkbox and, once
// the visitor solves it, hands us a one-time token. The site key is public, so
// it is the only reCAPTCHA value with the VITE_ prefix (exposed to the bundle).
// The matching secret key stays on the server (see server/contact/recaptcha.ts).
const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined

function ContactForm() {
  const { values, errors, status, formError, setField, setToken, submit } =
    useContactForm()
  const recaptchaRef = useRef<ReCAPTCHA>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const attempted = await submit(event)
    // Step 2: the token travels with the form data to /api/contact. Google only
    // accepts a token once, so the widget is reset after every send attempt.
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
            // onChange fires with the token when solved and with null if it
            // is cleared; tokens also expire after ~2 minutes (onExpired).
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
