const DEFAULT_LATEX_API_URL = 'https://latex.ytotech.com/builds/sync';
const MAX_TEX_BYTES = 200_000;
const FETCH_TIMEOUT_MS = 25_000;

/**
 * Extracts structured LaTeX errors (message + 1-indexed line number)
 * from pdflatex / TeX Live logs.
 */
function parsePdflatexLog(log) {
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

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return JSON.parse(raw || '{}');
}

/**
 * Vercel Serverless Function: POST /api/compile
 *
 * Vercel functions cannot bundle a full TeX Live install, so this endpoint
 * proxies server-to-server to a LaTeX-on-HTTP service (`latex.ytotech.com`
 * by default, overridable via `LATEX_API_URL`) and returns the same JSON
 * contract as `server/compileLatex.js`.
 */
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({
      ok: false,
      errors: [{ line: null, message: 'Method not allowed. Use POST /api/compile.' }],
      log: '',
      durationMs: 0,
    });
    return;
  }

  const startedAt = Date.now();
  let tex = '';

  try {
    const body = await readJsonBody(req);
    tex = body?.tex;
  } catch {
    res.status(400).json({
      ok: false,
      errors: [{ line: null, message: 'Invalid JSON request body.' }],
      log: '',
      durationMs: Date.now() - startedAt,
    });
    return;
  }

  if (typeof tex !== 'string' || !tex.trim()) {
    res.status(400).json({
      ok: false,
      errors: [{ line: null, message: 'LaTeX source is empty.' }],
      log: '',
      durationMs: Date.now() - startedAt,
    });
    return;
  }

  if (Buffer.byteLength(tex, 'utf8') > MAX_TEX_BYTES) {
    res.status(413).json({
      ok: false,
      errors: [{ line: null, message: 'LaTeX source exceeds 200 KB limit.' }],
      log: '',
      durationMs: Date.now() - startedAt,
    });
    return;
  }

  const apiUrl = (process.env.LATEX_API_URL || DEFAULT_LATEX_API_URL).trim();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const upstream = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        compiler: 'pdflatex',
        resources: [{ main: true, content: tex }],
      }),
      signal: controller.signal,
    });

    const contentType = upstream.headers.get('content-type') || '';
    const durationMs = Date.now() - startedAt;

    if (upstream.ok && contentType.includes('application/pdf')) {
      const pdfBuffer = Buffer.from(await upstream.arrayBuffer());
      if (pdfBuffer.length === 0) {
        res.status(422).json({
          ok: false,
          errors: [
            {
              line: null,
              message:
                'The LaTeX document produced no pages of output. Add resume content before compiling.',
            },
          ],
          log: '',
          durationMs,
        });
        return;
      }

      res.status(200).json({
        ok: true,
        pdfBase64: pdfBuffer.toString('base64'),
        errors: [],
        log: '',
        durationMs,
      });
      return;
    }

    // Parse upstream LaTeX-on-HTTP JSON error log when available
    if (contentType.includes('application/json')) {
      const payload = await upstream.json();
      const logFiles = payload?.log_files || {};
      const logText = Object.values(logFiles)
        .filter((value) => typeof value === 'string')
        .join('\n');
      const parsedErrors = parsePdflatexLog(logText);

      res.status(422).json({
        ok: false,
        errors:
          parsedErrors.length > 0
            ? parsedErrors
            : [
                {
                  line: null,
                  message:
                    payload?.error ||
                    'LaTeX compilation failed on the remote compiler.',
                },
              ],
        log: logText,
        durationMs,
      });
      return;
    }

    const fallbackText = (await upstream.text()).slice(0, 400);
    res.status(502).json({
      ok: false,
      errors: [
        {
          line: null,
          message: `Upstream LaTeX compiler returned HTTP ${upstream.status}: ${
            fallbackText || upstream.statusText
          }`,
        },
      ],
      log: fallbackText,
      durationMs,
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    res.status(isAbort ? 504 : 502).json({
      ok: false,
      errors: [
        {
          line: null,
          message: isAbort
            ? `LaTeX compilation timed out after ${FETCH_TIMEOUT_MS / 1000}s.`
            : `Could not reach upstream LaTeX compiler: ${
                err instanceof Error ? err.message : 'Unknown network error'
              }`,
        },
      ],
      log: '',
      durationMs: Date.now() - startedAt,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
