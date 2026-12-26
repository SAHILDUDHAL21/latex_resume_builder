import type { ResumeData } from '../types/resume';

const LATEX_ESCAPE_MAP: Record<string, string> = {
  '\\': '\\textbackslash{}',
  '&': '\\&',
  '%': '\\%',
  '$': '\\$',
  '#': '\\#',
  _: '\\_',
  '{': '\\{',
  '}': '\\}',
  '~': '\\textasciitilde{}',
  '^': '\\textasciicircum{}',
};

const LATEX_SPECIAL_CHARS = /[\\&%$#_{}~^]/g;

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Escapes LaTeX special characters in user text using a single pass so
 * replacement braces and backslashes are never double-escaped.
 */
export function escapeLatex(input: string): string {
  if (!input) return '';
  return input.replace(LATEX_SPECIAL_CHARS, (ch) => LATEX_ESCAPE_MAP[ch] ?? ch);
}

/**
 * Escapes characters that are unsafe inside the URL argument of \href{...}{...}.
 * Preserves URL syntax characters (: / ? & = . - _ ~), while escaping % and #
 * (and stripping stray whitespace / escaping backslashes and braces).
 */
export function escapeLatexUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  return trimmed
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/%/g, '\\%')
    .replace(/#/g, '\\#')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}');
}

/**
 * Normalizes a user-supplied URL by adding https:// if no scheme is present.
 */
export function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * Formats a URL for human-readable display text inside \href{url}{text}.
 */
export function formatUrlDisplay(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  return trimmed.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
}

/**
 * Formats a month/year string (such as "2025-06" from <input type="month">,
 * "2025-06-15", or an already-formatted "Jun 2025") into "Mon YYYY".
 */
export function formatDate(value: string, isCurrent = false): string {
  if (isCurrent) return 'Present';
  const trimmed = value.trim();
  if (!trimmed) return '';

  const isoMatch = /^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/.exec(trimmed);
  if (isoMatch) {
    const year = isoMatch[1];
    const monthIndex = Number(isoMatch[2]) - 1;
    if (monthIndex >= 0 && monthIndex < 12) {
      return `${MONTHS[monthIndex]} ${year}`;
    }
  }

  return trimmed;
}

function formatDateRange(start: string, end: string, current = false): string {
  const startText = formatDate(start);
  const endText = formatDate(end, current);
  if (startText && endText) {
    return `${escapeLatex(startText)} -- ${escapeLatex(endText)}`;
  }
  if (startText) return escapeLatex(startText);
  if (endText) return escapeLatex(endText);
  return '';
}

function cleanList(items: string[]): string[] {
  return items.map((item) => item.trim()).filter(Boolean);
}

/**
 * Builds the safe download filename from the user's full name.
 * Replaces spaces with underscores and removes unsafe filename characters.
 */
export function getResumeFilename(fullName: string, extension: 'pdf' | 'tex'): string {
  const sanitized = fullName
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^A-Za-z0-9._-]/g, '')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!sanitized) {
    return `Resume.${extension}`;
  }
  return `${sanitized}_Resume.${extension}`;
}

const PREAMBLE = `\\documentclass[10pt,a4paper]{article}

\\usepackage[a4paper,top=0.5in,bottom=0.5in,left=0.6in,right=0.6in]{geometry}
\\usepackage[T1]{fontenc}
\\usepackage[utf8]{inputenc}
\\usepackage{mathptmx}
\\usepackage[hidelinks]{hyperref}
\\usepackage{enumitem}
\\usepackage{titlesec}
\\usepackage{ragged2e}

\\pagestyle{empty}
\\setlength{\\parindent}{0pt}
\\setlength{\\parskip}{0pt}
\\raggedright

\\setlist[itemize]{leftmargin=1.2em, label=\\textbullet, itemsep=0pt, topsep=0.5pt, parsep=0pt, partopsep=0pt}

\\titleformat{\\section}
  {\\large\\bfseries}
  {}
  {0em}
  {}
  [\\vspace{-2pt}\\titlerule]
\\titlespacing*{\\section}{0pt}{7pt}{3pt}

\\begin{document}`;

