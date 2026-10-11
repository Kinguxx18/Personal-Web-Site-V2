import './mainLayout.css'
import './contentBox.css'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar/navbar'

function MainLayout() {
  return (
    <div className="mainLayout">
      <Navbar />
      <main className="mainContent">
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout
