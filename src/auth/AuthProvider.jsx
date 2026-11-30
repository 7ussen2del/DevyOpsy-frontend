import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { AuthContext } from './AuthContext'
import { loginUser, logoutUser, registerUser } from './authApi'
import { clearSession, getSession, setUser, startSession, subscribe } from './session'
import { fetchCurrentUser } from './userApi'

/**
 * Exposes the authentication state to the app.
 *
 *   status: 'loading'          a stored session is being checked with GET /user/
 *           'authenticated'    an access token is held
 *           'unauthenticated'  no session
 *
 * Note on persistence: sessions started by login have no refresh token
 * (backend issue), so they last only as long as the access token does. When
 * the backend rejects it the session ends and the user signs in again.
 */
export default function AuthProvider({ children }) {
  const session = useSyncExternalStore(subscribe, getSession)
  const [validating, setValidating] = useState(() => getSession() !== null)
  // True from a deliberate logout() until the next sign-in, so private routes
  // can send the user home instead of to the login page.
  const [signedOutByUser, setSignedOutByUser] = useState(false)
  const started = useRef(false)

  // On first load, check a stored session once. A 401 clears it (authedRequest
  // handles that); network or server errors keep it, since they prove nothing
  // about the token.
  useEffect(() => {
    if (started.current) return
    started.current = true
    if (!getSession()) return
    fetchCurrentUser()
      .then((user) => setUser(user))
      .catch(() => {})
      .finally(() => setValidating(false))
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const data = await loginUser({ email, password })
    startSession(data)
    setSignedOutByUser(false)
    return data.user
  }, [])

  const register = useCallback(async (fields) => {
    const data = await registerUser(fields)
    startSession(data)
    setSignedOutByUser(false)
    return data.user
  }, [])

  const refreshUser = useCallback(async () => {
    const user = await fetchCurrentUser()
    setUser(user)
    return user
  }, [])

  const logout = useCallback(async () => {
    const previous = getSession()
    setSignedOutByUser(true)
    clearSession()
    // Revoking server-side needs a refresh token, which login sessions lack.
    if (previous?.refresh) {
      try {
        await logoutUser({ access: previous.access, refresh: previous.refresh })
      } catch {
        // Already signed out locally; a failed revoke must not block that.
      }
    }
  }, [])

  const status = validating ? 'loading' : session ? 'authenticated' : 'unauthenticated'

  const value = useMemo(
    () => ({
      status,
      isAuthenticated: status === 'authenticated',
      user: session?.user ?? null,
      hasRefreshToken: Boolean(session?.refresh),
      signedOutByUser,
      login,
      register,
      logout,
      refreshUser,
    }),
    [status, session, signedOutByUser, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
