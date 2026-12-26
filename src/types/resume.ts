export interface PersonalDetails {
  name: string;
  address: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  portfolio: string;
  leetcode: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface ExperienceItem {
  title: string;
  company: string;
  location: string;
  start: string;
  end: string;
  current: boolean;
  bullets: string[];
}

export interface ProjectItem {
  name: string;
  link: string;
  tech: string[];
  start: string;
  end: string;
  bullets: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  start: string;
  end: string;
  grade: string;
}

export interface CertificateItem {
  name: string;
  issuer: string;
  date: string;
  score: string;
  link: string;
}

export interface ResumeData {
  personal: PersonalDetails;
  summary: string;
  skills: SkillGroup[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  certificates: CertificateItem[];
}

export interface LatexCompileError {
  line: number | null;
  message: string;
  detail?: string;
}

export interface CompileResult {
  ok: boolean;
  pdfBytes?: Uint8Array;
  errors: LatexCompileError[];
  log: string;
  compiler: 'backend' | 'wasm';
  durationMs: number;
}
