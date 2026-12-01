// Service configuration. Components and services import from here instead of
// reading import.meta.env or hardcoding URLs.

const stripTrailingSlash = (url) => url.replace(/\/+$/, '')

// Users (Auth) service. Default matches the local compose setup documented in
// FRONTEND_ENDPOINTS.md.
export const USERS_API_URL = stripTrailingSlash(
  import.meta.env.VITE_USERS_API_URL || 'http://localhost:8001',
)

// Application service (applications, builds, env vars). Same default as the
// local compose setup in FRONTEND_ENDPOINTS.md.
export const APPLICATION_API_URL = stripTrailingSlash(
  import.meta.env.VITE_APPLICATION_API_URL || 'http://localhost:3000',
)

// Deployment service (artifacts, deployments). Same default as the local
// compose setup in FRONTEND_ENDPOINTS.md.
export const DEPLOYMENT_API_URL = stripTrailingSlash(
  import.meta.env.VITE_DEPLOYMENT_API_URL || 'http://localhost:8000',
)
