# DevyOpsy Frontend

React + Vite (JavaScript) frontend for DevyOpsy.

## Getting started

```bash
npm install
cp .env.example .env.local   # optional: only needed to change service URLs
npm run dev                  # http://localhost:5173
npm run lint
npm run build
```

| Variable | Default | Purpose |
|---|---|---|
| `VITE_USERS_API_URL` | `http://localhost:8001` | Users (Auth) service base URL |

The Users service must allow this app's origin (CORS), otherwise browser requests fail
before reaching the API.

## Routes

| Path | Page |
|---|---|
| `/` | Landing page |
| `/login` | Sign in (signed-out users only) |
| `/register` | Create account (signed-out users only) |
| anything else | Redirects to `/` |

Route paths live in `src/routes.js`. `POST_AUTH_PATH` there is where users land after
signing in; it points to `/` until the authenticated workspace exists.

## Project structure

```
src/
  auth/         session store, API calls, AuthProvider, route guards, form hook
  components/   Logo, icons, forms/ (fields, button, alert), auth/ (layout)
  config/       environment-driven configuration
  data/         landing page copy
  pages/        route-level pages
  sections/     landing page sections (component + CSS each)
  services/     generic HTTP client and API error parsing
  styles/       theme tokens (light/dark) and base styles
```

## Authentication

Implemented against `FRONTEND_ENDPOINTS.md`:
`POST /api/auth/registration/`, `POST /api/auth/login/`, `GET /api/auth/user/`, plus
`POST /api/auth/token/refresh/` and `POST /api/auth/logout/` where a refresh token exists.

**Using it in a page**

```jsx
const { status, user, isAuthenticated, login, register, logout, refreshUser } = useAuth()
```

`status` is `'loading'` (checking a stored session), `'authenticated'` or `'unauthenticated'`.
Wrap future private routes in `<Route element={<RequireAuth />}>`. For calls to any
authenticated endpoint use `authedRequest(url, options)` from `src/auth/authedRequest.js`
instead of calling `fetch` directly.

**Token handling**

- Tokens and the user are stored in `localStorage` (`devyopsy.auth.session`), and only
  `src/auth/session.js` touches it. Any script on this origin can read `localStorage`
  (XSS risk); httpOnly cookies would need backend support.
- **Known backend issue:** `/login/` returns `"refresh": ""`. An empty refresh token is
  stored as "none" and is never sent to `/token/refresh/`. Starting a new session replaces
  all earlier tokens, so a login never inherits an older refresh token.
- Sessions from **login** therefore cannot be renewed: when the access token is rejected
  the session ends and the user signs in again. Sessions from **registration** have a
  refresh token, and a 401 triggers one renewal and a single retry.
- Persistence across reloads therefore lasts only as long as the access token does. The
  stored session is re-checked with `GET /user/` on load.
- `logout()` always clears the local session; the server-side revoke (`/logout/`) needs a
  refresh token, so it is skipped for login sessions.
