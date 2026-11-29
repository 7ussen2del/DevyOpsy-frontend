import { Navigate, Outlet, useLocation } from 'react-router-dom'
import SessionLoading from '../components/auth/SessionLoading'
import { ROUTES } from '../routes'
import useAuth from './useAuth'

// Foundation for the authenticated workspace: wrap future private routes in
// <Route element={<RequireAuth />}>. Nothing uses it yet.
export default function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <SessionLoading />
  if (status === 'unauthenticated') {
    return <Navigate to={ROUTES.login} replace state={{ from: location }} />
  }
  return <Outlet />
}
