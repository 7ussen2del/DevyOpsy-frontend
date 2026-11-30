// Application service endpoints, as documented in FRONTEND_ENDPOINTS.md.
// Every call goes through authedRequest, so tokens and 401 handling stay in
// src/auth.

import { authedRequest } from '../auth/authedRequest'
import { APPLICATION_API_URL } from '../config/env'
import { ApiError } from '../services/http'

export const MAX_PAGE_SIZE = 100 // the API accepts limit 1-100

/** GET /applications/?limit=&offset=  ->  { count, next, previous, results } */
export async function fetchApplications({ limit = 20, offset = 0, signal } = {}) {
  const data = await authedRequest(`${APPLICATION_API_URL}/applications/?limit=${limit}&offset=${offset}`, { signal })
  if (!data || !Array.isArray(data.results) || typeof data.count !== 'number') {
    throw new ApiError({ kind: 'invalid_response' })
  }
  return data
}
