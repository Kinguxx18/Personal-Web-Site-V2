import './navbar.css'
import { NavLink } from 'react-router-dom'
import { PATHS } from '../../routes/paths'

const LINKS = [
  { to: PATHS.about, label: 'ABOUT' },
  { to: PATHS.skills, label: 'SKILLS' },
  { to: PATHS.contact, label: 'CONTACT' },
]

function Navbar() {
  return (
    <header className="navbar">
      <NavLink to={PATHS.about} className="navbarLogo">
        KINGUXX
      </NavLink>

      <nav aria-label="Main">
        <ul className="navbarLinks">
          {LINKS.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  isActive ? 'navbarLink navbarLinkActive' : 'navbarLink'
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

export default Navbar
