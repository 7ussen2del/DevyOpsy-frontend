import { useRef, useState } from 'react'
import { parseDrfError } from '../services/errors'

/**
 * Shared behaviour for the login and registration forms: controlled values,
 * client validation, API error mapping, single submission, focus on the first
 * error.
 *
 * @param initialValues  { fieldName: '' } - its key order is the focus order
 * @param validate       (values) => { fieldName: 'message' }, empty when valid
 * @param submit         async (values) => void; throws on failure
 * @param fieldMap       API field name -> form field name
 */
export default function useAuthForm({ initialValues, validate, submit, fieldMap }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const inFlight = useRef(false)
  const fields = useRef({})

  const focusFirstError = (found) => {
    const first = Object.keys(initialValues).find((name) => found[name])
    if (first) fields.current[first]?.focus()
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    inputRef: (node) => {
      fields.current[name] = node
    },
    onChange: (event) => {
      const { value } = event.target
      setValues((current) => ({ ...current, [name]: value }))
      setErrors((current) => {
        if (!current[name]) return current
        const { [name]: _removed, ...rest } = current
        return rest
      })
      setFormError('')
    },
  })

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (inFlight.current) return

    const clientErrors = validate(values)
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors)
      setFormError('')
      focusFirstError(clientErrors)
      return
    }

    inFlight.current = true
    setSubmitting(true)
    setErrors({})
    setFormError('')
    try {
      await submit(values)
    } catch (error) {
      const parsed = parseDrfError(error, fieldMap)
      setErrors(parsed.fieldErrors)
      setFormError(parsed.formError)
      focusFirstError(parsed.fieldErrors)
    } finally {
      inFlight.current = false
      setSubmitting(false)
    }
  }

  return { fieldProps, handleSubmit, formError, submitting }
}
