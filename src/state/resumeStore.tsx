import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { generateLatex } from '../lib/latex';
import type { ResumeData } from '../types/resume';

export const STORAGE_KEY = 'ats_latex_resume_builder_v1';
export const EDITOR_STORAGE_KEY = 'ats_latex_resume_builder_editor_v1';

export type AppView = 'welcome' | 'wizard' | 'workspace';

export const EMPTY_RESUME_DATA: ResumeData = {
  personal: {
    name: '',
    address: '',
    email: '',
    phone: '',
    linkedin: '',
    github: '',
    portfolio: '',
    leetcode: '',
  },
  summary: '',
  skills: [],
  experience: [],
  projects: [],
  education: [],
  certificates: [],
};

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

function loadResumeData(): ResumeData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_RESUME_DATA;
    const parsed = JSON.parse(raw) as Partial<ResumeData>;

    const personal = parsed.personal ?? ({} as ResumeData['personal']);

    return {
      personal: {
        name: typeof personal.name === 'string' ? personal.name : '',
        address: typeof personal.address === 'string' ? personal.address : '',
        email: typeof personal.email === 'string' ? personal.email : '',
        phone: typeof personal.phone === 'string' ? personal.phone : '',
        linkedin: typeof personal.linkedin === 'string' ? personal.linkedin : '',
        github: typeof personal.github === 'string' ? personal.github : '',
        portfolio: typeof personal.portfolio === 'string' ? personal.portfolio : '',
        leetcode: typeof personal.leetcode === 'string' ? personal.leetcode : '',
      },
      summary: typeof parsed.summary === 'string' ? parsed.summary : '',
      skills: Array.isArray(parsed.skills)
        ? parsed.skills.map((s) => ({
            category: typeof s?.category === 'string' ? s.category : '',
            items: sanitizeStringArray(s?.items),
          }))
        : [],
      experience: Array.isArray(parsed.experience)
        ? parsed.experience.map((e) => ({
            title: typeof e?.title === 'string' ? e.title : '',
            company: typeof e?.company === 'string' ? e.company : '',
            location: typeof e?.location === 'string' ? e.location : '',
            start: typeof e?.start === 'string' ? e.start : '',
            end: typeof e?.end === 'string' ? e.end : '',
            current: Boolean(e?.current),
            bullets: sanitizeStringArray(e?.bullets),
          }))
        : [],
      projects: Array.isArray(parsed.projects)
        ? parsed.projects.map((p) => ({
            name: typeof p?.name === 'string' ? p.name : '',
            link: typeof p?.link === 'string' ? p.link : '',
            tech: sanitizeStringArray(p?.tech),
            start: typeof p?.start === 'string' ? p.start : '',
            end: typeof p?.end === 'string' ? p.end : '',
            bullets: sanitizeStringArray(p?.bullets),
          }))
        : [],
      education: Array.isArray(parsed.education)
        ? parsed.education.map((ed) => ({
            degree: typeof ed?.degree === 'string' ? ed.degree : '',
            institution: typeof ed?.institution === 'string' ? ed.institution : '',
            location: typeof ed?.location === 'string' ? ed.location : '',
            start: typeof ed?.start === 'string' ? ed.start : '',
            end: typeof ed?.end === 'string' ? ed.end : '',
            grade: typeof ed?.grade === 'string' ? ed.grade : '',
          }))
        : [],
      certificates: Array.isArray(parsed.certificates)
        ? parsed.certificates.map((c) => ({
            name: typeof c?.name === 'string' ? c.name : '',
            issuer: typeof c?.issuer === 'string' ? c.issuer : '',
            date: typeof c?.date === 'string' ? c.date : '',
            score: typeof c?.score === 'string' ? c.score : '',
            link: typeof c?.link === 'string' ? c.link : '',
          }))
        : [],
    };
  } catch {
    return EMPTY_RESUME_DATA;
  }
}

interface EditorMeta {
  code: string;
  isDirty: boolean;
}

function loadEditorMeta(fallbackData: ResumeData): EditorMeta {
  try {
    const raw = localStorage.getItem(EDITOR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<EditorMeta>;
      if (typeof parsed.code === 'string') {
        return { code: parsed.code, isDirty: Boolean(parsed.isDirty) };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return { code: generateLatex(fallbackData), isDirty: false };
}

interface ResumeContextValue {
  resume: ResumeData;
  setResume: React.Dispatch<React.SetStateAction<ResumeData>>;
  updateSection: <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => void;
  latexCode: string;
  setLatexCode: (code: string) => void;
  isEditorDirty: boolean;
  regenerateFromForm: () => void;
  resetAllData: () => void;
  hasSavedData: boolean;
  view: AppView;
  setView: (view: AppView) => void;
  wizardStep: number;
  setWizardStep: (step: number) => void;
  openWizardAt: (step: number) => void;
}

const ResumeContext = createContext<ResumeContextValue | null>(null);

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [initialState] = useState(() => {
    const data = loadResumeData();
    return {
      resume: data,
      editor: loadEditorMeta(data),
    };
  });
  const [resume, setResume] = useState<ResumeData>(initialState.resume);
  const [editorState, setEditorState] = useState<EditorMeta>(initialState.editor);
  const [view, setView] = useState<AppView>('welcome');
  const [wizardStep, setWizardStep] = useState<number>(0);

  // Persist resume state to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resume));
    } catch {
      // Ignore quota errors
    }
  }, [resume]);

  // Persist editor state (manual edits & dirty flag)
  useEffect(() => {
    try {
      localStorage.setItem(EDITOR_STORAGE_KEY, JSON.stringify(editorState));
    } catch {
      // Ignore quota errors
    }
  }, [editorState]);

  const updateSection = useCallback(
    <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => {
      setResume((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const setLatexCode = useCallback((code: string) => {
    setEditorState({ code, isDirty: true });
  }, []);

  const regenerateFromForm = useCallback(() => {
    setEditorState({ code: generateLatex(resume), isDirty: false });
  }, [resume]);

  const resetAllData = useCallback(() => {
    setResume(EMPTY_RESUME_DATA);
    setEditorState({ code: generateLatex(EMPTY_RESUME_DATA), isDirty: false });
    setWizardStep(0);
    setView('welcome');
  }, []);

  const openWizardAt = useCallback((step: number) => {
    setWizardStep(step);
    setView('wizard');
  }, []);

  const hasSavedData = useMemo(() => {
    return Boolean(
      resume.personal.name.trim() ||
        resume.personal.email.trim() ||
        resume.summary.trim() ||
        resume.skills.length > 0 ||
        resume.experience.length > 0 ||
        resume.projects.length > 0 ||
        resume.education.length > 0 ||
        resume.certificates.length > 0,
    );
  }, [resume]);

  const value = useMemo<ResumeContextValue>(
    () => ({
      resume,
      setResume,
      updateSection,
      latexCode: editorState.code,
      setLatexCode,
      isEditorDirty: editorState.isDirty,
      regenerateFromForm,
      resetAllData,
      hasSavedData,
      view,
      setView,
      wizardStep,
      setWizardStep,
      openWizardAt,
    }),
    [
      resume,
      updateSection,
      editorState,
      setLatexCode,
      regenerateFromForm,
      resetAllData,
      hasSavedData,
      view,
      wizardStep,
      openWizardAt,
    ],
  );

  return <ResumeContext.Provider value={value}>{children}</ResumeContext.Provider>;
}

export function useResumeStore(): ResumeContextValue {
  const ctx = useContext(ResumeContext);
  if (!ctx) {
    throw new Error('useResumeStore must be used inside <ResumeProvider>');
  }
  return ctx;
}
