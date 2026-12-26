import { lazy, Suspense } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { useResumeStore } from './state/resumeStore';

// Lazy-load the wizard and CodeMirror/PDF workspace so the initial landing page loads fast.
const WizardShell = lazy(() =>
  import('./components/wizard/WizardShell').then((mod) => ({ default: mod.WizardShell })),
);
const Workspace = lazy(() =>
  import('./components/workspace/Workspace').then((mod) => ({ default: mod.Workspace })),
);

function ViewFallback() {
  return (
    <div
      style={{
        minHeight: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-secondary)',
        fontSize: '0.92rem',
      }}
      role="status"
      aria-live="polite"
    >
      Loading…
    </div>
  );
}

export default function App() {
  const { view } = useResumeStore();

  if (view === 'wizard') {
    return (
      <Suspense fallback={<ViewFallback />}>
        <WizardShell />
      </Suspense>
    );
  }
  if (view === 'workspace') {
    return (
      <Suspense fallback={<ViewFallback />}>
        <Workspace />
      </Suspense>
    );
  }
  return <WelcomeScreen />;
}
