import ContactForm from '../../components/ContactForm/ContactForm.component'
import PageHeader from '../../components/PageHeader/PageHeader.component'
import SectionHeading from '../../components/SectionHeading/SectionHeading.component'
import { useProfile } from '../../hooks/useProfile.hook.ts'
import styles from './Contact.module.css'

function Contact() {
  const profile = useProfile()
  const intro = profile.status === 'success' ? profile.data.contact?.intro : undefined

  return (
    <>
      <PageHeader title="Contact" intro={intro || undefined} />

      <section className={styles.card} aria-labelledby="contact-form-heading">
        <SectionHeading id="contact-form-heading">Send a message</SectionHeading>
        <ContactForm />
      </section>
    </>
  )
}

export default Contact
