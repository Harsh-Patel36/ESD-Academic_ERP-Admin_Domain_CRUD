export default function Navbar({ user, onLogout, loggingOut }) {
  const isAdmin = user?.role === 'ADMIN';
  const initials = (user?.name || user?.email || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <div className="brand-badge">ERP</div>
          <div>
            <div className="brand-title">Academic ERP</div>
            <div className="brand-subtitle">Student Domain CRUD</div>
          </div>
        </div>

        {user && (
          <div className="user-bar">
            <div className="user-chip">
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.name || user.email}
                  className="avatar-img"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="avatar-fallback">{initials}</div>
              )}
              <div className="user-meta">
                <div className="user-name-row">
                  <span className="user-name">{user.name || user.email}</span>
                  <span className={`role-badge ${isAdmin ? 'role-admin' : 'role-normal'}`}>
                    {user.role}
                  </span>
                </div>
                <div className="user-email">
                  {user.email}
                  {user.department ? ` · ${user.department}` : ''}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={onLogout}
              disabled={loggingOut}
            >
              {loggingOut ? 'Signing out...' : 'Logout'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
