import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import GuestOnly from './auth/GuestOnly'
import RequireAuth from './auth/RequireAuth'
import useAuth from './auth/useAuth'
import SessionLoading from './components/auth/SessionLoading'
import WorkspaceLayout from './layouts/WorkspaceLayout'
import DashboardPage from './pages/DashboardPage'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import { ROUTES } from './routes'

// Client-side navigation keeps the scroll position; start new pages at the top
// (in-page #anchors are left to the browser).
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

// Unknown paths (including workspace pages that do not exist yet): signed-in
// users go to their dashboard, everyone else to the landing page.
function FallbackRedirect() {
  const { status } = useAuth()
  if (status === 'loading') return <SessionLoading />
  return <Navigate to={status === 'authenticated' ? ROUTES.dashboard : ROUTES.home} replace />
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path={ROUTES.home} element={<LandingPage />} />
        <Route element={<GuestOnly />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
        </Route>
        <Route element={<RequireAuth />}>
          {/* Every private page nests inside the shared workspace layout. */}
          <Route element={<WorkspaceLayout />}>
            <Route path={ROUTES.dashboard} element={<DashboardPage />} />
            {/* Later groups: applications, createApplication, accountSettings (see layouts/navigation.js) */}
          </Route>
        </Route>
        <Route path="*" element={<FallbackRedirect />} />
      </Routes>
    </>
  )
}
