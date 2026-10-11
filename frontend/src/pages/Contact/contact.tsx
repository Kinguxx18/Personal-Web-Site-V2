import './contact.css'
import ContactForm from '../../components/ContactForm/contactForm'

function Contact() {
  return (
    <section className="contentBox">
      <h1>Contact</h1>
      <p className="contactIntro">
        Have a question or want to work together? Send me a message and I'll
        get back to you.
      </p>
      <ContactForm />
    </section>
  )
}

export default Contact