function renderHeader(data: ResumeData): string {
  const { personal } = data;
  const name = personal.name.trim();
  const address = personal.address.trim();
  const phone = personal.phone.trim();
  const email = personal.email.trim();
  const portfolio = personal.portfolio.trim();
  const github = personal.github.trim();
  const linkedin = personal.linkedin.trim();
  const leetcode = personal.leetcode.trim();

  const headerRows: string[] = [];

  if (name) {
    headerRows.push(`    {\\huge\\bfseries ${escapeLatex(name)}}`);
  } else {
    headerRows.push(`    % Placeholder: add your full name in Personal Details`);
  }

  if (address) {
    headerRows.push(`    {\\small ${escapeLatex(address)}}`);
  }

  const primaryContacts: string[] = [];
  if (phone) {
    primaryContacts.push(`Phone: ${escapeLatex(phone)}`);
  }
  if (email) {
    primaryContacts.push(
      `Email: \\href{mailto:${escapeLatexUrl(email)}}{${escapeLatex(email)}}`,
    );
  }
  if (portfolio) {
    const href = escapeLatexUrl(normalizeUrl(portfolio));
    const text = escapeLatex(formatUrlDisplay(portfolio));
    primaryContacts.push(`Portfolio: \\href{${href}}{${text}}`);
  }
  if (primaryContacts.length > 0) {
    headerRows.push(`    {\\small ${primaryContacts.join(' \\quad|\\quad ')}}`);
  }

  const profileContacts: string[] = [];
  if (github) {
    const href = escapeLatexUrl(normalizeUrl(github));
    const text = escapeLatex(formatUrlDisplay(github));
    profileContacts.push(`GitHub: \\href{${href}}{${text}}`);
  }
  if (linkedin) {
    const href = escapeLatexUrl(normalizeUrl(linkedin));
    const text = escapeLatex(formatUrlDisplay(linkedin));
    profileContacts.push(`LinkedIn: \\href{${href}}{${text}}`);
  }
  if (profileContacts.length > 0) {
    headerRows.push(`    {\\small ${profileContacts.join(' \\quad|\\quad ')}}`);
  }

  if (leetcode) {
    const href = escapeLatexUrl(normalizeUrl(leetcode));
    const text = escapeLatex(formatUrlDisplay(leetcode));
    headerRows.push(`    {\\small LeetCode: \\href{${href}}{${text}}}`);
  }

  // Add LaTeX line breaks only between rendered rows (not on comment-only lines
  // and not after the final row).
  const printableIndexes = headerRows
    .map((line, index) => (line.trimStart().startsWith('%') ? -1 : index))
    .filter((index) => index >= 0);
  const lastPrintable = printableIndexes[printableIndexes.length - 1] ?? -1;

  const formattedRows = headerRows.map((line, index) => {
    if (index === lastPrintable || line.trimStart().startsWith('%')) {
      return line;
    }
    if (index === 0 && name) {
      return `${line}\\\\[2pt]`;
    }
    return `${line}\\\\`;
  });

  if (printableIndexes.length === 0) {
    return `% ---------- HEADER ----------
% Placeholder: add your personal details in the wizard to populate the header.`;
  }

  return `% ---------- HEADER ----------
\\begin{center}
${formattedRows.join('\n')}
\\end{center}`;
}

function renderSummary(data: ResumeData): string {
  const summary = data.summary.trim();
  if (!summary) {
    return `% ---------- PROFESSIONAL SUMMARY ----------
% Placeholder: no summary added yet. Add a 2-4 sentence summary in the wizard (hidden from PDF).`;
  }
  return `% ---------- PROFESSIONAL SUMMARY ----------
\\section*{Professional Summary}
\\vspace{1pt}
\\justifying
${escapeLatex(summary)}`;
}

function renderSkills(data: ResumeData): string {
  const validGroups = data.skills
    .map((group) => ({
      category: group.category.trim(),
      items: cleanList(group.items),
    }))
    .filter((group) => group.items.length > 0);

  if (validGroups.length === 0) {
    return `% ---------- SKILLS ----------
% Placeholder: no skills added yet. Add skills in the wizard (hidden from PDF).`;
  }

  const rows = validGroups.map((group) => {
    const itemsText = group.items.map(escapeLatex).join(', ');
    if (group.category) {
      return `    \\item \\textbf{${escapeLatex(group.category)}:} ${itemsText}`;
    }
    return `    \\item ${itemsText}`;
  });

  return `% ---------- SKILLS ----------
\\section*{Skills}
\\begin{itemize}
${rows.join('\n')}
\\end{itemize}`;
}

