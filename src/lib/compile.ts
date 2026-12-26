import type { CompileResult } from '../types/resume';
import { parseLatexLog } from './latexLogParser';

/**
 * PDF Compilation Strategy Trade-offs
 * -----------------------------------
 * 1. Backend `pdflatex` (default here: `VITE_PDF_COMPILER=backend`):
 *    - Pros: Fast native TeX Live compilation (~300–800 ms), 100% package
 *      compatibility (mathptmx, enumitem, titlesec, ragged2e, hyperref),
 *      zero multi-MB WASM downloads, works offline when TeX Live is installed,
 *      and matches Overleaf/desktop `pdflatex` output identically.
 *    - Cons: Requires a backend process (included via Vite dev middleware and
 *      standalone Express server in `server/index.js`) with TeX Live installed.
 *
 * 2. In-browser SwiftLaTeX WebAssembly (`VITE_PDF_COMPILER=wasm`):
 *    - Pros: Fully serverless static hosting — no backend required.
 *    - Cons: Large initial WASM binary download (~15+ MB) and runtime package
 *      fetches from a TeX Live mirror CDN; slower cold starts and potential
 *      failures offline or behind strict firewalls/CORS policies.
 *
 * Switch modes via `.env`:
 *   VITE_PDF_COMPILER=backend   (or `wasm`)
 *   VITE_API_BASE_URL=          (optional override, e.g. http://localhost:3001)
 */

export type CompilerMode = 'backend' | 'wasm';

export function getCompilerMode(): CompilerMode {
  const raw = (import.meta.env.VITE_PDF_COMPILER ?? 'backend').toLowerCase();
  return raw === 'wasm' ? 'wasm' : 'backend';
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

interface BackendCompileResponse {
  ok: boolean;
  pdfBase64?: string;
  errors?: Array<{ line: number | null; message: string; detail?: string }>;
  log?: string;
  durationMs?: number;
}

async function compileViaBackend(
  tex: string,
  signal?: AbortSignal,
): Promise<CompileResult> {
  const startedAt = performance.now();
  const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
  const endpoint = `${baseUrl}/api/compile`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tex }),
      signal,
    });

    
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      const text = (await response.text()).trim();
      const preview = text ? text.slice(0, 140) : `HTTP ${response.status} ${response.statusText}`;
      return {
        ok: false,
        errors: [
          {
            line: null,
            message: `LaTeX compiler endpoint (${endpoint}) returned a non-JSON response (${response.status}): ${preview}`,
          },
        ],
        log: text,
        compiler: 'backend',
        durationMs: Math.round(performance.now() - startedAt),
      };
    }

    const data = (await response.json()) as BackendCompileResponse;
    const durationMs = data.durationMs ?? Math.round(performance.now() - startedAt);
    const log = data.log ?? '';

    if (!response.ok || !data.ok || !data.pdfBase64) {
      const errors =
        data.errors && data.errors.length > 0 ? data.errors : parseLatexLog(log);
      return {
        ok: false,
        errors:
          errors.length > 0
            ? errors
            : [{ line: null, message: 'Compilation failed on backend compiler.' }],
        log,
        compiler: 'backend',
        durationMs,
      };
    }

    return {
      ok: true,
      pdfBytes: base64ToUint8Array(data.pdfBase64),
      errors: [],
      log,
      compiler: 'backend',
      durationMs,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return {
      ok: false,
      errors: [
        {
          line: null,
          message:
            err instanceof Error
              ? `Could not reach LaTeX compiler endpoint (${endpoint}): ${err.message}`
              : 'Could not reach LaTeX compiler endpoint.',
        },
      ],
      log: '',
      compiler: 'backend',
      durationMs: Math.round(performance.now() - startedAt),
    };
  }
}

interface SwiftLatexEngine {
  isReady(): boolean;
  loadEngine(): Promise<void>;
  setEngineMainFile(name: string): void;
  writeMemFSFile(name: string, content: string | Uint8Array): void;
  compileLaTeX(): Promise<{ pdf?: Uint8Array; log?: string; status?: number }>;
}

declare global {
  interface Window {
    PdfTeXEngine?: new () => SwiftLatexEngine;
  }
}

let swiftEnginePromise: Promise<SwiftLatexEngine> | null = null;

async function getSwiftLatexEngine(): Promise<SwiftLatexEngine> {
  if (!swiftEnginePromise) {
    swiftEnginePromise = (async () => {
      if (!window.PdfTeXEngine) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src =
            import.meta.env.VITE_SWIFTLATEX_URL ??
            'https://cdn.jsdelivr.net/npm/swiftlatex@0.1.3/PdfTeXEngine.js';
          script.async = true;
          script.onload = () => resolve();
          script.onerror = () =>
            reject(
              new Error(
                'Failed to load SwiftLaTeX PdfTeXEngine.js. Check network access or host SwiftLaTeX assets in /public.',
              ),
            );
          document.head.appendChild(script);
        });
      }
      if (!window.PdfTeXEngine) {
        throw new Error('SwiftLaTeX PdfTeXEngine constructor was not found after script load.');
      }
      const engine = new window.PdfTeXEngine();
      await engine.loadEngine();
      return engine;
    })();
  }
  return swiftEnginePromise;
}

async function compileViaWasm(tex: string): Promise<CompileResult> {
  const startedAt = performance.now();
  try {
    const engine = await getSwiftLatexEngine();
    engine.writeMemFSFile('main.tex', tex);
    engine.setEngineMainFile('main.tex');
    const result = await engine.compileLaTeX();
    const log = result.log ?? '';
    const durationMs = Math.round(performance.now() - startedAt);

    if (!result.pdf || result.pdf.length === 0) {
      const errors = parseLatexLog(log);
      return {
        ok: false,
        errors:
          errors.length > 0
            ? errors
            : [{ line: null, message: 'SwiftLaTeX failed to produce a PDF.' }],
        log,
        compiler: 'wasm',
        durationMs,
      };
    }

    return {
      ok: true,
      pdfBytes: result.pdf,
      errors: [],
      log,
      compiler: 'wasm',
      durationMs,
    };
  } catch (err) {
    swiftEnginePromise = null;
    return {
      ok: false,
      errors: [
        {
          line: null,
          message:
            err instanceof Error
              ? err.message
              : 'In-browser SwiftLaTeX compilation failed.',
        },
      ],
      log: '',
      compiler: 'wasm',
      durationMs: Math.round(performance.now() - startedAt),
    };
  }
}

export async function compileLatex(
  tex: string,
  options?: { mode?: CompilerMode; signal?: AbortSignal },
): Promise<CompileResult> {
  const mode = options?.mode ?? getCompilerMode();
  if (mode === 'wasm') {
    return compileViaWasm(tex);
  }
  return compileViaBackend(tex, options?.signal);
}
