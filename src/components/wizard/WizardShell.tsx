import { ArrowLeft, ArrowRight, Check, FileCode2, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import {
  validateCertificates,
  validateEducation,
  validateExperience,
  validatePersonal,
  validateProjects,
  type FieldErrors,
} from '../../lib/validation';
import { useResumeStore } from '../../state/resumeStore';
import { ConfirmModal } from '../shared/ConfirmModal';
import { CertificatesStep } from './CertificatesStep';
import { EducationStep } from './EducationStep';
import { ExperienceStep } from './ExperienceStep';
import { PersonalStep } from './PersonalStep';
import { ProjectsStep } from './ProjectsStep';
import { ReviewStep } from './ReviewStep';
import { SkillsStep } from './SkillsStep';
import { SummaryStep } from './SummaryStep';

const STEPS = [
  { id: 'personal', label: 'Personal' },
  { id: 'summary', label: 'Summary' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'review', label: 'Review' },
] as const;

export function WizardShell() {
  const {
    resume,
    wizardStep,
    setWizardStep,
    setView,
    isEditorDirty,
    regenerateFromForm,
    resetAllData,
  } = useResumeStore();

  const [errors, setErrors] = useState<FieldErrors>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);

  const validateStep = (step: number): FieldErrors => {
    switch (step) {
      case 0:
        return validatePersonal(resume.personal);
      case 3:
        return validateExperience(resume.experience);
      case 4:
        return validateProjects(resume.projects);
      case 5:
        return validateEducation(resume.education);
      case 6:
        return validateCertificates(resume.certificates);
      default:
        return {};
    }
  };

  const clearError = (key: string) => {
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleNext = () => {
    const stepErrors = validateStep(wizardStep);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setErrors({});
    if (wizardStep < STEPS.length - 1) {
      setWizardStep(wizardStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setErrors({});
    if (wizardStep > 0) {
      setWizardStep(wizardStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setView('welcome');
    }
  };

  const handleJump = (targetStep: number) => {
    setErrors({});
    setWizardStep(targetStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishAndGenerate = () => {
    // Validate required personal fields and any partially added entries
    const allChecks = [
      { step: 0, errs: validatePersonal(resume.personal) },
      { step: 3, errs: validateExperience(resume.experience) },
      { step: 4, errs: validateProjects(resume.projects) },
      { step: 5, errs: validateEducation(resume.education) },
      { step: 6, errs: validateCertificates(resume.certificates) },
    ];
    const firstInvalid = allChecks.find((c) => Object.keys(c.errs).length > 0);
    if (firstInvalid) {
      setErrors(firstInvalid.errs);
      setWizardStep(firstInvalid.step);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (isEditorDirty) {
      setConfirmOverwrite(true);
      return;
    }

    regenerateFromForm();
    setView('workspace');
  };

  const progressPct = ((wizardStep + 1) / STEPS.length) * 100;
  const isLastStep = wizardStep === STEPS.length - 1;

  return (
    <div className="wizard-shell">
      <header className="wizard-header">
        <div className="wizard-header-inner">
          <button
            type="button"
            className="brand-mark"
            onClick={() => setView('welcome')}
          >
            <span className="brand-dot" aria-hidden="true">
              TeX
            </span>
            ATS Resume Builder
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="field-hint" style={{ fontWeight: 500 }}>
              Step {wizardStep + 1} of {STEPS.length}
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setConfirmReset(true)}
              title="Clear all saved form data"
            >
              <RotateCcw size={14} aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={Math.round(progressPct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Resume wizard progress"
        >
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </header>

      <nav className="wizard-stepper" aria-label="Resume sections">
        {STEPS.map((step, index) => {
          const isActive = index === wizardStep;
          const isCompleted = index < wizardStep;
          return (
            <button
              key={step.id}
              type="button"
              className={`step-pill ${isActive ? 'active' : ''} ${
                isCompleted ? 'completed' : ''
              }`}
              onClick={() => handleJump(index)}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="step-num">
                {isCompleted ? <Check size={11} aria-hidden="true" /> : index + 1}
              </span>
              {step.label}
            </button>
          );
        })}
      </nav>

      <main className="wizard-main">
        <div className="wizard-card">
          {wizardStep === 0 && (
            <PersonalStep errors={errors} onClearError={clearError} />
          )}
          {wizardStep === 1 && <SummaryStep />}
          {wizardStep === 2 && <SkillsStep />}
          {wizardStep === 3 && (
            <ExperienceStep errors={errors} onClearError={clearError} />
          )}
          {wizardStep === 4 && (
            <ProjectsStep errors={errors} onClearError={clearError} />
          )}
          {wizardStep === 5 && (
            <EducationStep errors={errors} onClearError={clearError} />
          )}
          {wizardStep === 6 && (
            <CertificatesStep errors={errors} onClearError={clearError} />
          )}
          {wizardStep === 7 && <ReviewStep onJumpToStep={handleJump} />}
        </div>
      </main>

      <footer className="wizard-footer">
        <div className="wizard-footer-inner">
          <button type="button" className="btn btn-secondary" onClick={handleBack}>
            <ArrowLeft size={16} aria-hidden="true" />
            {wizardStep === 0 ? 'Welcome' : 'Back'}
          </button>

          <div className="wizard-footer-right">
            {wizardStep > 0 && wizardStep < 7 && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => handleJump(7)}
              >
                Skip to Review
              </button>
            )}

            {isLastStep ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={finishAndGenerate}
              >
                <FileCode2 size={16} aria-hidden="true" />
                Generate Resume
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleNext}>
                Next
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </footer>

      <ConfirmModal
        open={confirmOverwrite}
        title="Replace manual LaTeX edits?"
        description="You have manual edits in the LaTeX editor. Regenerating from your updated form data will overwrite them, or you can keep your manual editor changes."
        confirmLabel="Regenerate & overwrite"
        cancelLabel="Keep manual edits"
        onConfirm={() => {
          setConfirmOverwrite(false);
          regenerateFromForm();
          setView('workspace');
        }}
        onCancel={() => {
          setConfirmOverwrite(false);
          setView('workspace');
        }}
      />

      <ConfirmModal
        open={confirmReset}
        title="Reset all resume data?"
        description="This clears every field and manual LaTeX edit saved in this browser."
        confirmLabel="Reset everything"
        cancelLabel="Cancel"
        onConfirm={() => {
          setConfirmReset(false);
          resetAllData();
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
