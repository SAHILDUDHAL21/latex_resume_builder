# ATS-Friendly LaTeX Resume Builder

A single-page React + TypeScript web application (built with Vite) that guides users through entering resume details, generates an ATS-friendly single-column LaTeX resume from one fixed template, provides a live CodeMirror 6 LaTeX editor on the left and a debounced PDF preview on the right, and exports compiled PDFs or `.tex` files.

## Features

- **Welcome & Guided Wizard (Step 0–7 + Review):**
  - Personal Details (header with validation for email, phone with `+country code`, and URLs)
  - Professional Summary with live word counter (40–80 word recommendation)
  - Skills with Enter/comma tag input and optional category grouping
  - Work Experience, Projects, Education, and Certificates (repeatable entries, bullet reordering, action-verb tip, optional field skipping)
  - Review screen summarizing every section with quick Edit links and validation badges
  - Automatic `localStorage` persistence across page refreshes
- **Live Split-View Workspace:**
  - **Left panel:** CodeMirror 6 editor with LaTeX syntax highlighting, line numbers, inline error diagnostics, clickable compilation error panel (jumps straight to the offending line), and raw log toggle
  - **Right panel:** Live A4 PDF preview updating after a 500 ms debounce
  - Resizable divider on desktop, automatic Editor/Preview tabs on narrow screens (`<= 900px`)
  - Toolbar actions: **Edit details**, **Regenerate from form** (with overwrite warning if manual edits exist), **Copy LaTeX**, **Export LaTeX**, **Export PDF**
- **Strict ATS LaTeX Generator (`src/lib/latex.ts`):**
  - Single fixed T1-font template (`mathptmx`, `enumitem`, `titlesec`, `ragged2e`, `hyperref`, `geometry`)
  - Single-pass escaping for `\ & % $ # _ { } ~ ^` in text and `% #` (plus braces/backslashes) inside `\href`
  - Empty optional fields and their separators (`|`) are omitted automatically
  - Empty sections render comment placeholders visible in the editor only (hidden from the PDF)
  - Dates formatted as `Mon YYYY`, or `Present` when `current` is true

## Project Structure

```text
├── server/
│   ├── compileLatex.js         # Shared pdflatex runner + log error parser
│   └── index.js                # Standalone Express server (POST /api/compile)
├── src/
│   ├── components/
│   │   ├── shared/
│   │   │   ├── BulletEditor.tsx
│   │   │   ├── ConfirmModal.tsx
│   │   │   └── TagInput.tsx
│   │   ├── wizard/
│   │   │   ├── CertificatesStep.tsx
│   │   │   ├── EducationStep.tsx
│   │   │   ├── ExperienceStep.tsx
│   │   │   ├── PersonalStep.tsx
│   │   │   ├── ProjectsStep.tsx
│   │   │   ├── ReviewStep.tsx
│   │   │   ├── SkillsStep.tsx
│   │   │   ├── SummaryStep.tsx
│   │   │   └── WizardShell.tsx
│   │   ├── workspace/
│   │   │   ├── LatexEditor.tsx
│   │   │   ├── PdfPreview.tsx
│   │   │   ├── Toolbar.tsx
│   │   │   └── Workspace.tsx
│   │   └── WelcomeScreen.tsx
│   ├── lib/
│   │   ├── compile.ts          # Switchable backend / SwiftLaTeX WASM compiler
│   │   ├── latex.test.ts       # Vitest unit tests (escaping, generator, log parser)
│   │   ├── latex.ts            # Template generator, escaping, date & filename helpers
│   │   ├── latexLogParser.ts   # Structured TeX log parser
│   │   └── validation.ts       # Field validators and word counter
│   ├── state/
│   │   └── resumeStore.tsx     # React Context store + localStorage persistence
│   ├── types/
│   │   └── resume.ts           # TypeScript types matching the canonical resume shape
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts              # Includes dev middleware for POST /api/compile
```

## Setup & Scripts

### Prerequisites
- Node.js 18+
- **TeX Live (`pdflatex`)** installed locally when using the default `backend` compiler mode (with `geometry`, `mathptmx`, `hyperref`, `enumitem`, `titlesec`, and `ragged2e`).

