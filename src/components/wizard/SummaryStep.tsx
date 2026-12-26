import { Lightbulb } from 'lucide-react';
import { countWords } from '../../lib/validation';
import { useResumeStore } from '../../state/resumeStore';

export function SummaryStep() {
  const { resume, updateSection } = useResumeStore();
  const words = countWords(resume.summary);

  const badgeClass =
    words === 0 ? '' : words >= 40 && words <= 80 ? 'good' : 'warn';

  const statusText =
    words === 0
      ? 'Optional — recommended 40–80 words'
      : words < 40
        ? 'A bit short (aim for 40–80 words)'
        : words <= 80
          ? 'Great length (40–80 words)'
          : 'A bit long (consider trimming to 40–80 words)';

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Section 2 of 7</div>
        <h2 className="section-title">Professional Summary</h2>
        <p className="section-desc">
          Write 2–4 concise sentences highlighting your role, strongest skills, and measurable
          achievements. Leave blank to skip this section.
        </p>
      </div>

      <div className="tip-box">
        <Lightbulb size={16} aria-hidden="true" />
        <span>
          Tailor the summary to your target role and include 2–3 keywords from the job
          description along with a concrete metric or scope (years, scale, or impact).
        </span>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="summary-input">
          Summary <span className="optional-tag">optional</span>
        </label>
        <textarea
          id="summary-input"
          className="textarea"
          rows={6}
          value={resume.summary}
          onChange={(e) => updateSection('summary', e.target.value)}
          placeholder="e.g., Software engineer with 3+ years of experience building scalable React and Node.js applications..."
        />
        <div className="word-counter">
          <span className="field-hint">{statusText}</span>
          <span className={`word-pill ${badgeClass}`}>
            {words} {words === 1 ? 'word' : 'words'}
          </span>
        </div>
      </div>
    </div>
  );
}
