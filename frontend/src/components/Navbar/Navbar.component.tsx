import { NavLink } from 'react-router-dom'
import { PATHS } from '../../routes/paths'

const LINKS = [
  { to: PATHS.about, label: 'About' },
  { to: PATHS.skills, label: 'Skills' },
  { to: PATHS.contact, label: 'Contact' },
]

function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <NavLink to={PATHS.about} className="navbar__logo">
          KINGUXX
        </NavLink>

        <nav aria-label="Main">
          <ul className="navbar__links">
            {LINKS.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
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
