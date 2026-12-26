import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const MAX_TEX_BYTES = 200_000;
const COMPILE_TIMEOUT_MS = 15_000;

/**
 * Extracts structured LaTeX errors (message + line number) from pdflatex output.
 */
export function parsePdflatexLog(log) {
  if (!log) return [];
  const errors = [];
  const lines = log.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    if (line.startsWith('! ')) {
      const message = line.slice(2).trim();
      let lineNumber = null;
      const detailParts = [];

      for (let j = i + 1; j < Math.min(i + 8, lines.length); j += 1) {
        const nextLine = lines[j];
        if (nextLine.startsWith('! ')) break;

        const lineMatch = /^l\.(\d+)\s*(.*)$/.exec(nextLine);
        if (lineMatch) {
          lineNumber = Number(lineMatch[1]);
          if (lineMatch[2]) detailParts.push(lineMatch[2].trim());
          break;
        }
        if (nextLine.trim()) detailParts.push(nextLine.trim());
      }

      errors.push({
        line: lineNumber,
        message: message || 'LaTeX compilation error',
        detail: detailParts.slice(0, 2).join(' ') || undefined,
      });
      continue;
    }

    const fileLineMatch = /^[^:\s]+\.tex:(\d+):\s*(.+)$/.exec(line);
    if (fileLineMatch) {
      errors.push({
        line: Number(fileLineMatch[1]),
        message: fileLineMatch[2].trim(),
      });
    }
  }

  const seen = new Set();
  const deduped = errors.filter((err) => {
    const key = `${err.line ?? 'none'}::${err.message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const realErrors = deduped.filter(
    (err) => !err.message.startsWith('==> Fatal error occurred'),
  );
  return realErrors.length > 0 ? realErrors : deduped;
}

/**
 * Compiles a LaTeX source string to PDF bytes using local `pdflatex`.
 * Security notes:
 * - Runs with `-no-shell-escape` to block arbitrary command execution.
 * - Uses `-interaction=nonstopmode -halt-on-error` and a strict timeout.
 * - Compiles in an isolated temp directory removed in `finally`.
 * - Note: `-no-shell-escape` does not substitute for OS sandboxing in
 *   untrusted multi-tenant deployments. Run inside a container if exposed publicly.
 */
export async function compileLatexWithPdflatex(texSource) {
  const startedAt = Date.now();

  if (typeof texSource !== 'string' || !texSource.trim()) {
    return {
      ok: false,
      errors: [{ line: null, message: 'LaTeX source is empty.' }],
      log: '',
      durationMs: Date.now() - startedAt,
    };
  }

  if (Buffer.byteLength(texSource, 'utf8') > MAX_TEX_BYTES) {
    return {
      ok: false,
      errors: [{ line: null, message: 'LaTeX source exceeds 200 KB limit.' }],
      log: '',
      durationMs: Date.now() - startedAt,
    };
  }

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'latex-resume-'));
  const texPath = path.join(tempDir, 'resume.tex');
  const pdfPath = path.join(tempDir, 'resume.pdf');
  const logPath = path.join(tempDir, 'resume.log');

  try {
    await fs.writeFile(texPath, texSource, 'utf8');

    const args = [
      '-no-shell-escape',
      '-interaction=nonstopmode',
      '-halt-on-error',
      '-file-line-error',
      '-output-directory',
      tempDir,
      texPath,
    ];

    let stdout = '';
    let stderr = '';
    let runError = null;

    try {
      const result = await execFileAsync('pdflatex', args, {
        cwd: tempDir,
        timeout: COMPILE_TIMEOUT_MS,
        maxBuffer: 4 * 1024 * 1024,
      });
      stdout = result.stdout ?? '';
      stderr = result.stderr ?? '';
    } catch (err) {
      runError = err;
      stdout = err.stdout ?? '';
      stderr = err.stderr ?? '';
    }

    let fileLog = '';
    try {
      fileLog = await fs.readFile(logPath, 'utf8');
    } catch {
      // Log file may not exist if pdflatex itself failed to launch
    }

    const combinedLog = [stdout, stderr, fileLog].filter(Boolean).join('\n');

    if (runError && runError.code === 'ENOENT') {
      return {
        ok: false,
        errors: [
          {
            line: null,
            message:
              'pdflatex was not found on the server PATH. Install TeX Live or switch VITE_PDF_COMPILER=wasm.',
          },
        ],
        log: combinedLog,
        durationMs: Date.now() - startedAt,
      };
    }

    if (runError && runError.killed) {
      return {
        ok: false,
        errors: [
          {
            line: null,
            message: `LaTeX compilation timed out after ${COMPILE_TIMEOUT_MS / 1000}s.`,
          },
        ],
        log: combinedLog,
        durationMs: Date.now() - startedAt,
      };
    }

    const pdfExists = await fs
      .access(pdfPath)
      .then(() => true)
      .catch(() => false);

    if (runError || !pdfExists) {
      const parsedErrors = parsePdflatexLog(stdout + '\n' + fileLog);
      return {
        ok: false,
        errors:
          parsedErrors.length > 0
            ? parsedErrors
            : [
                {
                  line: null,
                  message: 'Compilation failed. Inspect the LaTeX log for details.',
                },
              ],
        log: combinedLog,
        durationMs: Date.now() - startedAt,
      };
    }

    const pdfBuffer = await fs.readFile(pdfPath);
    if (pdfBuffer.length === 0) {
      return {
        ok: false,
        errors: [
          {
            line: null,
            message:
              'The LaTeX document produced no pages of output. Add resume content before compiling.',
          },
        ],
        log: stdout,
        durationMs: Date.now() - startedAt,
      };
    }

    return {
      ok: true,
      pdfBase64: pdfBuffer.toString('base64'),
      errors: [],
      log: stdout,
      durationMs: Date.now() - startedAt,
    };
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
}
