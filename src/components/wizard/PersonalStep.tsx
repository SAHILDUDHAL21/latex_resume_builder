import type { FieldErrors } from '../../lib/validation';
import { useResumeStore } from '../../state/resumeStore';

interface PersonalStepProps {
  errors: FieldErrors;
  onClearError: (key: string) => void;
}

export function PersonalStep({ errors, onClearError }: PersonalStepProps) {
  const { resume, updateSection } = useResumeStore();
  const { personal } = resume;

  const updateField = (key: keyof typeof personal, value: string) => {
    updateSection('personal', { ...personal, [key]: value });
    if (errors[key]) onClearError(key);
  };

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Section 1 of 7</div>
        <h2 className="section-title">Personal Details</h2>
        <p className="section-desc">
          These appear in plain text at the top of your resume. Optional fields with no value
          are omitted cleanly along with their separators.
        </p>
      </div>

      <div className="form-grid">
        <div className="field col-span-2">
          <label className="field-label" htmlFor="personal-name">
            Full name <span className="required-star">*</span>
          </label>
          <input
            id="personal-name"
            type="text"
            className={`input ${errors.name ? 'has-error' : ''}`}
            value={personal.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="e.g., Jane Doe"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'personal-name-err' : undefined}
          />
          {errors.name && (
            <span className="field-error" id="personal-name-err" role="alert">
              {errors.name}
            </span>
          )}
        </div>

        <div className="field col-span-2">
          <label className="field-label" htmlFor="personal-address">
            Address <span className="optional-tag">optional</span>
          </label>
          <input
            id="personal-address"
            type="text"
            className="input"
            value={personal.address}
            onChange={(e) => updateField('address', e.target.value)}
            placeholder="Austin, Texas, USA"
            autoComplete="street-address"
          />
          <span className="field-hint">City, state, and country is recommended.</span>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="personal-email">
            Email <span className="required-star">*</span>
          </label>
          <input
            id="personal-email"
            type="email"
            className={`input ${errors.email ? 'has-error' : ''}`}
            value={personal.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="jane.doe@example.com"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'personal-email-err' : undefined}
          />
          {errors.email && (
            <span className="field-error" id="personal-email-err" role="alert">
              {errors.email}
            </span>
          )}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="personal-phone">
            Phone <span className="required-star">*</span>
          </label>
          <input
            id="personal-phone"
            type="tel"
            className={`input ${errors.phone ? 'has-error' : ''}`}
            value={personal.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder="+1 555-123-4567"
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'personal-phone-err' : undefined}
          />
          {errors.phone && (
            <span className="field-error" id="personal-phone-err" role="alert">
              {errors.phone}
            </span>
          )}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="personal-linkedin">
            LinkedIn URL <span className="optional-tag">optional</span>
          </label>
          <input
            id="personal-linkedin"
            type="url"
            className={`input ${errors.linkedin ? 'has-error' : ''}`}
            value={personal.linkedin}
            onChange={(e) => updateField('linkedin', e.target.value)}
            placeholder="https://linkedin.com/in/janedoe"
            aria-invalid={Boolean(errors.linkedin)}
            aria-describedby={errors.linkedin ? 'personal-linkedin-err' : undefined}
          />
          {errors.linkedin && (
            <span className="field-error" id="personal-linkedin-err" role="alert">
              {errors.linkedin}
            </span>
          )}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="personal-github">
            GitHub URL <span className="optional-tag">optional</span>
          </label>
          <input
            id="personal-github"
            type="url"
            className={`input ${errors.github ? 'has-error' : ''}`}
            value={personal.github}
            onChange={(e) => updateField('github', e.target.value)}
            placeholder="https://github.com/janedoe"
            aria-invalid={Boolean(errors.github)}
            aria-describedby={errors.github ? 'personal-github-err' : undefined}
          />
          {errors.github && (
            <span className="field-error" id="personal-github-err" role="alert">
              {errors.github}
            </span>
          )}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="personal-portfolio">
            Portfolio URL <span className="optional-tag">optional</span>
          </label>
          <input
            id="personal-portfolio"
            type="url"
            className={`input ${errors.portfolio ? 'has-error' : ''}`}
            value={personal.portfolio}
            onChange={(e) => updateField('portfolio', e.target.value)}
            placeholder="https://janedoe.dev"
            aria-invalid={Boolean(errors.portfolio)}
            aria-describedby={errors.portfolio ? 'personal-portfolio-err' : undefined}
          />
          {errors.portfolio && (
            <span className="field-error" id="personal-portfolio-err" role="alert">
              {errors.portfolio}
            </span>
          )}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="personal-leetcode">
            LeetCode URL <span className="optional-tag">optional</span>
          </label>
          <input
            id="personal-leetcode"
            type="url"
            className={`input ${errors.leetcode ? 'has-error' : ''}`}
            value={personal.leetcode}
            onChange={(e) => updateField('leetcode', e.target.value)}
            placeholder="https://leetcode.com/u/janedoe"
            aria-invalid={Boolean(errors.leetcode)}
            aria-describedby={errors.leetcode ? 'personal-leetcode-err' : undefined}
          />
          {errors.leetcode && (
            <span className="field-error" id="personal-leetcode-err" role="alert">
              {errors.leetcode}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