### Install & Run

```bash
npm install
npm run dev
```

`npm run dev` starts Vite **with a built-in `/api/compile` middleware** powered by `server/compileLatex.js`, so live PDF compilation works out of the box with no extra terminal needed.

### Other Commands

```bash
npm test          # Run Vitest unit tests for LaTeX escaping, generator, and log parser
npm run typecheck # Run TypeScript type checking (tsc --noEmit)
npm run build     # Build production frontend bundle to dist/
npm run server    # Start standalone Express compiler server on port 3001
npm run lint      # Lint codebase with oxlint
```

## Switching Between Backend and In-Browser (WASM) PDF Compilers

Copy `.env.example` to `.env` and configure `VITE_PDF_COMPILER`:

### Option 1: Backend `pdflatex` (Default — Recommended for Reliability & Offline Use)

```env
VITE_PDF_COMPILER=backend
VITE_API_BASE_URL=
```

- **Trade-offs:** Fast native compilation (~300–800 ms), 100% package compatibility, zero multi-MB browser downloads, and works offline. Requires TeX Live installed on the machine running `vite dev` or `npm run server`.
- **Standalone / production backend:** Run `npm run server` (port `3001`) and set `VITE_API_BASE_URL=http://localhost:3001` (or put `/api/compile` behind a reverse proxy).
- **Security note:** `server/compileLatex.js` invokes `pdflatex` with `-no-shell-escape`, a 15 s timeout, a 200 KB input cap, and isolated temp directories cleaned up after each run. For public multi-tenant hosting, run the compiler inside an isolated container/sandbox.

### Option 2: In-Browser SwiftLaTeX WebAssembly (Serverless)

```env
VITE_PDF_COMPILER=wasm
# Optional: self-hosted PdfTeXEngine.js path
# VITE_SWIFTLATEX_URL=https://cdn.jsdelivr.net/npm/swiftlatex@0.1.3/PdfTeXEngine.js
```

- **Trade-offs:** Zero backend needed for static hosting. However, it requires downloading a large WASM engine and fetching TeX packages at runtime from a CDN, resulting in slower initial startup and potential failures offline or behind restrictive firewalls.

Restart the Vite dev server (or rebuild) after changing `.env` values.

## Deploying to Vercel

Vercel serverless functions cannot bundle a full TeX Live install, so this repo includes a serverless proxy at `api/compile.js` (configured via `vercel.json`) that serves `POST /api/compile` on Vercel automatically:

- **Default:** Proxies server-to-server (avoiding CORS) to [LaTeX-on-HTTP](https://github.com/YtoTech/latex-on-http) (`https://latex.ytotech.com/builds/sync`) running `pdflatex`.
- **Custom compiler (optional):** Set the `LATEX_API_URL` environment variable in Vercel Project Settings to point to your own self-hosted LaTeX-on-HTTP instance.
- **Local development:** `npm run dev` continues to use your fast native local `pdflatex` via Vite's built-in `/api/compile` middleware.

## Testing

```bash
npm test
```

The test suite in `src/lib/latex.test.ts` covers:
- Escaping all 10 LaTeX special characters (`\ & % $ # _ { } ~ ^`) without double-escaping
- URL escaping (`%`, `#`) and human-readable URL display formatting
- Date formatting (`YYYY-MM` → `Mon YYYY` and `current: true` → `Present`)
- Filename sanitization (`FullName_Resume.pdf` / `.tex`)
- Omitting empty optional fields and separators (`|`)
- Comment-only placeholders for empty sections (no `\section*` rendered in PDF)
- Repeating blocks, exact ATS section headings, and `\vspace` spacing
- LaTeX log error extraction with line numbers

## SEO & Sitemap Maintenance

- Metadata, canonical URL, Open Graph/Twitter cards, `WebApplication` JSON-LD, and `FAQPage` JSON-LD live in [index.html](index.html).
- Crawler files live in `public/robots.txt`, `public/sitemap.xml`, `public/og-image.png` (1200×630), and `public/favicon.svg`.
- **When you update the site:** edit the `<lastmod>` date (format `YYYY-MM-DD`) inside `public/sitemap.xml` before deploying so search engines know to re-crawl the latest version.
