import { ArrowRight, FileCode2, FileText, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useResumeStore } from '../state/resumeStore';
import { LandingSeoSection } from './LandingSeoSection';
import { ConfirmModal } from './shared/ConfirmModal';

export function WelcomeScreen() {
  const { hasSavedData, resetAllData, setView, setWizardStep } = useResumeStore();
  const [confirmReset, setConfirmReset] = useState(false);

  const handleStart = () => {
    setWizardStep(0);
    setView('wizard');
  };

  return (
    <div className="welcome-shell">
      <div className="welcome-container">
        <main className="welcome-card">
          <div className="welcome-badge">
            <FileCode2 size={14} aria-hidden="true" />
            ATS-Friendly LaTeX Builder
          </div>

          <h1 className="welcome-title">
            ResumeTeX Studio: Free ATS-Friendly LaTeX Resume Builder
          </h1>

          <p className="welcome-subtitle">
            Follow a short step-by-step form to generate a single-column, ATS-safe LaTeX
            resume. Fine-tune the code directly in the online LaTeX resume editor with a live
            PDF preview and export as PDF or <code>.tex</code>.
          </p>

          <div className="welcome-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={handleStart}
            >
              {hasSavedData ? 'Continue Editing' : 'Start'}
              <ArrowRight size={17} aria-hidden="true" />
            </button>

            {hasSavedData && (
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => setView('workspace')}
              >
                <FileText size={17} aria-hidden="true" />
                Open Workspace
              </button>
            )}
          </div>

          {hasSavedData && (
            <div style={{ marginTop: '0.85rem' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw size={13} aria-hidden="true" />
                Clear saved data &amp; start fresh
              </button>
            </div>
          )}

          <div className="welcome-features">
            <div className="welcome-feature-item">
              <h3>Fixed ATS template</h3>
              <p>Single-column T1 serif layout with selectable text and zero tables or icons.</p>
            </div>
            <div className="welcome-feature-item">
              <h3>Live code + PDF</h3>
              <p>Edit generated LaTeX on the left and watch the compiled PDF update on the right.</p>
            </div>
            <div className="welcome-feature-item">
              <h3>Auto-saved locally</h3>
              <p>All form details persist in your browser so refreshing never loses progress.</p>
            </div>
          </div>
        </main>

        <LandingSeoSection />
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Clear saved resume data?"
        description="This removes all form entries and manual LaTeX edits saved in this browser so you can start with a blank resume."
        confirmLabel="Clear & start fresh"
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
