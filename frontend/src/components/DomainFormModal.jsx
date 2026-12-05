import { useEffect, useState } from 'react';
import ErrorBanner from './ErrorBanner.jsx';

export default function DomainFormModal({
  isOpen,
  mode,
  initialDomain,
  onClose,
  onSubmit,
  submitting,
  serverError,
}) {
  const [program, setProgram] = useState('');
  const [batch, setBatch] = useState('');
  const [capacity, setCapacity] = useState('');
  const [qualification, setQualification] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && initialDomain) {
        setProgram(initialDomain.program || '');
        setBatch(initialDomain.batch || '');
        setCapacity(String(initialDomain.capacity ?? ''));
        setQualification(initialDomain.qualification || '');
      } else {
        setProgram('');
        setBatch('2026');
        setCapacity('60');
        setQualification('');
      }
    }
  }, [isOpen, mode, initialDomain]);

  if (!isOpen) return null;

  const fieldErrors = serverError?.fieldErrors || {};

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      program,
      batch,
      capacity: capacity === '' ? null : Number(capacity),
      qualification,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2>{mode === 'edit' ? 'Update Domain' : 'Create New Domain'}</h2>
            <p className="muted-text">
              {mode === 'edit'
                ? `Editing Domain ID #${initialDomain?.domainId} (${initialDomain?.enrolledCount || 0} currently enrolled)`
                : 'Define a new academic program and batch intake capacity.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <ErrorBanner error={serverError} />

        <form onSubmit={handleSubmit} className="domain-form" noValidate>
          <div className="form-group">
            <label htmlFor="domain-program">
              Program Name <span className="required">*</span>
            </label>
            <input
              id="domain-program"
              type="text"
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              placeholder="e.g., MTech CSE, iMTech ECE, MTech AI & DS"
              className={fieldErrors.program ? 'input-error' : ''}
              disabled={submitting}
            />
            {fieldErrors.program && <span className="field-msg">{fieldErrors.program}</span>}
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="domain-batch">
                Batch <span className="required">*</span>
              </label>
              <input
                id="domain-batch"
                type="text"
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                placeholder="e.g., 2026"
                className={fieldErrors.batch ? 'input-error' : ''}
                disabled={submitting}
              />
              {fieldErrors.batch && <span className="field-msg">{fieldErrors.batch}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="domain-capacity">
                Capacity <span className="required">*</span>
              </label>
              <input
                id="domain-capacity"
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="e.g., 60"
                className={fieldErrors.capacity ? 'input-error' : ''}
                disabled={submitting}
              />
              {fieldErrors.capacity && <span className="field-msg">{fieldErrors.capacity}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="domain-qualification">
              Qualification Required <span className="required">*</span>
            </label>
            <input
              id="domain-qualification"
              type="text"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              placeholder="e.g., B.Tech / B.E. in CS/IT with valid GATE score"
              className={fieldErrors.qualification ? 'input-error' : ''}
              disabled={submitting}
            />
            {fieldErrors.qualification && (
              <span className="field-msg">{fieldErrors.qualification}</span>
            )}
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? mode === 'edit'
                  ? 'Saving Changes...'
                  : 'Creating Domain...'
                : mode === 'edit'
                ? 'Save Changes'
                : 'Create Domain'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
