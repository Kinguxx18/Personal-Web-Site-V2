import { Mail } from 'lucide-react'
import ContactForm from '../../components/ContactForm/ContactForm.component'
import PageHeader from '../../components/PageHeader/PageHeader.component'
import SectionHeading from '../../components/SectionHeading/SectionHeading.component'
import SocialLinks from '../../components/SocialLinks/SocialLinks.component'
import StatusMessage from '../../components/StatusMessage/StatusMessage.component'
import { useProfile } from '../../hooks/useProfile.hook.ts'
import { getSocialLinks } from '../../utils/contact.util.ts'
import styles from './Contact.module.css'

function ContactDetails() {
  const profile = useProfile()

  if (profile.status === 'loading') {
    return <StatusMessage kind="loading">Loading contact details…</StatusMessage>
  }
  if (profile.status === 'error') {
    return (
      <StatusMessage kind="error" onRetry={profile.retry}>
        {profile.error}
      </StatusMessage>
    )
  }

  const { contact } = profile.data
  const email = contact?.email.trim()
  const links = getSocialLinks(contact)

  if (!email && links.length === 0) {
    return <p className={styles.muted}>You can reach me using the form.</p>
  }

  return (
    <div className={styles.details}>
      {email && (
        <a className={styles.email} href={`mailto:${email}`}>
          <Mail className={styles.emailIcon} aria-hidden="true" />
          {email}
        </a>
      )}
      {links.length > 0 && <SocialLinks links={links} />}
    </div>
  )
}

function Contact() {
  const profile = useProfile()
  const intro = profile.status === 'success' ? profile.data.contact?.intro : undefined

  return (
    <>
      <PageHeader title="Contact" intro={intro || undefined} />

      <div className={styles.layout}>
        <section className={styles.card} aria-labelledby="contact-details-heading">
          <SectionHeading id="contact-details-heading">Get in touch</SectionHeading>
          <ContactDetails />
        </section>

        <section className={styles.card} aria-labelledby="contact-form-heading">
          <SectionHeading id="contact-form-heading">Send a message</SectionHeading>
          <ContactForm />
        </section>
      </div>
    </>
  )
}

export default Contact
