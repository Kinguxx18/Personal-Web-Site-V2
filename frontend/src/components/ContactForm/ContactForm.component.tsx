import { useRef, type FormEvent } from 'react'
import ReCAPTCHA from 'react-google-recaptcha'
import { CONTACT_LIMITS } from '../../../shared/contact.validation.ts'
import { RECAPTCHA_SITE_KEY } from '../../config/env.config.ts'
import { useContactForm } from '../../hooks/useContactForm.hook.ts'
import FormField from '../FormField/FormField.component'

// reCAPTCHA v2 flow, step 1 (browser): the widget shows the checkbox and, once
// the visitor solves it, hands us a one-time token. The site key is public
// (see config/env.config.ts); the matching secret key stays on the server
// (see server/contact/recaptcha.ts).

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
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="contact-form__row">
        <FormField
          id="contact-name"
          label="Name"
          autoComplete="name"
          value={values.name}
          maxLength={CONTACT_LIMITS.name}
          error={errors.name}
          onChange={(value) => setField('name', value)}
        />
        <FormField
          id="contact-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          maxLength={CONTACT_LIMITS.email}
          error={errors.email}
          onChange={(value) => setField('email', value)}
        />
      </div>
      <FormField
        id="contact-subject"
        label="Subject"
        value={values.subject}
        maxLength={CONTACT_LIMITS.subject}
        error={errors.subject}
        onChange={(value) => setField('subject', value)}
      />
      <FormField
        id="contact-message"
        label="Message"
        multiline
        value={values.message}
        maxLength={CONTACT_LIMITS.message}
        error={errors.message}
        onChange={(value) => setField('message', value)}
      />

      {RECAPTCHA_SITE_KEY ? (
        <div className="contact-form__recaptcha">
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={RECAPTCHA_SITE_KEY}
            theme="dark"
            // onChange fires with the token when solved and with null if it
            // is cleared; tokens also expire after ~2 minutes (onExpired).
            onChange={(token) => setToken(token ?? '')}
            onExpired={() => setToken('')}
          />
          {errors.recaptchaToken && (
            <p className="error-text" role="alert">
              {errors.recaptchaToken}
            </p>
          )}
        </div>
      ) : (
        <p className="error-text" role="alert">
          reCAPTCHA is not configured.
        </p>
      )}

      <div className="contact-form__actions">
        <button className="button" type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>

        <p
          className={`contact-form__status ${status === 'error' ? 'contact-form__status--error' : ''} ${status === 'sent' ? 'contact-form__status--success' : ''}`}
          role="status"
          aria-live="polite"
        >
          {status === 'sent' && 'Message sent. Thank you!'}
          {status === 'error' && formError}
        </p>
      </div>
    </form>
  )
}

export default ContactForm
