import styles from './StatusMessage.module.css'

type StatusMessageProps = {
  kind: 'loading' | 'error' | 'empty'
  children: string
  onRetry?: () => void
}

// Loading, error and empty states for content that comes from Keystone.
function StatusMessage({ kind, children, onRetry }: StatusMessageProps) {
  return (
    <div className={`${styles.status} ${kind === 'error' ? styles.error : ''}`}>
      <p role={kind === 'error' ? 'alert' : 'status'}>{children}</p>
      {kind === 'error' && onRetry && (
        <button type="button" className="button buttonSecondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}

export default StatusMessage
