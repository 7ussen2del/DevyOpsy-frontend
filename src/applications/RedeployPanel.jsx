import { useCallback, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import FormAlert from '../components/forms/FormAlert'
import { fetchDeployments, redeployDeployment } from '../deployments/deploymentsApi'
import { useRequest } from '../hooks'
import { getErrorMessage } from '../services/errors'
import { formatRelativeTime } from '../utils/time'
import '../components/dashboard/Dashboard.css'
import './Applications.css'

const ENVIRONMENT_LABELS = { dev: 'Development', prod: 'Production' }
const STATUS_LABELS = { PENDING: 'Pending', SYNCING: 'Syncing', HEALTHY: 'Healthy', FAILED: 'Failed' }

const describe = (d) => [ENVIRONMENT_LABELS[d.environment] ?? d.environment, d.host, d.commit_sha && `commit ${d.commit_sha}`].filter(Boolean).join(' · ')

// Shown after environment variables were saved. Saving does not change running
// deployments; the user picks one to redeploy, and confirms.
// `savedCount` increases with every successful save, which reloads the list.
export default function RedeployPanel({ applicationId, savedCount, hasUnsavedChanges }) {
  const load = useCallback((signal) => fetchDeployments(applicationId, { signal }), [applicationId])
  const { status, data, error, retry } = useRequest(load, `${applicationId}:${savedCount}`)
  const [choice, setChoice] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [dialogError, setDialogError] = useState('')
  const [outcome, setOutcome] = useState(null) // { tone, text }

  const selected = data?.find((d) => d.id === choice) ?? null

  const redeploy = async () => {
    if (busy || !selected) return
    setBusy(true)
    setDialogError('')
    try {
      const result = await redeployDeployment(selected.id) // the deployment's id, not the application's
      setConfirming(false)
      setOutcome(
        result.status === 'FAILED'
          ? { tone: 'error', text: `Redeploy failed${result.error_message ? `: ${result.error_message}` : '.'}` }
          : { tone: 'success', text: `Redeploy requested. The deployment is now ${STATUS_LABELS[result.status] ?? result.status}.` },
      )
      retry() // refresh the deployments
    } catch (failure) {
      setDialogError(getErrorMessage(failure))
    } finally {
      setBusy(false)
    }
  }

  let body
  if (status === 'loading') body = <p className="panel-meta" role="status">Checking for existing deployments…</p>
  else if (status === 'error') {
    body = (
      <div className="stack">
        <FormAlert>{`Couldn't load deployments. ${getErrorMessage(error)}`}</FormAlert>
        <div><button className="btn btn-secondary btn-sm" type="button" onClick={retry}>Try again</button></div>
      </div>
    )
  } else if (data.length === 0) {
    body = <p className="panel-intro">This application has no deployments yet. Your variables are saved and will be applied when a deployment is created.</p>
  } else {
    body = (
      <>
        <fieldset className="deploy-choices">
          <legend className="sr-only">Deployment to redeploy</legend>
          {data.map((d) => (
            <label key={d.id} className={`deploy-choice${choice === d.id ? ' is-selected' : ''}`}>
              <input type="radio" name="deployment" value={d.id} checked={choice === d.id} onChange={() => setChoice(d.id)} />
              <span>
                <span className="deploy-title">
                  {ENVIRONMENT_LABELS[d.environment] ?? d.environment}
                  <span className={`deploy-status is-${String(d.status).toLowerCase()}`}>{STATUS_LABELS[d.status] ?? d.status}</span>
                </span>
                <span className="deploy-sub">{describe(d)}{d.updated_at && ` · updated ${formatRelativeTime(d.updated_at)}`}</span>
                {d.status === 'FAILED' && d.error_message && <span className="deploy-sub">{d.error_message}</span>}
              </span>
            </label>
          ))}
        </fieldset>
        <div className="env-footer">
          <button className="btn btn-primary btn-sm" type="button" disabled={!selected || hasUnsavedChanges} onClick={() => { setDialogError(''); setConfirming(true) }}>
            Redeploy selected
          </button>
          {hasUnsavedChanges && <span className="panel-meta">Save your changes before redeploying.</span>}
        </div>
      </>
    )
  }

  return (
    <section className="panel" aria-labelledby="redeploy-title">
      <div className="panel-head"><h2 id="redeploy-title">Apply to deployments</h2></div>
      <div className="panel-body stack">
        <p className="panel-intro">Existing deployments keep running with their previous variables. Redeploy one to apply the saved changes.</p>
        <FormAlert tone={outcome?.tone === 'success' ? 'success' : undefined}>{outcome?.text ?? ''}</FormAlert>
        {body}
      </div>
      <ConfirmDialog
        open={confirming}
        title="Redeploy this deployment?"
        confirmLabel="Redeploy"
        tone="primary"
        busy={busy}
        error={dialogError}
        onConfirm={redeploy}
        onCancel={() => setConfirming(false)}
      >
        {selected && (
          <>
            <p>The current artifact will be re-applied with the latest saved environment variables.</p>
            <p><strong>{ENVIRONMENT_LABELS[selected.environment] ?? selected.environment}</strong> · {describe(selected)}</p>
          </>
        )}
      </ConfirmDialog>
    </section>
  )
}
