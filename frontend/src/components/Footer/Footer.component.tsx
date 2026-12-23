import type { ContactDetails } from '../../types/profile.types.ts'
import { getSocialLinks } from '../../utils/socialLinks.util.ts'
import SocialLinks from '../SocialLinks/SocialLinks.component'

type FooterProps = {
  name?: string
  contact: ContactDetails | null
}

function Footer({ name, contact }: FooterProps) {
  const links = getSocialLinks(contact)
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container footer__inner">
        {links.length > 0 && (
          <nav aria-label="Social links">
            <SocialLinks links={links} />
          </nav>
        )}
        <p className="footer__copyright">
          © {name ? `${name} ` : ''}
          {year}
        </p>
      </div>
    </footer>
  )
}

export default Footer
