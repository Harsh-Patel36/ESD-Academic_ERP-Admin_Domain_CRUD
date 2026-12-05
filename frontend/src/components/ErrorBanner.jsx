export default function ErrorBanner({ error, onDismiss }) {
  if (!error) return null;

  const isApiError = typeof error === 'object' && error !== null;
  const status = isApiError ? error.status : null;
  const title = isApiError ? error.error || 'Error' : 'Error';
  const message = isApiError ? error.message : String(error);
  const fieldErrors = isApiError ? error.fieldErrors : null;

  return (
    <div className="alert alert-error alert-dismissible" role="alert">
      <div className="alert-content">
        <div className="alert-header">
          {status ? <span className="status-pill">HTTP {status}</span> : null}
          <strong>{title}:</strong> <span>{message}</span>
        </div>
        {fieldErrors && Object.keys(fieldErrors).length > 0 && (
          <ul className="field-error-list">
            {Object.entries(fieldErrors).map(([field, msg]) => (
              <li key={field}>
                <code>{field}</code>: {msg}
              </li>
            ))}
          </ul>
        )}
      </div>
      {onDismiss && (
        <button type="button" className="icon-close-btn" onClick={onDismiss} aria-label="Dismiss error">
          ×
        </button>
      )}
    </div>
  );
}
