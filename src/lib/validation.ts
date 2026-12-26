import type {
  CertificateItem,
  EducationItem,
  ExperienceItem,
  PersonalDetails,
  ProjectItem,
} from '../types/resume';

export type FieldErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s().-]{7,20}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim();
  if (!PHONE_RE.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.includes('.')
    );
  } catch {
    return false;
  }
}

export function validatePersonal(personal: PersonalDetails): FieldErrors {
  const errors: FieldErrors = {};

  if (!personal.name.trim()) {
    errors.name = 'Full name is required.';
  }

  if (!personal.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(personal.email)) {
    errors.email = 'Enter a valid email address (e.g., jane@example.com).';
  }

  if (!personal.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!isValidPhone(personal.phone)) {
    errors.phone = 'Enter a valid phone number (7–15 digits, optional +country code).';
  }

  if (personal.linkedin.trim() && !isValidUrl(personal.linkedin)) {
    errors.linkedin = 'Enter a valid LinkedIn URL (e.g., https://linkedin.com/in/username).';
  }

  if (personal.github.trim() && !isValidUrl(personal.github)) {
    errors.github = 'Enter a valid GitHub URL (e.g., https://github.com/username).';
  }

  if (personal.portfolio.trim() && !isValidUrl(personal.portfolio)) {
    errors.portfolio = 'Enter a valid portfolio URL.';
  }

  if (personal.leetcode.trim() && !isValidUrl(personal.leetcode)) {
    errors.leetcode = 'Enter a valid LeetCode URL.';
  }

  return errors;
}

export function validateExperience(items: ExperienceItem[]): FieldErrors {
  const errors: FieldErrors = {};
  items.forEach((item, idx) => {
    if (!item.title.trim()) {
      errors[`experience.${idx}.title`] = 'Job title is required.';
    }
    if (!item.company.trim()) {
      errors[`experience.${idx}.company`] = 'Company name is required.';
    }
    if (!item.start.trim()) {
      errors[`experience.${idx}.start`] = 'Start date is required.';
    }
    if (!item.current && item.end.trim() && item.start.trim() && item.end < item.start) {
      errors[`experience.${idx}.end`] = 'End date cannot be earlier than start date.';
    }
  });
  return errors;
}

export function validateProjects(items: ProjectItem[]): FieldErrors {
  const errors: FieldErrors = {};
  items.forEach((item, idx) => {
    if (!item.name.trim()) {
      errors[`projects.${idx}.name`] = 'Project name is required.';
    }
    if (item.link.trim() && !isValidUrl(item.link)) {
      errors[`projects.${idx}.link`] = 'Enter a valid project URL.';
    }
    if (item.start.trim() && item.end.trim() && item.end < item.start) {
      errors[`projects.${idx}.end`] = 'End date cannot be earlier than start date.';
    }
  });
  return errors;
}

export function validateEducation(items: EducationItem[]): FieldErrors {
  const errors: FieldErrors = {};
  items.forEach((item, idx) => {
    if (!item.degree.trim()) {
      errors[`education.${idx}.degree`] = 'Degree is required.';
    }
    if (!item.institution.trim()) {
      errors[`education.${idx}.institution`] = 'Institution is required.';
    }
    if (item.start.trim() && item.end.trim() && item.end < item.start) {
      errors[`education.${idx}.end`] = 'End date cannot be earlier than start date.';
    }
  });
  return errors;
}

export function validateCertificates(items: CertificateItem[]): FieldErrors {
  const errors: FieldErrors = {};
  items.forEach((item, idx) => {
    if (!item.name.trim()) {
      errors[`certificates.${idx}.name`] = 'Certificate name is required.';
    }
    if (!item.issuer.trim()) {
      errors[`certificates.${idx}.issuer`] = 'Issuing organization is required.';
    }
    if (item.link.trim() && !isValidUrl(item.link)) {
      errors[`certificates.${idx}.link`] = 'Enter a valid credential URL.';
    }
  });
  return errors;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