function renderExperience(data: ResumeData): string {
  const validEntries = data.experience.filter(
    (entry) => entry.title.trim() || entry.company.trim(),
  );

  if (validEntries.length === 0) {
    return `% ---------- WORK EXPERIENCE ----------
% Placeholder: no work experience added yet. Add entries in the wizard (hidden from PDF).`;
  }

  const blocks = validEntries.map((entry, index) => {
    const company = escapeLatex(entry.company.trim());
    const title = escapeLatex(entry.title.trim());
    const location = escapeLatex(entry.location.trim());
    const dates = formatDateRange(entry.start, entry.end, entry.current);
    const bullets = cleanList(entry.bullets);

    const lines: string[] = [];
    const headerLine =
      dates && (title || location)
        ? `\\noindent\\textbf{${company}}\\hfill ${dates}\\\\`
        : dates
          ? `\\noindent\\textbf{${company}}\\hfill ${dates}`
          : title || location
            ? `\\noindent\\textbf{${company}}\\\\`
            : `\\noindent\\textbf{${company}}`;
    lines.push(headerLine);

    if (title || location) {
      const roleLine =
        title && location ? `${title}, ${location}` : title || location;
      lines.push(roleLine);
    }

    if (bullets.length > 0) {
      lines.push('\\begin{itemize}');
      for (const bullet of bullets) {
        lines.push(`    \\item ${escapeLatex(bullet)}`);
      }
      lines.push('\\end{itemize}');
    }

    if (index < validEntries.length - 1) {
      lines.push('\\vspace{6pt}');
    }

    return lines.join('\n');
  });

  return `% ---------- WORK EXPERIENCE ----------
\\section*{Work Experience}
\\vspace{2pt}
${blocks.join('\n')}`;
}

function renderProjects(data: ResumeData): string {
  const validEntries = data.projects.filter((entry) => entry.name.trim());

  if (validEntries.length === 0) {
    return `% ---------- PROJECTS ----------
% Placeholder: no projects added yet. Add projects in the wizard (hidden from PDF).`;
  }

  const blocks = validEntries.map((entry, index) => {
    const name = escapeLatex(entry.name.trim());
    const link = entry.link.trim();
    const tech = cleanList(entry.tech);
    const dates = formatDateRange(entry.start, entry.end);
    const bullets = cleanList(entry.bullets);

    const lines: string[] = [];
    let titleLine = `\\noindent\\textbf{${name}}`;
    if (link) {
      titleLine += ` \\quad {\\small \\href{${escapeLatexUrl(normalizeUrl(link))}}{Link}}`;
    }
    if (dates) {
      titleLine += `\\hfill ${dates}`;
    }
    if (tech.length > 0) {
      lines.push(`${titleLine}\\\\`);
      lines.push(`\\textit{Tech Stack: ${tech.map(escapeLatex).join(', ')}}`);
    } else {
      lines.push(titleLine);
    }

    if (bullets.length > 0) {
      lines.push('\\begin{itemize}');
      for (const bullet of bullets) {
        lines.push(`    \\item ${escapeLatex(bullet)}`);
      }
      lines.push('\\end{itemize}');
    }

    if (index < validEntries.length - 1) {
      lines.push('\\vspace{6pt}');
    }

    return lines.join('\n');
  });

  return `% ---------- PROJECTS ----------
\\section*{Projects}
\\vspace{2pt}
${blocks.join('\n')}`;
}

