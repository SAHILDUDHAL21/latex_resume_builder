import { Plus, Trash2 } from 'lucide-react';
import type { FieldErrors } from '../../lib/validation';
import { useResumeStore } from '../../state/resumeStore';
import { BulletEditor } from '../shared/BulletEditor';
import { TagInput } from '../shared/TagInput';

interface ProjectsStepProps {
  errors: FieldErrors;
  onClearError: (key: string) => void;
}

export function ProjectsStep({ errors, onClearError }: ProjectsStepProps) {
  const { resume, updateSection } = useResumeStore();
  const { projects } = resume;

  const addEntry = () => {
    updateSection('projects', [
      ...projects,
      { name: '', link: '', tech: [], start: '', end: '', bullets: [''] },
    ]);
  };

  const updateEntry = (
    index: number,
    patch: Partial<(typeof projects)[number]>,
  ) => {
    updateSection(
      'projects',
      projects.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
    Object.keys(patch).forEach((key) => {
      const errKey = `projects.${index}.${key}`;
      if (errors[errKey]) onClearError(errKey);
    });
  };

  const removeEntry = (index: number) => {
    updateSection(
      'projects',
      projects.filter((_, i) => i !== index),
    );
  };

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Section 5 of 7</div>
        <h2 className="section-title">Projects</h2>
        <p className="section-desc">
          Showcase personal, academic, or open-source projects with the tech stack and impact
          bullets.
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <p>No projects added yet.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={addEntry}>
            <Plus size={14} aria-hidden="true" />
            Add project
          </button>
        </div>
      ) : (
        <div className="entry-list">
          {projects.map((item, index) => {
            const nameErr = errors[`projects.${index}.name`];
            const linkErr = errors[`projects.${index}.link`];
            const endErr = errors[`projects.${index}.end`];

            return (
              <div className="entry-card" key={index}>
                <div className="entry-card-header">
                  <h3 className="entry-card-title">
                    {item.name || `Project #${index + 1}`}
                  </h3>
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => removeEntry(index)}
                    aria-label={`Remove project ${index + 1}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Remove
                  </button>
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label className="field-label" htmlFor={`proj-name-${index}`}>
                      Project name <span className="required-star">*</span>
                    </label>
                    <input
                      id={`proj-name-${index}`}
                      type="text"
                      className={`input ${nameErr ? 'has-error' : ''}`}
                      value={item.name}
                      onChange={(e) => updateEntry(index, { name: e.target.value })}
                      placeholder="e.g., Real-Time Analytics Dashboard"
                      aria-invalid={Boolean(nameErr)}
                    />
                    {nameErr && (
                      <span className="field-error" role="alert">
                        {nameErr}
                      </span>
                    )}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`proj-link-${index}`}>
                      Project link <span className="optional-tag">optional</span>
                    </label>
                    <input
                      id={`proj-link-${index}`}
                      type="url"
                      className={`input ${linkErr ? 'has-error' : ''}`}
                      value={item.link}
                      onChange={(e) => updateEntry(index, { link: e.target.value })}
                      placeholder="https://github.com/username/project"
                      aria-invalid={Boolean(linkErr)}
                    />
                    {linkErr && (
                      <span className="field-error" role="alert">
                        {linkErr}
                      </span>
                    )}
                  </div>

                  <div className="field col-span-2">
                    <label className="field-label" htmlFor={`proj-tech-${index}`}>
                      Tech stack <span className="optional-tag">optional</span>
                    </label>
                    <TagInput
                      id={`proj-tech-${index}`}
                      tags={item.tech}
                      onChange={(tech) => updateEntry(index, { tech })}
                      placeholder="Type technology and press Enter or comma (e.g., React, PostgreSQL)"
                      ariaLabel={`Tech stack for project ${index + 1}`}
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`proj-start-${index}`}>
                      Start date <span className="optional-tag">optional</span>
                    </label>
                    <input
                      id={`proj-start-${index}`}
                      type="month"
                      className="input"
                      value={item.start}
                      onChange={(e) => updateEntry(index, { start: e.target.value })}
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor={`proj-end-${index}`}>
                      End date <span className="optional-tag">optional</span>
                    </label>
                    <input
                      id={`proj-end-${index}`}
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
                    <label className="field-label">Description bullets</label>
                    <BulletEditor
                      bullets={item.bullets}
                      onChange={(bullets) => updateEntry(index, { bullets })}
                      placeholder="Built a real-time dashboard processing 10K events/sec using WebSockets."
                      addLabel="Add bullet point"
                      ariaPrefix={`Project ${index + 1} bullet`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {projects.length > 0 && (
        <div style={{ marginTop: '1rem' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addEntry}>
            <Plus size={14} aria-hidden="true" />
            Add another project
          </button>
        </div>
      )}
    </div>
  );
}
