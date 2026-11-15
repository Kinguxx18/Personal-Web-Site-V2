import { createBrowserRouter, Navigate } from 'react-router-dom'
import MainLayout from '../layout/MainLayout.component'
import About from '../pages/About/About.component'
import Contact from '../pages/Contact/Contact.component'
import Skills from '../pages/Skills/Skills.component'
import { PATHS } from './paths'

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: PATHS.about, element: <About /> },
      { path: PATHS.skills, element: <Skills /> },
      { path: PATHS.contact, element: <Contact /> },
      { path: '*', element: <Navigate to={PATHS.about} replace /> },
    ],
  },
])
