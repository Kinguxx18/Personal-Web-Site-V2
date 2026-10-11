import { createBrowserRouter, Navigate } from 'react-router-dom'
import MainLayout from '../layout/mainLayout'
import About from '../pages/About/about'
import Skills from '../pages/Skills/skills'
import Contact from '../pages/Contact/contact'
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
