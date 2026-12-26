import { Plus, Trash2 } from 'lucide-react';
import type { FieldErrors } from '../../lib/validation';
import { useResumeStore } from '../../state/resumeStore';

interface EducationStepProps {
  errors: FieldErrors;
  onClearError: (key: string) => void;
}

export function EducationStep({ errors, onClearError }: EducationStepProps) {
  const { resume, updateSection } = useResumeStore();
  const { education } = resume;

  const addEntry = () => {
    updateSection('education', [
      ...education,
      { degree: '', institution: '', location: '', start: '', end: '', grade: '' },
    ]);
  };

  const updateEntry = (
    index: number,
    patch: Partial<(typeof education)[number]>,
  ) => {
    updateSection(
      'education',
      education.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
    Object.keys(patch).forEach((key) => {
      const errKey = `education.${index}.${key}`;
      if (errors[errKey]) onClearError(errKey);
    });
  };

  const removeEntry = (index: number) => {
    updateSection(
      'education',
      education.filter((_, i) => i !== index),
    );
  };

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Section 6 of 7</div>
        <h2 className="section-title">Education</h2>
        <p className="section-desc">
          Add degrees, diplomas, or relevant academic programs.
        </p>
      </div>

      {education.length === 0 ? (
        <div className="empty-state">
          <p>No education entries added yet.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={addEntry}>
            <Plus size={14} aria-hidden="true" />
            Add education
          </button>
        </div>
      ) : (
        <div className="entry-list">
          {education.map((item, index) => {
            const degreeErr = errors[`education.${index}.degree`];
            const institutionErr = errors[`education.${index}.institution`];
            const endErr = errors[`education.${index}.end`];

            return (
              <div className="entry-card" key={index}>
                <div className="entry-card-header">
                  <h3 className="entry-card-title">
                    {item.degree || `Education #${index + 1}`}
                  </h3>
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => removeEntry(index)}
                    aria-label={`Remove education entry ${index + 1}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Remove
                  </button>
                </div>

                <div className="form-grid">
                  <div className="field col-span-2">
                    <label className="field-label" htmlFor={`edu-degree-${index}`}>
                      Degree <span className="required-star">*</span>
                    </label>
                    <input
                      id={`edu-degree-${index}`}
                      type="text"
                      className={`input ${degreeErr ? 'has-error' : ''}`}
                      value={item.degree}
                      onChange={(e) => updateEntry(index, { degree: e.target.value })}
                      placeholder="B.S. in Computer Science"
                      aria-invalid={Boolean(degreeErr)}
                    />
                    {degreeErr && (
                      <span className="field-error" role="alert">
                        {degreeErr}
                      </span>
                    )}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`edu-inst-${index}`}>
                      Institution <span className="required-star">*</span>
                    </label>
                    <input
                      id={`edu-inst-${index}`}
                      type="text"
                      className={`input ${institutionErr ? 'has-error' : ''}`}
                      value={item.institution}
                      onChange={(e) => updateEntry(index, { institution: e.target.value })}
                      placeholder="University of Texas at Austin"
                      aria-invalid={Boolean(institutionErr)}
                    />
                    {institutionErr && (
                      <span className="field-error" role="alert">
                        {institutionErr}
                      </span>
                    )}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`edu-loc-${index}`}>
                      Location <span className="optional-tag">optional</span>
                    </label>
                    <input
                      id={`edu-loc-${index}`}
                      type="text"
                      className="input"
                      value={item.location}
                      onChange={(e) => updateEntry(index, { location: e.target.value })}
                      placeholder="Austin, TX"
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`edu-start-${index}`}>
                      Start date <span className="optional-tag">optional</span>
                    </label>
                    <input
                      id={`edu-start-${index}`}
                      type="month"
                      className="input"
                      value={item.start}
                      onChange={(e) => updateEntry(index, { start: e.target.value })}
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`edu-end-${index}`}>
                      End date <span className="optional-tag">optional</span>
                    </label>
                    <input
                      id={`edu-end-${index}`}
                      type="month"
                      className={`input ${endErr ? 'has-error' : ''}`}
                      value={item.end}
                      onChange={(e) => updateEntry(index, { end: e.target.value })}
                      aria-invalid={Boolean(endErr)}
                    />
                    {endErr && (
                      <span className="field-error" role="alert">
                        {endErr}
                      </span>
                    )}
                  </div>

                  <div className="field col-span-2">
                    <label className="field-label" htmlFor={`edu-grade-${index}`}>
                      Grade / CGPA <span className="optional-tag">optional</span>
                    </label>
                    <input
                      id={`edu-grade-${index}`}
                      type="text"
                      className="input"
                      value={item.grade}
                      onChange={(e) => updateEntry(index, { grade: e.target.value })}
                      placeholder="3.85 / 4.00 or 8.9 / 10"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {education.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addEntry}>
            <Plus size={14} aria-hidden="true" />
            Add another education
          </button>
        </div>
      )}
    </div>
  );
}
