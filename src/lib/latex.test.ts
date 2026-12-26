import { describe, expect, it } from 'vitest';
import {
  escapeLatex,
  escapeLatexUrl,
  formatDate,
  formatUrlDisplay,
  generateLatex,
  getLatexFontSize,
  getResumeFilename,
  setLatexFontSize,
} from './latex';
import { parseLatexLog } from './latexLogParser';
import type { ResumeData } from '../types/resume';

function emptyResume(): ResumeData {
  return {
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
}

describe('escapeLatex', () => {
  it('escapes all 10 LaTeX special characters without double-escaping', () => {
    const input = '\\ & % $ # _ { } ~ ^';
    expect(escapeLatex(input)).toBe(
      '\\textbackslash{} \\& \\% \\$ \\# \\_ \\{ \\} \\textasciitilde{} \\textasciicircum{}',
    );
  });

  it('escapes realistic resume text properly', () => {
    expect(escapeLatex('C++ & Java — cut costs by 50% ($120K/yr) on app_v2')).toBe(
      'C++ \\& Java — cut costs by 50\\% (\\$120K/yr) on app\\_v2',
    );
    expect(escapeLatex('Issue #42 {prod} ~10x ^2')).toBe(
      'Issue \\#42 \\{prod\\} \\textasciitilde{}10x \\textasciicircum{}2',
    );
  });

  it('handles empty strings', () => {
    expect(escapeLatex('')).toBe('');
  });
});

describe('escapeLatexUrl & formatUrlDisplay', () => {
  it('escapes % and # inside URLs while keeping query params intact', () => {
    expect(escapeLatexUrl('https://example.com/search?q=100%#top_section')).toBe(
      'https://example.com/search?q=100\\%\\#top_section',
    );
  });

  it('formats display text without protocol or trailing slash', () => {
    expect(formatUrlDisplay('https://www.github.com/janedoe/')).toBe('github.com/janedoe');
    expect(formatUrlDisplay('http://portfolio.dev/work///')).toBe('portfolio.dev/work');
  });
});

describe('formatDate', () => {
  it('formats YYYY-MM into Mon YYYY', () => {
    expect(formatDate('2025-06')).toBe('Jun 2025');
    expect(formatDate('2021-01')).toBe('Jan 2021');
    expect(formatDate('2024-12')).toBe('Dec 2024');
  });

  it('returns Present when current is true', () => {
    expect(formatDate('2025-06', true)).toBe('Present');
    expect(formatDate('', true)).toBe('Present');
  });
});

describe('getResumeFilename', () => {
  it('replaces spaces with underscores and removes unsafe chars', () => {
    expect(getResumeFilename('Jane Doe', 'pdf')).toBe('Jane_Doe_Resume.pdf');
    expect(getResumeFilename('  Aarav  Sharma! ', 'tex')).toBe('Aarav_Sharma_Resume.tex');
    expect(getResumeFilename('', 'pdf')).toBe('Resume.pdf');
  });
});

describe('generateLatex', () => {
  it('omits template directives and placeholders in all output', () => {
    const tex = generateLatex(emptyResume());
    expect(tex).not.toContain('<<');
    expect(tex).not.toContain('>>');
    expect(tex).not.toContain('{{');
    expect(tex).not.toContain('}}');
    expect(tex).toContain('\\documentclass[10pt,a4paper]{article}');
    expect(tex).toContain('\\usepackage{mathptmx}');
    // Empty sections render comment placeholders only, never \section*
    expect(tex).not.toContain('\\section*{Professional Summary}');
    expect(tex).not.toContain('\\section*{Skills}');
    expect(tex).not.toContain('\\section*{Work Experience}');
    expect(tex).not.toContain('\\section*{Projects}');
    expect(tex).not.toContain('\\section*{Education}');
    expect(tex).not.toContain('\\section*{Certificates}');
    expect(tex).toContain('% Placeholder:');
  });

  it('omits empty optional fields and their separators in header', () => {
    const data = emptyResume();
    data.personal = {
      name: 'Jane Doe',
      address: '',
      email: 'jane@example.com',
      phone: '+1 555-0100',
      linkedin: '',
      github: 'https://github.com/janedoe',
      portfolio: '',
      leetcode: '',
    };

    const tex = generateLatex(data);
    expect(tex).toContain('{\\huge\\bfseries Jane Doe}\\\\[2pt]');
    expect(tex).toContain(
      '{\\small Phone: +1 555-0100 \\quad|\\quad Email: \\href{mailto:jane@example.com}{jane@example.com}}\\\\',
    );
    expect(tex).toContain('{\\small GitHub: \\href{https://github.com/janedoe}{github.com/janedoe}}');
    expect(tex).not.toContain('Portfolio:');
    expect(tex).not.toContain('LinkedIn:');
    expect(tex).not.toContain('LeetCode:');
    // No trailing separator after GitHub when LinkedIn is empty
    expect(tex).not.toContain('github.com/janedoe} \\quad|\\quad');
  });

  it('generates repeated entries with exact section headings, spacing, and escaping', () => {
    const data: ResumeData = {
      personal: {
        name: 'Aarav & Co.',
        address: 'Bengaluru, India',
        email: 'aarav_dev@example.com',
        phone: '+91 98765 43210',
        linkedin: 'https://linkedin.com/in/aarav_dev',
        github: 'https://github.com/aarav#main',
        portfolio: 'https://aarav.dev/work?r=100%',
        leetcode: 'https://leetcode.com/u/aarav',
      },
      summary: 'Built APIs serving 50% more users & saving $100K/year.',
      skills: [
        { category: 'Languages', items: ['C++ & Java', 'TypeScript', 'C#'] },
        { category: 'Tools', items: ['Docker', 'CI/CD'] },
        { category: 'Empty Category', items: [] },
      ],
      experience: [
        {
          title: 'Senior Engineer',
          company: 'Acme_Corp',
          location: 'Remote',
          start: '2023-06',
          end: '',
          current: true,
          bullets: ['Improved speed by 40%.', 'Saved $20K in cloud costs.'],
        },
        {
          title: 'Engineer',
          company: 'Beta Labs',
          location: '',
          start: '2021-01',
          end: '2023-05',
          current: false,
          bullets: ['Shipped v2_api.'],
        },
      ],
      projects: [
        {
          name: 'Proj_1',
          link: 'https://example.com/proj#1',
          tech: ['React', 'Node.js'],
          start: '2024-02',
          end: '2024-05',
          bullets: ['Handled 100% uptime.'],
        },
        {
          name: 'Proj 2',
          link: '',
          tech: [],
          start: '',
          end: '',
          bullets: ['CLI tool.'],
        },
      ],
      education: [
        {
          degree: 'B.Tech CS',
          institution: 'NIT',
          location: 'India',
          start: '2017-08',
          end: '2021-05',
          grade: '9.1/10',
        },
        {
          degree: 'High School',
          institution: 'DPS',
          location: '',
          start: '2015-04',
          end: '2017-03',
          grade: '',
        },
      ],
      certificates: [
        {
          name: 'AWS SA',
          issuer: 'Amazon',
          date: '2024-03',
          score: '90%',
          link: 'https://aws.amazon.com/verify#123',
        },
        {
          name: 'CKAD',
          issuer: 'CNCF',
          date: '',
          score: '',
          link: '',
        },
      ],
    };

    const tex = generateLatex(data);

    // Exact section headings
    expect(tex).toContain('\\section*{Professional Summary}');
    expect(tex).toContain('\\section*{Skills}');
    expect(tex).toContain('\\section*{Work Experience}');
    expect(tex).toContain('\\section*{Projects}');
    expect(tex).toContain('\\section*{Education}');
    expect(tex).toContain('\\section*{Certificates}');

    // Escaping
    expect(tex).toContain('Aarav \\& Co.');
    expect(tex).toContain('Built APIs serving 50\\% more users \\& saving \\$100K/year.');
    expect(tex).toContain('\\item \\textbf{Languages:} C++ \\& Java, TypeScript, C\\#');
    expect(tex).not.toContain('Empty Category');

    // URL escaping
    expect(tex).toContain('\\href{https://github.com/aarav\\#main}{github.com/aarav\\#main}');
    expect(tex).toContain('\\href{https://aarav.dev/work?r=100\\%}{aarav.dev/work?r=100\\%}');
    expect(tex).toContain('\\href{mailto:aarav_dev@example.com}{aarav\\_dev@example.com}');

    // Dates and repeating blocks
    expect(tex).toContain('\\noindent\\textbf{Acme\\_Corp}\\hfill Jun 2023 -- Present\\\\');
    expect(tex).toContain('Engineer\n\\begin{itemize}');
    expect(tex).toContain('\\vspace{6pt}\n\\noindent\\textbf{Beta Labs}');
    expect(tex).toContain('\\noindent\\textbf{Proj\\_1} \\quad {\\small \\href{https://example.com/proj\\#1}{Link}}\\hfill Feb 2024 -- May 2024\\\\');
    expect(tex).toContain('NIT, India (Grade: 9.1/10)');
    expect(tex).toContain('Amazon | Score: 90\\% | \\href{https://aws.amazon.com/verify\\#123}{Credential}');
    expect(tex).toContain('\\noindent\\textbf{CKAD}\\\\\nCNCF');
  });
});

describe('font size helpers', () => {
  it('reads and updates the documentclass font size clamped to 10–12pt', () => {
    const tex = generateLatex(emptyResume());
    expect(getLatexFontSize(tex)).toBe(10);

    const bigger = setLatexFontSize(tex, 11);
    expect(bigger).toContain('\\documentclass[11pt,a4paper]{article}');
    expect(getLatexFontSize(bigger)).toBe(11);

    const max = setLatexFontSize(tex, 15);
    expect(max).toContain('\\documentclass[12pt,a4paper]{article}');

    const min = setLatexFontSize(bigger, 8);
    expect(min).toContain('\\documentclass[10pt,a4paper]{article}');
  });
});

describe('parseLatexLog', () => {
  it('extracts error messages and line numbers from pdflatex output', () => {
    const sampleLog = `This is pdfTeX, Version 3.141592653
! Undefined control sequence.
l.42 \\badcommand
                {hello}
! Missing $ inserted.
<inserted text>
                $
l.55 text with _ underscore
`;
    const errors = parseLatexLog(sampleLog);
    expect(errors).toHaveLength(2);
    expect(errors[0].line).toBe(42);
    expect(errors[0].message).toBe('Undefined control sequence.');
    expect(errors[1].line).toBe(55);
    expect(errors[1].message).toBe('Missing $ inserted.');
  });
});
