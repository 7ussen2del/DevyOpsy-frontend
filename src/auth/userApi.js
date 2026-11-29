import { AUTH_URL } from './authApi'
import { authedRequest } from './authedRequest'

/**
 * GET /user/ (auth). The full profile: login and registration responses may
 * carry fewer fields, so use this whenever complete data is needed.
 */
export function fetchCurrentUser() {
  return authedRequest(`${AUTH_URL}/user/`)
}
