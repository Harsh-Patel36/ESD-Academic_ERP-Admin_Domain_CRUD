import { useEffect, useMemo, useState } from 'react';
import ErrorBanner from './ErrorBanner.jsx';

export default function StudentListPanel({
  domains = [],
  domain,
  students,
  loading,
  error,
  onSelectDomain,
  onClose,
  panelRef,
}) {
  const [search, setSearch] = useState('');

  useEffect(() => {
    setSearch('');
  }, [domain?.domainId]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.rollNumber?.toLowerCase().includes(q) ||
        s.fullName?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q)
    );
  }, [students, search]);

  const handleDropdownChange = (e) => {
    const id = Number(e.target.value);
    if (!id) {
      onClose?.();
      return;
    }
    const chosen = domains.find((d) => d.domainId === id);
    if (chosen) {
      onSelectDomain?.(chosen);
    }
  };

  const domainSelector = (
    <select
      aria-label="Select domain to view students"
      className="domain-select"
      value={domain?.domainId ?? ''}
      onChange={handleDropdownChange}
    >
      <option value="">-- Select a Domain --</option>
      {domains.map((d) => (
        <option key={d.domainId} value={d.domainId}>
          {d.program} ({d.batch}) — {d.enrolledCount} / {d.capacity}
        </option>
      ))}
    </select>
  );

  if (!domain) {
    return (
      <section ref={panelRef} className="card empty-selection-card">
        <div className="panel-eyebrow">Enrolled Students Roster</div>
        <h3>View Students by Domain</h3>
        <p className="muted-text">
          Choose a domain from the dropdown below, or click any domain row /{' '}
          <strong>View Students</strong> button in the table above to inspect enrolled students.
        </p>
        {domains.length > 0 && (
          <div className="empty-selector-wrap">{domainSelector}</div>
        )}
      </section>
    );
  }

  const pct = domain.capacity > 0
    ? Math.min(100, Math.round((domain.enrolledCount / domain.capacity) * 100))
    : 0;

  return (
    <section ref={panelRef} className="card student-panel">
      <div className="panel-header">
        <div>
          <div className="panel-eyebrow">Enrolled Students Roster</div>
          <h2>
            {domain.program} <span className="batch-pill">Batch {domain.batch}</span>
          </h2>
          <p className="muted-text">
            Qualification: {domain.qualification} · Occupancy:{' '}
            <strong>
              {domain.enrolledCount} / {domain.capacity}
            </strong>{' '}
            ({pct}%)
          </p>
        </div>
        <div className="panel-actions">
          {domainSelector}
          <input
            type="search"
            className="search-input"
            placeholder="Filter by roll no, name, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {onClose && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
              Clear Selection
            </button>
          )}
        </div>
      </div>

      <ErrorBanner error={error} />

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <span>Loading students for {domain.program}...</span>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="empty-state">
          {students.length === 0
            ? `No students are currently enrolled in ${domain.program} (${domain.batch}). This domain can be safely deleted.`
            : 'No students match your search filter.'}
        </div>
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll Number</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>CGPA</th>
                <th>Total Credits</th>
                <th>Graduation Year</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s) => (
                <tr key={s.studentId}>
                  <td>
                    <code className="roll-code">{s.rollNumber}</code>
                  </td>
                  <td className="fw-medium">{s.fullName}</td>
                  <td>{s.email}</td>
                  <td>{s.cgpa != null ? Number(s.cgpa).toFixed(2) : '—'}</td>
                  <td>{s.totalCredits ?? '—'}</td>
                  <td>{s.graduationYear ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
