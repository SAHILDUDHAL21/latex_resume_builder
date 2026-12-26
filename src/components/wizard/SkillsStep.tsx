import { Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../state/resumeStore';
import { TagInput } from '../shared/TagInput';

const PRESET_CATEGORIES = [
  'Programming Languages',
  'Frameworks',
  'Databases',
  'Tools',
  'Concepts',
];

export function SkillsStep() {
  const { resume, updateSection } = useResumeStore();
  const { skills } = resume;

  const addCategory = (category = '') => {
    updateSection('skills', [...skills, { category, items: [] }]);
  };

  const updateGroup = (index: number, patch: Partial<(typeof skills)[number]>) => {
    updateSection(
      'skills',
      skills.map((group, i) => (i === index ? { ...group, ...patch } : group)),
    );
  };

  const removeGroup = (index: number) => {
    updateSection(
      'skills',
      skills.filter((_, i) => i !== index),
    );
  };

  const existingCategories = new Set(skills.map((g) => g.category.trim().toLowerCase()));
  const availablePresets = PRESET_CATEGORIES.filter(
    (name) => !existingCategories.has(name.toLowerCase()),
  );

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Section 3 of 7</div>
        <h2 className="section-title">Skills</h2>
        <p className="section-desc">
          Group skills into categories so each category prints as its own scannable row. Type
          a skill and press <kbd>Enter</kbd> or <kbd>,</kbd> to add it.
        </p>
      </div>

      {skills.length === 0 ? (
        <div className="empty-state">
          <p>No skill categories added yet. Start with a preset or add your own row.</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => addCategory('Programming Languages')}
          >
            <Plus size={14} aria-hidden="true" />
            Add skill category
          </button>
        </div>
      ) : (
        <div className="entry-list">
          {skills.map((group, index) => (
            <div className="entry-card" key={index}>
              <div className="entry-card-header">
                <h3 className="entry-card-title">Category #{index + 1}</h3>
                <button
                  type="button"
                  className="btn btn-danger-ghost btn-sm"
                  onClick={() => removeGroup(index)}
                  aria-label={`Remove skill category ${index + 1}`}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  Remove
                </button>
              </div>

              <div className="form-grid">
                <div className="field col-span-2">
                  <label className="field-label" htmlFor={`skill-cat-${index}`}>
                    Category name <span className="optional-tag">optional</span>
                  </label>
                  <input
                    id={`skill-cat-${index}`}
                    type="text"
                    className="input"
                    value={group.category}
                    onChange={(e) => updateGroup(index, { category: e.target.value })}
                    placeholder="e.g., Programming Languages, Frameworks, Tools"
                  />
                </div>

                <div className="field col-span-2">
                  <label className="field-label" htmlFor={`skill-items-${index}`}>
                    Skills
                  </label>
                  <TagInput
                    id={`skill-items-${index}`}
                    tags={group.items}
                    onChange={(items) => updateGroup(index, { items })}
                    placeholder="Type a skill and press Enter or comma (e.g., React, Python)"
                    ariaLabel={`Skills for ${group.category || `category ${index + 1}`}`}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => addCategory()}>
          <Plus size={14} aria-hidden="true" />
          Add another category
        </button>
      </div>

      {availablePresets.length > 0 && (
        <div className="preset-row">
          <span className="preset-label">Quick add:</span>
          {availablePresets.map((preset) => (
            <button
              key={preset}
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ border: '1px solid var(--border)' }}
              onClick={() => addCategory(preset)}
            >
              + {preset}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
