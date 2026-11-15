import { NavLink } from 'react-router-dom'
import { PATHS } from '../../routes/paths'
import styles from './Navbar.module.css'

const LINKS = [
  { to: PATHS.about, label: 'About' },
  { to: PATHS.skills, label: 'Skills' },
  { to: PATHS.contact, label: 'Contact' },
]

function Navbar() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.navbar}`}>
        <NavLink to={PATHS.about} className={styles.logo}>
          KINGUXX
        </NavLink>

        <nav aria-label="Main">
          <ul className={styles.links}>
            {LINKS.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    isActive ? `${styles.link} ${styles.linkActive}` : styles.link
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
