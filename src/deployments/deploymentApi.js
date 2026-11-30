// Deployment service endpoints, as documented in FRONTEND_ENDPOINTS.md.
// Errors from this service are DRF-shaped ({ detail } / { field: [msg] }).

import { authedRequest } from '../auth/authedRequest'
import { DEPLOYMENT_API_URL } from '../config/env'
import { ApiError } from '../services/http'

const BASE = `${DEPLOYMENT_API_URL}/api`

function requireArtifact(data) {
  if (!data || typeof data !== 'object' || data.id == null) throw new ApiError({ kind: 'invalid_response' })
  return data
}

/** GET /artifacts/?application_id={id}  ->  Artifact[] (a plain array, not paginated) */
export async function fetchArtifacts(applicationId, { signal } = {}) {
  const data = await authedRequest(`${BASE}/artifacts/?application_id=${encodeURIComponent(applicationId)}`, { signal })
  if (!Array.isArray(data)) throw new ApiError({ kind: 'invalid_response' })
  return data.map(requireArtifact)
}

/** GET /artifacts/{id}/  ->  Artifact */
export async function fetchArtifact(id, { signal } = {}) {
  return requireArtifact(await authedRequest(`${BASE}/artifacts/${encodeURIComponent(id)}/`, { signal }))
}
