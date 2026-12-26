import { Plus, Trash2 } from 'lucide-react';
import type { FieldErrors } from '../../lib/validation';
import { useResumeStore } from '../../state/resumeStore';

interface CertificatesStepProps {
  errors: FieldErrors;
  onClearError: (key: string) => void;
}

export function CertificatesStep({ errors, onClearError }: CertificatesStepProps) {
  const { resume, updateSection } = useResumeStore();
  const { certificates } = resume;

  const addEntry = () => {
    updateSection('certificates', [
      ...certificates,
      { name: '', issuer: '', date: '', score: '', link: '' },
    ]);
  };

  const updateEntry = (
    index: number,
    patch: Partial<(typeof certificates)[number]>,
  ) => {
    updateSection(
      'certificates',
      certificates.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
    Object.keys(patch).forEach((key) => {
      const errKey = `certificates.${index}.${key}`;
      if (errors[errKey]) onClearError(errKey);
    });
  };

  const removeEntry = (index: number) => {
    updateSection(
      'certificates',
      certificates.filter((_, i) => i !== index),
    );
  };

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Section 7 of 7</div>
        <h2 className="section-title">Certificates</h2>
        <p className="section-desc">
          Include relevant professional certifications, licenses, or verified courses.
        </p>
      </div>

      {certificates.length === 0 ? (
        <div className="empty-state">
          <p>No certificates added yet.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={addEntry}>
            <Plus size={14} aria-hidden="true" />
            Add certificate
          </button>
        </div>
      ) : (
        <div className="entry-list">
          {certificates.map((item, index) => {
            const nameErr = errors[`certificates.${index}.name`];
            const issuerErr = errors[`certificates.${index}.issuer`];
            const linkErr = errors[`certificates.${index}.link`];

            return (
              <div className="entry-card" key={index}>
                <div className="entry-card-header">
                  <h3 className="entry-card-title">
                    {item.name || `Certificate #${index + 1}`}
                  </h3>
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => removeEntry(index)}
                    aria-label={`Remove certificate ${index + 1}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Remove
                  </button>
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label className="field-label" htmlFor={`cert-name-${index}`}>
                      Certificate name <span className="required-star">*</span>
                    </label>
                    <input
                      id={`cert-name-${index}`}
                      type="text"
                      className={`input ${nameErr ? 'has-error' : ''}`}
                      value={item.name}
                      onChange={(e) => updateEntry(index, { name: e.target.value })}
                      placeholder="AWS Certified Solutions Architect"
                      aria-invalid={Boolean(nameErr)}
                    />
                    {nameErr && (
                      <span className="field-error" role="alert">
                        {nameErr}
                      </span>
                    )}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`cert-issuer-${index}`}>
                      Issuing organization <span className="required-star">*</span>
                    </label>
                    <input
                      id={`cert-issuer-${index}`}
                      type="text"
                      className={`input ${issuerErr ? 'has-error' : ''}`}
                      value={item.issuer}
                      onChange={(e) => updateEntry(index, { issuer: e.target.value })}
                      placeholder="Amazon Web Services"
                      aria-invalid={Boolean(issuerErr)}
                    />
                    {issuerErr && (
                      <span className="field-error" role="alert">
                        {issuerErr}
                      </span>
                    )}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`cert-date-${index}`}>
                      Date issued <span className="optional-tag">optional</span>
                    </label>
                    <input
                      id={`cert-date-${index}`}
                      type="month"
                      className="input"
                      value={item.date}
                      onChange={(e) => updateEntry(index, { date: e.target.value })}
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`cert-score-${index}`}>
                      Score or grade <span className="optional-tag">optional</span>
                    </label>
                    <input
                      id={`cert-score-${index}`}
                      type="text"
                      className="input"
                      value={item.score}
                      onChange={(e) => updateEntry(index, { score: e.target.value })}
                      placeholder="865 / 1000 or 98%"
                    />
                  </div>

                  <div className="field col-span-2">
                    <label className="field-label" htmlFor={`cert-link-${index}`}>
                      Credential link <span className="optional-tag">optional</span>
                    </label>
                    <input
                      id={`cert-link-${index}`}
                      type="url"
                      className={`input ${linkErr ? 'has-error' : ''}`}
                      value={item.link}
                      onChange={(e) => updateEntry(index, { link: e.target.value })}
                      placeholder="https://www.credly.com/badges/..."
                      aria-invalid={Boolean(linkErr)}
                    />
                    {linkErr && (
                      <span className="field-error" role="alert">
                        {linkErr}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {certificates.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addEntry}>
            <Plus size={14} aria-hidden="true" />
            Add another certificate
          </button>
        </div>
      )}
    </div>
  );
}
