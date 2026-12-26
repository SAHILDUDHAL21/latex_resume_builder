import { WelcomeScreen } from './components/WelcomeScreen';
import { WizardShell } from './components/wizard/WizardShell';
import { Workspace } from './components/workspace/Workspace';
import { useResumeStore } from './state/resumeStore';

export default function App() {
  const { view } = useResumeStore();

  if (view === 'wizard') {
    return <WizardShell />;
  }
  if (view === 'workspace') {
    return <Workspace />;
  }
  return <WelcomeScreen />;
}
