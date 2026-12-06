// Deployment service endpoints (FRONTEND_ENDPOINTS.md section 3). Errors from
// this service are DRF-shaped ({ detail } / { field: [msgs] }).

import { authedRequest } from '../auth/authedRequest'
import { DEPLOYMENT_API_URL } from '../config/env'
import { ApiError } from '../services/http'

const BASE = `${DEPLOYMENT_API_URL}/api/deployments`

function requireDeployment(data) {
  if (!data || typeof data !== 'object' || data.id == null || typeof data.status !== 'string') {
    throw new ApiError({ kind: 'invalid_response' })
  }
  return data
}

/** GET /deployments/?application_id=  ->  plain array (no pagination) */
export async function fetchDeployments(applicationId, { signal } = {}) {
  const data = await authedRequest(`${BASE}/?application_id=${encodeURIComponent(applicationId)}`, { signal })
  if (!Array.isArray(data)) throw new ApiError({ kind: 'invalid_response' })
  return data.map(requireDeployment)
}

/**
 * POST /deployments/{id}/redeploy/, no body  ->  202 Deployment.
 * A 502 also carries a Deployment (status FAILED + error_message); it is returned
 * like any other result so the caller reports the real outcome.
 * `id` must be a deployment id, never an application id.
 */
export async function redeployDeployment(id) {
  try {
    return requireDeployment(await authedRequest(`${BASE}/${encodeURIComponent(id)}/redeploy/`, { method: 'POST' }))
  } catch (error) {
    if (error instanceof ApiError && error.status === 502 && error.data?.status === 'FAILED') return error.data
    throw error
  }
}
