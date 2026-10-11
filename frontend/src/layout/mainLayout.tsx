import './mainLayout.css'
import './contentBox.css'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar/navbar'
import Footer from '../components/Footer/footer'

function MainLayout() {
  return (
    <div className="mainLayout">
      <Navbar />
      <main className="mainContent">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default MainLayout
