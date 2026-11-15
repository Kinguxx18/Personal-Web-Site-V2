import { Mail } from 'lucide-react'
import SectionHeading from '../../components/SectionHeading/SectionHeading.component'
import SocialLinks from '../../components/SocialLinks/SocialLinks.component'
import StatusMessage from '../../components/StatusMessage/StatusMessage.component'
import TraitCard from '../../components/TraitCard/TraitCard.component'
import { useProfile } from '../../hooks/useProfile.hook.ts'
import { getSocialLinks } from '../../utils/contact.util.ts'
import styles from './About.module.css'

function About() {
  const profile = useProfile()

  if (profile.status !== 'success') {
    return (
      <>
        <h1 className="visuallyHidden">About</h1>
        {profile.status === 'loading' ? (
          <StatusMessage kind="loading">Loading profile…</StatusMessage>
        ) : (
          <StatusMessage kind="error" onRetry={profile.retry}>
            {profile.error}
          </StatusMessage>
        )}
      </>
    )
  }

  const { about, contact, traits } = profile.data
  // The biography is plain text; blank lines separate paragraphs.
  const paragraphs = about?.description.split(/\n\s*\n/).filter((text) => text.trim()) ?? []
  const links = getSocialLinks(contact)
  const email = contact?.email.trim()

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="about-name">
        <h1 id="about-name" className={styles.name}>
          {about?.name || 'About'}
        </h1>
        {about?.title && <p className={styles.role}>{about.title}</p>}

        <div className={styles.bio}>
          <SectionHeading id="about-heading">About</SectionHeading>
          {paragraphs.length > 0 ? (
            paragraphs.map((text, index) => <p key={index}>{text}</p>)
          ) : (
            <p className={styles.empty}>The biography has not been added yet.</p>
          )}
        </div>

        {(links.length > 0 || email) && (
          <div className={styles.connect}>
            <h2 className={styles.connectTitle}>Find me online</h2>
            {email && (
              <a className={styles.email} href={`mailto:${email}`}>
                <Mail className={styles.emailIcon} aria-hidden="true" />
                {email}
              </a>
            )}
            {links.length > 0 && <SocialLinks links={links} />}
          </div>
        )}
      </section>

      {traits.length > 0 && (
        <section aria-labelledby="traits-heading">
          <SectionHeading id="traits-heading">Traits</SectionHeading>
          <ul className={styles.traits}>
            {traits.map((trait) => (
              <li key={trait.id}>
                <TraitCard icon={trait.icon} title={trait.title} description={trait.description} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export default About
