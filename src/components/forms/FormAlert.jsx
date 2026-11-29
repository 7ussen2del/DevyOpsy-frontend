import './FormAlert.css'

// Form-level error (wrong credentials, service unavailable). role="alert"
// makes screen readers announce it when it appears.
export default function FormAlert({ children }) {
  if (!children) return null
  return <div className="form-alert" role="alert">{children}</div>
}
