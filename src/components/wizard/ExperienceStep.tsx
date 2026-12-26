import { Lightbulb, Plus, Trash2 } from 'lucide-react';
import type { FieldErrors } from '../../lib/validation';
import { useResumeStore } from '../../state/resumeStore';
import { BulletEditor } from '../shared/BulletEditor';

interface ExperienceStepProps {
  errors: FieldErrors;
  onClearError: (key: string) => void;
}

export function ExperienceStep({ errors, onClearError }: ExperienceStepProps) {
  const { resume, updateSection } = useResumeStore();
  const { experience } = resume;

  const addEntry = () => {
    updateSection('experience', [
      ...experience,
      {
        title: '',
        company: '',
        location: '',
        start: '',
        end: '',
        current: false,
        bullets: [''],
      },
    ]);
  };

  const updateEntry = (
    index: number,
    patch: Partial<(typeof experience)[number]>,
  ) => {
    updateSection(
      'experience',
      experience.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
    Object.keys(patch).forEach((key) => {
      const errKey = `experience.${index}.${key}`;
      if (errors[errKey]) onClearError(errKey);
    });
  };

  const removeEntry = (index: number) => {
    updateSection(
      'experience',
      experience.filter((_, i) => i !== index),
    );
  };

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Section 4 of 7</div>
        <h2 className="section-title">Work Experience</h2>
        <p className="section-desc">
          Add roles in reverse chronological order. You can leave this section empty if you
          have no work experience yet.
        </p>
      </div>

      <div className="tip-box">
        <Lightbulb size={16} aria-hidden="true" />
        <span>
          Start each bullet with a strong action verb (e.g., <em>Built</em>, <em>Led</em>,{' '}
          <em>Reduced</em>, <em>Automated</em>) and include numbers where possible (%, $,
          latency, or team size).
        </span>
      </div>

      {experience.length === 0 ? (
        <div className="empty-state">
          <p>No work experience added yet.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={addEntry}>
            <Plus size={14} aria-hidden="true" />
            Add work experience
          </button>
        </div>
      ) : (
        <div className="entry-list">
          {experience.map((item, index) => {
            const titleErr = errors[`experience.${index}.title`];
            const companyErr = errors[`experience.${index}.company`];
            const startErr = errors[`experience.${index}.start`];
            const endErr = errors[`experience.${index}.end`];

            return (
              <div className="entry-card" key={index}>
                <div className="entry-card-header">
                  <h3 className="entry-card-title">
                    {item.title || item.company
                      ? `${item.title || 'Untitled Role'}${item.company ? ` — ${item.company}` : ''}`
                      : `Position #${index + 1}`}
                  </h3>
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => removeEntry(index)}
                    aria-label={`Remove experience entry ${index + 1}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Remove
                  </button>
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label className="field-label" htmlFor={`exp-title-${index}`}>
                      Job title <span className="required-star">*</span>
                    </label>
                    <input
                      id={`exp-title-${index}`}
                      type="text"
                      className={`input ${titleErr ? 'has-error' : ''}`}
                      value={item.title}
                      onChange={(e) => updateEntry(index, { title: e.target.value })}
                      placeholder="Software Engineer"
                      aria-invalid={Boolean(titleErr)}
                    />
                    {titleErr && (
                      <span className="field-error" role="alert">
                        {titleErr}
                      </span>
                    )}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`exp-company-${index}`}>
                      Company <span className="required-star">*</span>
                    </label>
                    <input
                      id={`exp-company-${index}`}
                      type="text"
                      className={`input ${companyErr ? 'has-error' : ''}`}
                      value={item.company}
                      onChange={(e) => updateEntry(index, { company: e.target.value })}
                      placeholder="e.g., Acme Corp"
                      aria-invalid={Boolean(companyErr)}
                    />
                    {companyErr && (
                      <span className="field-error" role="alert">
                        {companyErr}
                      </span>
                    )}
                  </div>

                  <div className="field col-span-2">
                    <label className="field-label" htmlFor={`exp-location-${index}`}>
                      Location <span className="optional-tag">optional</span>
                    </label>
                    <input
                      id={`exp-location-${index}`}
                      type="text"
                      className="input"
                      value={item.location}
                      onChange={(e) => updateEntry(index, { location: e.target.value })}
                      placeholder="San Francisco, CA (or Remote)"
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`exp-start-${index}`}>
                      Start date <span className="required-star">*</span>
                    </label>
                    <input
                      id={`exp-start-${index}`}
                      type="month"
                      className={`input ${startErr ? 'has-error' : ''}`}
                      value={item.start}
                      onChange={(e) => updateEntry(index, { start: e.target.value })}
                      aria-invalid={Boolean(startErr)}
                    />
                    {startErr && (
                      <span className="field-error" role="alert">
                        {startErr}
                      </span>
                    )}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`exp-end-${index}`}>
                      End date
                    </label>
                    <input
                      id={`exp-end-${index}`}
                      type="month"
                      className={`input ${endErr ? 'has-error' : ''}`}
                      value={item.current ? '' : item.end}
                      disabled={item.current}
                      onChange={(e) => updateEntry(index, { end: e.target.value })}
                      aria-invalid={Boolean(endErr)}
                    />
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={item.current}
                        onChange={(e) =>
                          updateEntry(index, {
                            current: e.target.checked,
                            end: e.target.checked ? '' : item.end,
                          })
                        }
                      />
                      Currently working here
                    </label>
                    {endErr && (
                      <span className="field-error" role="alert">
                        {endErr}
                      </span>
                    )}
                  </div>

                  <div className="field col-span-2">
                    <label className="field-label">
                      Responsibilities / achievements{' '}
                      <span className="optional-tag">1+ bullet recommended</span>
                    </label>
                    <BulletEditor
                      bullets={item.bullets}
                      onChange={(bullets) => updateEntry(index, { bullets })}
                      addLabel="Add bullet point"
                      ariaPrefix={`Experience ${index + 1} bullet`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {experience.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addEntry}>
            <Plus size={14} aria-hidden="true" />
            Add another position
          </button>
        </div>
      )}
    </div>
  );
}
