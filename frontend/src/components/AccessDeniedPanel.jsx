import { useState } from 'react';
import { api } from '../api/client.js';
import ErrorBanner from './ErrorBanner.jsx';

export default function AccessDeniedPanel({ user, domains, loadingDomains, onLogout }) {
  const [rbacTestError, setRbacTestError] = useState(null);
  const [testingRbac, setTestingRbac] = useState(false);

  const handleTestForbiddenEndpoint = async () => {
    setTestingRbac(true);
    setRbacTestError(null);
    try {
      await api.createDomain({
        program: 'Unauthorized Test Domain',
        batch: '2026',
        capacity: 30,
        qualification: 'Test',
      });
    } catch (err) {
      setRbacTestError(err);
    } finally {
      setTestingRbac(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="card access-denied-card">
        <div className="access-denied-header">
          <div className="shield-icon" aria-hidden="true">
            !
          </div>
          <div>
            <span className="role-badge role-normal">ACCESS DENIED · ROLE: {user?.role}</span>
            <h1>Admin Role Required for Student Domain Management</h1>
            <p className="muted-text">
              You are signed in as <strong>{user?.name || user?.email}</strong> ({user?.email}).
              Your Google account is authenticated, but it does not belong to an{' '}
              <code>Employees</code> record in the <code>Admin</code> department.
            </p>
          </div>
        </div>

        <div className="restriction-grid">
          <div className="restriction-box">
            <h3>Restricted Admin Operations (403 Forbidden)</h3>
            <ul>
              <li>Create, Update, or Delete Student Domains (<code>POST / PUT / DELETE /api/domains</code>)</li>
              <li>Inspect Enrolled Student Rosters &amp; CGPA details (<code>GET /api/domains/&#123;id&#125;/students</code>)</li>
            </ul>
          </div>
          <div className="restriction-box">
            <h3>What You Can Do</h3>
            <ul>
              <li>View the read-only summary of Academic Domains below</li>
              <li>Test live backend RBAC enforcement (verify <code>403 Forbidden</code> response)</li>
              <li>Sign out and log in with an Admin department Google account</li>
            </ul>
          </div>
        </div>

        <div className="access-denied-actions">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={handleTestForbiddenEndpoint}
            disabled={testingRbac}
          >
            {testingRbac
              ? 'Calling POST /api/domains...'
              : 'Verify 403 Forbidden (Attempt Admin Create)'}
          </button>
          <button type="button" className="btn btn-primary" onClick={onLogout}>
            Logout &amp; Switch Google Account
          </button>
        </div>

        {rbacTestError && (
          <div style={{ marginTop: '1rem' }}>
            <ErrorBanner error={rbacTestError} onDismiss={() => setRbacTestError(null)} />
          </div>
        )}
      </section>

      <section className="card">
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow">Read-Only View</div>
            <h2>Academic Domains Directory</h2>
            <p className="muted-text">
              Read-only capacity overview. Administrative actions are disabled for{' '}
              <code>NORMAL_USER</code>.
            </p>
          </div>
        </div>

        {loadingDomains ? (
          <div className="loading-state">
            <div className="spinner" />
            <span>Loading domains...</span>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Program</th>
                  <th>Batch</th>
                  <th>Enrolled / Capacity</th>
                  <th>Qualification</th>
                  <th>Access</th>
                </tr>
              </thead>
              <tbody>
                {domains.map((d) => (
                  <tr key={d.domainId}>
                    <td>#{d.domainId}</td>
                    <td className="fw-medium">{d.program}</td>
                    <td>
                      <span className="batch-pill">{d.batch}</span>
                    </td>
                    <td>
                      {d.enrolledCount} / {d.capacity}
                    </td>
                    <td>{d.qualification}</td>
                    <td>
                      <span className="readonly-pill">Read-Only</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