function renderEducation(data: ResumeData): string {
  const validEntries = data.education.filter(
    (entry) => entry.degree.trim() || entry.institution.trim(),
  );

  if (validEntries.length === 0) {
    return `% ---------- EDUCATION ----------
% Placeholder: no education entries added yet. Add education in the wizard (hidden from PDF).`;
  }

  const blocks = validEntries.map((entry, index) => {
    const degree = escapeLatex(entry.degree.trim());
    const institution = escapeLatex(entry.institution.trim());
    const location = escapeLatex(entry.location.trim());
    const grade = escapeLatex(entry.grade.trim());
    const dates = formatDateRange(entry.start, entry.end);

    const lines: string[] = [];
    lines.push(
      dates
        ? `\\noindent\\textbf{${degree}}\\hfill ${dates}\\\\`
        : `\\noindent\\textbf{${degree}}\\\\`,
    );

    let detailLine = institution;
    if (location) {
      detailLine += `, ${location}`;
    }
    if (grade) {
      detailLine += ` (Grade: ${grade})`;
    }
    lines.push(detailLine);

    if (index < validEntries.length - 1) {
      lines.push('\\vspace{2pt}');
    }

    return lines.join('\n');
  });

  return `% ---------- EDUCATION ----------
\\section*{Education}
\\vspace{2pt}
${blocks.join('\n')}`;
}

function renderCertificates(data: ResumeData): string {
  const validEntries = data.certificates.filter(
    (entry) => entry.name.trim() || entry.issuer.trim(),
  );

  if (validEntries.length === 0) {
    return `% ---------- CERTIFICATES ----------
% Placeholder: no certificates added yet. Add certificates in the wizard (hidden from PDF).`;
  }

  const blocks = validEntries.map((entry, index) => {
    const name = escapeLatex(entry.name.trim());
    const issuer = escapeLatex(entry.issuer.trim());
    const date = formatDate(entry.date);
    const score = escapeLatex(entry.score.trim());
    const link = entry.link.trim();

    const lines: string[] = [];
    const metaParts: string[] = [];
    if (issuer) metaParts.push(issuer);
    if (score) metaParts.push(`Score: ${score}`);
    if (link) {
      metaParts.push(`\\href{${escapeLatexUrl(normalizeUrl(link))}}{Credential}`);
    }

    const hasMeta = metaParts.length > 0;
    const titleLine = date
      ? `\\noindent\\textbf{${name}}\\hfill ${escapeLatex(date)}`
      : `\\noindent\\textbf{${name}}`;
    lines.push(hasMeta ? `${titleLine}\\\\` : titleLine);
    if (hasMeta) {
      lines.push(metaParts.join(' | '));
    }

    if (index < validEntries.length - 1) {
      lines.push('\\vspace{2pt}');
    }

    return lines.join('\n');
  });

  return `% ---------- CERTIFICATES ----------
\\section*{Certificates}
${blocks.join('\n')}`;
}

export const MIN_FONT_SIZE = 10;
export const MAX_FONT_SIZE = 12;
export const DEFAULT_FONT_SIZE = 10;

const DOCUMENTCLASS_FONT_RE =
  /(\\documentclass\[[^\]]*?\b)(\d+)(pt\b[^\]]*\]\{(?:ext)?article\})/;

/**
 * Reads the current resume font size (in pt) from the \documentclass options.
 */
export function getLatexFontSize(tex: string): number {
  const match = DOCUMENTCLASS_FONT_RE.exec(tex);
  if (!match) return DEFAULT_FONT_SIZE;
  const parsed = Number(match[2]);
  return Number.isFinite(parsed) ? parsed : DEFAULT_FONT_SIZE;
}

/**
 * Updates the font size option on the \documentclass line (clamped to 10–12pt
 * supported natively by the fixed `article` class).
 */
export function setLatexFontSize(tex: string, size: number): string {
  const clamped = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(size)));
  if (DOCUMENTCLASS_FONT_RE.test(tex)) {
    return tex.replace(DOCUMENTCLASS_FONT_RE, `$1${clamped}$3`);
  }
  return tex;
}

/**
 * Generates an ATS-friendly LaTeX resume using the single fixed template.
 * Empty optional fields and their separators are omitted. Empty sections
 * render comment placeholders visible in the editor only (not in the PDF).
 */
export function generateLatex(data: ResumeData): string {
  const sections = [
    renderHeader(data),
    renderSummary(data),
    renderSkills(data),
    renderExperience(data),
    renderProjects(data),
    renderEducation(data),
    renderCertificates(data),
  ];

  return `${PREAMBLE}

${sections.join('\n\n')}

\\end{document}
`;
}
