import type { LatexCompileError } from '../types/resume';

/**
 * Parses a pdflatex/SwiftLaTeX compilation log into structured errors
 * with 1-indexed source line numbers when available.
 */
export function parseLatexLog(log: string): LatexCompileError[] {
  if (!log) return [];

  const errors: LatexCompileError[] = [];
  const lines = log.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    // Standard TeX error line starts with "! "
    if (line.startsWith('! ')) {
      const message = line.slice(2).trim();
      let lineNumber: number | null = null;
      const detailParts: string[] = [];

      // Look ahead for the associated line reference "l.123 ..."
      for (let j = i + 1; j < Math.min(i + 8, lines.length); j += 1) {
        const nextLine = lines[j];
        if (nextLine.startsWith('! ')) break;

        const lineMatch = /^l\.(\d+)\s*(.*)$/.exec(nextLine);
        if (lineMatch) {
          lineNumber = Number(lineMatch[1]);
          if (lineMatch[2]) {
            detailParts.push(lineMatch[2].trim());
          }
          break;
        }
        if (nextLine.trim()) {
          detailParts.push(nextLine.trim());
        }
      }

      errors.push({
        line: lineNumber,
        message: message || 'LaTeX compilation error',
        detail: detailParts.slice(0, 2).join(' ') || undefined,
      });
      continue;
    }

    // File-line-error style: ./resume.tex:42: Undefined control sequence.
    const fileLineMatch = /^[^:\s]+\.tex:(\d+):\s*(.+)$/.exec(line);
    if (fileLineMatch) {
      errors.push({
        line: Number(fileLineMatch[1]),
        message: fileLineMatch[2].trim(),
      });
    }
  }

  // Deduplicate identical (line, message) pairs
  const seen = new Set<string>();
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
