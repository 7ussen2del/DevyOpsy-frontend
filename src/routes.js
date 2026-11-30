// Route paths in one place.
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  // Authenticated workspace. Only `dashboard` has a page so far; the rest are
  // reserved for later groups (see layouts/navigation.js).
  dashboard: '/dashboard',
  applications: '/applications',
  createApplication: '/applications/new',
  accountSettings: '/settings',
}

// Where a user lands after signing in or registering.
export const POST_AUTH_PATH = ROUTES.dashboard
