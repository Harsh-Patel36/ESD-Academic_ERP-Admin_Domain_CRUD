import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import AccessDeniedPanel from '../components/AccessDeniedPanel.jsx';
import DomainFormModal from '../components/DomainFormModal.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import StudentListPanel from '../components/StudentListPanel.jsx';

export default function DashboardPage({ user, onLogout }) {
  const isAdmin = user?.role === 'ADMIN';

  const [domains, setDomains] = useState([]);
  const [loadingDomains, setLoadingDomains] = useState(true);
  const [pageError, setPageError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Selected domain & students
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentsError, setStudentsError] = useState(null);

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingDomain, setEditingDomain] = useState(null);
  const [submittingForm, setSubmittingForm] = useState(false);
  const [formError, setFormError] = useState(null);

  // Deleting row indicator
  const [deletingId, setDeletingId] = useState(null);
  const studentPanelRef = useRef(null);

  const fetchDomains = useCallback(async () => {
    setLoadingDomains(true);
    setPageError(null);
    try {
      const data = await api.getDomains();
      setDomains(data || []);
      return data || [];
    } catch (err) {
      setPageError(err);
      return [];
    } finally {
      setLoadingDomains(false);
    }
  }, []);

  useEffect(() => {
    fetchDomains();
  }, [fetchDomains]);

  const handleSelectDomain = async (domain, shouldScroll = false) => {
    setSelectedDomain(domain);
    setStudentsError(null);
    setLoadingStudents(true);
    if (shouldScroll) {
      requestAnimationFrame(() => {
        studentPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
    try {
      const list = await api.getStudentsByDomain(domain.domainId);
      setStudents(list || []);
    } catch (err) {
      setStudents([]);
      setStudentsError(err);
    } finally {
      setLoadingStudents(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setEditingDomain(null);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (domain, e) => {
    e.stopPropagation();
    setModalMode('edit');
    setEditingDomain(domain);
    setFormError(null);
    setModalOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setSubmittingForm(true);
    setFormError(null);
    setSuccessMsg('');
    try {
      let saved;
      if (modalMode === 'edit' && editingDomain) {
        saved = await api.updateDomain(editingDomain.domainId, payload);
        setSuccessMsg(`Updated domain "${saved.program} (${saved.batch})".`);
      } else {
        saved = await api.createDomain(payload);
        setSuccessMsg(`Created new domain "${saved.program} (${saved.batch})".`);
      }
      setModalOpen(false);
      const updatedList = await fetchDomains();
      if (selectedDomain && saved && selectedDomain.domainId === saved.domainId) {
        const refreshed = updatedList.find((d) => d.domainId === saved.domainId) || saved;
        setSelectedDomain(refreshed);
      }
    } catch (err) {
      setFormError(err);
    } finally {
      setSubmittingForm(false);
    }
  };

  const handleDeleteDomain = async (domain, e) => {
    e.stopPropagation();
    setPageError(null);
    setSuccessMsg('');

    const confirmed = window.confirm(
      `Delete domain "${domain.program} (${domain.batch})"?\n\nNote: Deletion is blocked by the server (409 Conflict) if students are enrolled.`
    );
    if (!confirmed) return;

    setDeletingId(domain.domainId);
    try {
      await api.deleteDomain(domain.domainId);
      setSuccessMsg(`Deleted domain "${domain.program} (${domain.batch})".`);
      if (selectedDomain?.domainId === domain.domainId) {
        setSelectedDomain(null);
        setStudents([]);
      }
      await fetchDomains();
    } catch (err) {
      setPageError(err);
    } finally {
      setDeletingId(null);
    }
  };

  if (!isAdmin) {
    return (
      <main className="container">
        <ErrorBanner error={pageError} onDismiss={() => setPageError(null)} />
        <AccessDeniedPanel
          user={user}
          domains={domains}
          loadingDomains={loadingDomains}
          onLogout={onLogout}
        />
      </main>
    );
  }

  const totalCapacity = domains.reduce((acc, d) => acc + (d.capacity || 0), 0);
  const totalEnrolled = domains.reduce((acc, d) => acc + (d.enrolledCount || 0), 0);

  return (
    <main className="container page-stack">
      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Domains</span>
          <strong className="stat-value">{domains.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Enrolled Students</span>
          <strong className="stat-value">{totalEnrolled}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Intake Capacity</span>
          <strong className="stat-value">{totalCapacity}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Available Seats</span>
          <strong className="stat-value">{Math.max(0, totalCapacity - totalEnrolled)}</strong>
        </div>
      </section>

      {successMsg && (
        <div className="alert alert-success alert-dismissible" role="status">
          <span>{successMsg}</span>
          <button
            type="button"
            className="icon-close-btn"
            onClick={() => setSuccessMsg('')}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      <ErrorBanner error={pageError} onDismiss={() => setPageError(null)} />

      <section className="card">
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow">Admin Management Console</div>
            <h2>Student Domains</h2>
            <p className="muted-text">
              Create, update, or delete academic domains. Click any row to view enrolled students.
            </p>
          </div>
          <div className="panel-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={fetchDomains}
              disabled={loadingDomains}
            >
              Refresh
            </button>
            <button type="button" className="btn btn-primary" onClick={openCreateModal}>
              + Create Domain
            </button>
          </div>
        </div>

        {loadingDomains ? (
          <div className="loading-state">
            <div className="spinner" />
            <span>Loading domains...</span>
          </div>
        ) : domains.length === 0 ? (
          <div className="empty-state">
            No domains found. Click <strong>+ Create Domain</strong> to add the first one.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table interactive-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Program</th>
                  <th>Batch</th>
                  <th>Enrolled / Capacity</th>
                  <th>Qualification Required</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {domains.map((domain) => {
                  const isSelected = selectedDomain?.domainId === domain.domainId;
                  const ratio =
                    domain.capacity > 0
                      ? Math.min(100, Math.round((domain.enrolledCount / domain.capacity) * 100))
                      : 0;
                  return (
                    <tr
                      key={domain.domainId}
                      className={isSelected ? 'selected-row' : ''}
                      onClick={() => handleSelectDomain(domain)}
                    >
                      <td>#{domain.domainId}</td>
                      <td className="fw-medium">{domain.program}</td>
                      <td>
                        <span className="batch-pill">{domain.batch}</span>
                      </td>
                      <td>
                        <div className="capacity-cell">
                          <span className="capacity-text">
                            <strong>{domain.enrolledCount}</strong> / {domain.capacity}
                          </span>
                          <div className="progress-track">
                            <div className="progress-fill" style={{ width: `${ratio}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="qual-cell">{domain.qualification}</td>
                      <td className="actions-col">
                        <div className="row-actions">
                          <button
                            type="button"
                            className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-ghost'}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectDomain(domain, true);
                            }}
                          >
                            {isSelected ? 'Viewing Students' : 'View Students'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={(e) => openEditModal(domain, e)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={(e) => handleDeleteDomain(domain, e)}
                            disabled={deletingId === domain.domainId}
                          >
                            {deletingId === domain.domainId ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <StudentListPanel
        panelRef={studentPanelRef}
        domains={domains}
        domain={selectedDomain}
        students={students}
        loading={loadingStudents}
        error={studentsError}
        onSelectDomain={(domain) => handleSelectDomain(domain, false)}
        onClose={() => {
          setSelectedDomain(null);
          setStudents([]);
          setStudentsError(null);
        }}
      />

      <DomainFormModal
        isOpen={modalOpen}
        mode={modalMode}
        initialDomain={editingDomain}
        onClose={() => setModalOpen(false)}
        onSubmit={handleFormSubmit}
        submitting={submittingForm}
        serverError={formError}
      />
    </main>
  );
}
