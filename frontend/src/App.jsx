import { useCallback, useEffect, useState } from 'react';
import {
  api,
  clearSession,
  getStoredToken,
  getStoredUser,
  saveSession,
} from './api/client.js';
import Navbar from './components/Navbar.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LoginPage from './pages/LoginPage.jsx';

export default function App() {
  const [user, setUser] = useState(() => getStoredUser());
  const [initializing, setInitializing] = useState(true);
  const [authenticating, setAuthenticating] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [googleClientId, setGoogleClientId] = useState(
    import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  );

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const cfg = await api.getAuthConfig().catch(() => null);
        if (active && cfg?.googleClientId) {
          setGoogleClientId((prev) =>
            prev && !prev.startsWith('your-google-client-id') ? prev : cfg.googleClientId
          );
        }

        const token = getStoredToken();
        if (token) {
          try {
            const profile = await api.getCurrentUser();
            if (active) {
              setUser(profile);
              saveSession(token, profile);
            }
          } catch {
            clearSession();
            if (active) setUser(null);
          }
        }
      } finally {
        if (active) setInitializing(false);
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const handleGoogleCredential = useCallback(async (idToken) => {
    setAuthenticating(true);
    try {
      const auth = await api.loginWithGoogle(idToken);
      saveSession(auth.accessToken, auth.user);
      setUser(auth.user);
    } finally {
      setAuthenticating(false);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await api.logout().catch(() => {});
    } finally {
      clearSession();
      window.google?.accounts?.id?.disableAutoSelect?.();
      setUser(null);
      setLoggingOut(false);
    }
  }, []);

  if (initializing) {
    return (
      <div className="app-shell">
        <Navbar user={null} />
        <div className="center-loading">
          <div className="spinner" />
          <span>Initializing Academic ERP session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Navbar user={user} onLogout={handleLogout} loggingOut={loggingOut} />
      {user ? (
        <DashboardPage user={user} onLogout={handleLogout} />
      ) : (
        <LoginPage
          googleClientId={googleClientId}
          onGoogleCredential={handleGoogleCredential}
          loading={authenticating}
        />
      )}
    </div>
  );
}
