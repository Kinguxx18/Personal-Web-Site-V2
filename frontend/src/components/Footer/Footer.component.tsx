import type { ContactDetails } from '../../types/profile.types.ts'
import { getSocialLinks } from '../../utils/socialLinks.util.ts'
import SocialLinks from '../SocialLinks/SocialLinks.component'
import styles from './Footer.module.css'

type FooterProps = {
  name?: string
  contact: ContactDetails | null
}

function Footer({ name, contact }: FooterProps) {
  const links = getSocialLinks(contact)
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        {links.length > 0 && (
          <nav aria-label="Social links">
            <SocialLinks links={links} />
          </nav>
        )}
        <p className={styles.copyright}>
          © {name ? `${name} ` : ''}
          {year}
        </p>
      </div>
    </footer>
  )
}

export default Footer
