import { Outlet } from 'react-router-dom'
import Footer from '../components/Footer/Footer.component'
import Navbar from '../components/Navbar/Navbar.component'
import { useAsyncData } from '../hooks/useAsyncData.hook.ts'
import { fetchProfile } from '../services/profile.service.ts'
import styles from './MainLayout.module.css'

function MainLayout() {
  // Loaded once for the whole site: the footer needs the name and social links, and the
  // About and Contact pages read the same data through useProfile().
  const profile = useAsyncData(fetchProfile)
  const data = profile.status === 'success' ? profile.data : null

  return (
    <div className={styles.layout}>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className={`container ${styles.main}`} tabIndex={-1}>
        <Outlet context={profile} />
      </main>
      <Footer name={data?.about?.name} contact={data?.contact ?? null} />
    </div>
  )
}

export default MainLayout
