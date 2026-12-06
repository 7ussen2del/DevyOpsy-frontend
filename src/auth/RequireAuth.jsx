import { Navigate, Outlet, useLocation } from 'react-router-dom'
import SessionLoading from '../components/auth/SessionLoading'
import { ROUTES } from '../routes'
import useAuth from './useAuth'

// Guards the authenticated workspace: private routes live inside
// <Route element={<RequireAuth />}>. Signed-out visitors go to login (and come
// back afterwards); after a deliberate logout they land on a plain login page.
export default function RequireAuth() {
  const { status, signedOutByUser } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <SessionLoading />
  if (status === 'unauthenticated') {
    if (signedOutByUser) return <Navigate to={ROUTES.login} replace />
    return <Navigate to={ROUTES.login} replace state={{ from: location }} />
  }
  return <Outlet />
}
