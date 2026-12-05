import { useCallback, useState } from 'react';
import GoogleSignInButton from '../auth/GoogleSignInButton.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function LoginPage({ googleClientId, onGoogleCredential, loading }) {
  const [error, setError] = useState(null);

  const handleCredential = useCallback(
    async (credential) => {
      setError(null);
      try {
        await onGoogleCredential(credential);
      } catch (err) {
        setError(err);
      }
    },
    [onGoogleCredential]
  );

  return (
    <main className="login-shell">
      <div className="login-card">
        <div className="login-eyebrow">CSE 513-B · Enterprise Software Development</div>
        <h1>Academic ERP Portal</h1>
        <p className="login-subtitle">
          Student Domain Management with Google OAuth 2.0 &amp; Role-Based Access
          Control
        </p>

        <ErrorBanner error={error} onDismiss={() => setError(null)} />

        <div className="login-box">
          <h2>Sign in with Google</h2>
          <p className="muted-text">
            Use an <strong>Admin department</strong> Google email for full Domain CRUD &amp; student
            roster access, or any other Google account to verify <strong>NORMAL_USER</strong>{' '}
            restrictions.
          </p>

          <div className="login-btn-area">
            {loading ? (
              <div className="loading-state">
                <div className="spinner" />
                <span>Verifying Google token with Spring Boot...</span>
              </div>
            ) : (
              <GoogleSignInButton
                clientId={googleClientId}
                onCredential={handleCredential}
                onError={(msg) => setError({ error: 'Google Sign-In', message: msg })}
                disabled={loading}
              />
            )}
          </div>
        </div>

        <div className="role-info-strip">
          <div>
            <strong>ADMIN Role</strong>
            <span>Matched via Employees (Admin dept) or ADMIN_EMAIL</span>
          </div>
          <div>
            <strong>NORMAL_USER Role</strong>
            <span>Any other Google account · 403 on CRUD endpoints</span>
          </div>
        </div>
      </div>
    </main>
  );
}
