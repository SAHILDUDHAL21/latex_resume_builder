import { AlertCircle, CheckCircle2, Pencil } from 'lucide-react';
import { formatDate } from '../../lib/latex';
import {
  countWords,
  validateCertificates,
  validateEducation,
  validateExperience,
  validatePersonal,
  validateProjects,
} from '../../lib/validation';
import { useResumeStore } from '../../state/resumeStore';

interface ReviewStepProps {
  onJumpToStep: (stepIndex: number) => void;
}

export function ReviewStep({ onJumpToStep }: ReviewStepProps) {
  const { resume } = useResumeStore();

  const personalErrors = Object.keys(validatePersonal(resume.personal)).length;
  const experienceErrors = Object.keys(validateExperience(resume.experience)).length;
  const projectErrors = Object.keys(validateProjects(resume.projects)).length;
  const educationErrors = Object.keys(validateEducation(resume.education)).length;
  const certErrors = Object.keys(validateCertificates(resume.certificates)).length;

  const summaryWords = countWords(resume.summary);

  const badge = (errorCount: number, hasContent = true) => {
    if (errorCount > 0) {
      return (
        <span className="review-badge error">
          <AlertCircle size={11} aria-hidden="true" />
          {errorCount} {errorCount === 1 ? 'issue' : 'issues'}
        </span>
      );
    }
    if (hasContent) {
      return (
        <span className="review-badge ok">
          <CheckCircle2 size={11} aria-hidden="true" />
          Ready
        </span>
      );
    }
    return null;
  };

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Final Review</div>
        <h2 className="section-title">Review your resume details</h2>
        <p className="section-desc">
          Confirm every section below or click Edit to make changes before generating your
          LaTeX resume and live PDF preview.
        </p>
      </div>

      <div className="review-grid">
        <div className="review-section">
          <div className="review-section-head">
            <h3>
              Personal Details
              {badge(personalErrors)}
            </h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onJumpToStep(0)}
            >
              <Pencil size={13} aria-hidden="true" />
              Edit
            </button>
          </div>
          <div className="review-body">
            {resume.personal.name ? (
              <>
                <strong>{resume.personal.name}</strong>
                {resume.personal.address ? ` — ${resume.personal.address}` : ''}
                <div>
                  {[resume.personal.email, resume.personal.phone]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
                {[
                  resume.personal.linkedin && 'LinkedIn',
                  resume.personal.github && 'GitHub',
                  resume.personal.portfolio && 'Portfolio',
                  resume.personal.leetcode && 'LeetCode',
                ]
                  .filter(Boolean)
                  .join(', ') && (
                  <div style={{ fontSize: '0.8rem', marginTop: '0.15rem' }}>
                    Links:{' '}
                    {[
                      resume.personal.linkedin && 'LinkedIn',
                      resume.personal.github && 'GitHub',
                      resume.personal.portfolio && 'Portfolio',
                      resume.personal.leetcode && 'LeetCode',
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </div>
                )}
              </>
            ) : (
              <span className="review-empty">Required fields not filled in yet.</span>
            )}
          </div>
        </div>

        <div className="review-section">
          <div className="review-section-head">
            <h3>
              Professional Summary
              {badge(0, summaryWords > 0)}
            </h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onJumpToStep(1)}
            >
              <Pencil size={13} aria-hidden="true" />
              Edit
            </button>
          </div>
          <div className="review-body">
            {resume.summary.trim() ? (
              <>
                <div>{resume.summary}</div>
                <div style={{ fontSize: '0.78rem', marginTop: '0.25rem' }}>
                  {summaryWords} words
                </div>
              </>
            ) : (
              <span className="review-empty">Skipped (will remain hidden in PDF).</span>
            )}
          </div>
        </div>

        <div className="review-section">
          <div className="review-section-head">
            <h3>
              Skills
              {badge(0, resume.skills.some((g) => g.items.length > 0))}
            </h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onJumpToStep(2)}
            >
              <Pencil size={13} aria-hidden="true" />
              Edit
            </button>
          </div>
          <div className="review-body">
            {resume.skills.some((g) => g.items.length > 0) ? (
              <ul>
                {resume.skills
                  .filter((g) => g.items.length > 0)
                  .map((group, idx) => (
                    <li key={idx}>
                      {group.category ? <strong>{group.category}: </strong> : null}
                      {group.items.join(', ')}
                    </li>
                  ))}
              </ul>
            ) : (
              <span className="review-empty">No skills added.</span>
            )}
          </div>
        </div>

        <div className="review-section">
          <div className="review-section-head">
            <h3>
              Work Experience ({resume.experience.length})
              {badge(experienceErrors, resume.experience.length > 0)}
            </h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onJumpToStep(3)}
            >
              <Pencil size={13} aria-hidden="true" />
              Edit
            </button>
          </div>
          <div className="review-body">
            {resume.experience.length > 0 ? (
              <ul>
                {resume.experience.map((exp, idx) => (
                  <li key={idx}>
                    <strong>{exp.title || 'Untitled'}</strong> at{' '}
                    {exp.company || 'Unknown'} (
                    {[
                      formatDate(exp.start),
                      formatDate(exp.end, exp.current),
                    ]
                      .filter(Boolean)
                      .join(' – ') || 'No dates'}
                    ) — {exp.bullets.filter((b) => b.trim()).length} bullets
                  </li>
                ))}
              </ul>
            ) : (
              <span className="review-empty">No experience entries added.</span>
            )}
          </div>
        </div>

        <div className="review-section">
          <div className="review-section-head">
            <h3>
              Projects ({resume.projects.length})
              {badge(projectErrors, resume.projects.length > 0)}
            </h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onJumpToStep(4)}
            >
              <Pencil size={13} aria-hidden="true" />
              Edit
            </button>
          </div>
          <div className="review-body">
            {resume.projects.length > 0 ? (
              <ul>
                {resume.projects.map((proj, idx) => (
                  <li key={idx}>
                    <strong>{proj.name || 'Untitled'}</strong>
                    {proj.tech.length > 0 ? ` — ${proj.tech.join(', ')}` : ''}
                  </li>
                ))}
              </ul>
            ) : (
              <span className="review-empty">No projects added.</span>
            )}
          </div>
        </div>

        <div className="review-section">
          <div className="review-section-head">
            <h3>
              Education ({resume.education.length})
              {badge(educationErrors, resume.education.length > 0)}
            </h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onJumpToStep(5)}
            >
              <Pencil size={13} aria-hidden="true" />
              Edit
            </button>
          </div>
          <div className="review-body">
            {resume.education.length > 0 ? (
              <ul>
                {resume.education.map((edu, idx) => (
                  <li key={idx}>
                    <strong>{edu.degree || 'Untitled'}</strong> —{' '}
                    {edu.institution || 'Unknown'}
                    {edu.grade ? ` (${edu.grade})` : ''}
                  </li>
                ))}
              </ul>
            ) : (
              <span className="review-empty">No education entries added.</span>
            )}
          </div>
        </div>

        <div className="review-section">
          <div className="review-section-head">
            <h3>
              Certificates ({resume.certificates.length})
              {badge(certErrors, resume.certificates.length > 0)}
            </h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onJumpToStep(6)}
            >
              <Pencil size={13} aria-hidden="true" />
              Edit
            </button>
          </div>
          <div className="review-body">
            {resume.certificates.length > 0 ? (
              <ul>
                {resume.certificates.map((cert, idx) => (
                  <li key={idx}>
                    <strong>{cert.name || 'Untitled'}</strong> —{' '}
                    {cert.issuer || 'Unknown'}
                    {cert.date ? ` (${formatDate(cert.date)})` : ''}
                  </li>
                ))}
              </ul>
            ) : (
              <span className="review-empty">No certificates added.</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
