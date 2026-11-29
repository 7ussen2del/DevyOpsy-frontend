// Route paths in one place.
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
}

// Where a user lands after signing in or registering. The authenticated
// workspace does not exist yet, so this is the landing page for now.
// Point it at the dashboard route when that group is built.
export const POST_AUTH_PATH = ROUTES.home
