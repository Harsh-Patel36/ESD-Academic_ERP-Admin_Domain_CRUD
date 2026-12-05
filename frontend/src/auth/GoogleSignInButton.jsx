import { useEffect, useRef, useState } from 'react';
import { loadGoogle } from './loadGoogle';

export default function GoogleSignInButton({ clientId, onCredential, onError, disabled }) {
  const containerRef = useRef(null);
  const [scriptError, setScriptError] = useState(null);
  const [loadingScript, setLoadingScript] = useState(true);

  useEffect(() => {
    let active = true;
    setScriptError(null);

    if (!clientId || clientId.startsWith('your-google-client-id')) {
      setLoadingScript(false);
      return;
    }

    setLoadingScript(true);
    loadGoogle()
      .then((google) => {
        if (!active || !containerRef.current) return;
        containerRef.current.innerHTML = '';
        google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response?.credential) {
              onCredential(response.credential);
            } else {
              onError?.('Google did not return a credential token.');
            }
          },
          ux_mode: 'popup',
        });
        google.accounts.id.renderButton(containerRef.current, {
          theme: 'outline',
          size: 'large',
          type: 'standard',
          shape: 'rectangular',
          text: 'signin_with',
          width: 300,
        });
        setLoadingScript(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadingScript(false);
        setScriptError(err.message);
        onError?.(err.message);
      });

    return () => {
      active = false;
    };
  }, [clientId, onCredential, onError]);

  if (!clientId || clientId.startsWith('your-google-client-id')) {
    return (
      <div className="alert alert-warning">
        <strong>Google Client ID not configured.</strong> Set{' '}
        <code>VITE_GOOGLE_CLIENT_ID</code> in <code>frontend/.env.local</code> (or{' '}
        <code>GOOGLE_CLIENT_ID</code> on the backend) and restart to enable the Google Sign-In button.
      </div>
    );
  }

  return (
    <div className="google-btn-wrapper">
      {loadingScript && <div className="muted-text">Loading Google Sign-In...</div>}
      {scriptError && <div className="alert alert-error">{scriptError}</div>}
      <div
        ref={containerRef}
        style={{
          opacity: disabled ? 0.6 : 1,
          pointerEvents: disabled ? 'none' : 'auto',
          minHeight: '44px',
          display: 'flex',
          justifyContent: 'center',
        }}
      />
    </div>
  );
}
