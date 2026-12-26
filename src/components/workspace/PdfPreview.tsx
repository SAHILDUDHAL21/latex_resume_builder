import { AlertCircle, FileText, Loader2 } from 'lucide-react';

interface PdfPreviewProps {
  pdfUrl: string | null;
  isCompiling: boolean;
  compileErrorCount: number;
  lastDurationMs: number | null;
  hasCompiledOnce: boolean;
}

export function PdfPreview({
  pdfUrl,
  isCompiling,
  compileErrorCount,
  lastDurationMs,
  hasCompiledOnce,
}: PdfPreviewProps) {
  return (
    <>
      <div className="pane-header pane-header-light">
        <span>Live PDF Preview (A4)</span>
        <span>
          {isCompiling
            ? 'Compiling…'
            : compileErrorCount > 0
              ? 'Compilation failed'
              : lastDurationMs !== null
                ? `Compiled in ${lastDurationMs} ms`
                : 'Ready'}
        </span>
      </div>

      <div className="preview-stage">
        {isCompiling && (
          <div className="preview-status-overlay" role="status" aria-live="polite">
            <Loader2 size={14} className="spin" aria-hidden="true" />
            Compiling LaTeX…
          </div>
        )}

        {pdfUrl ? (
          <iframe
            className="preview-iframe"
            src={`${pdfUrl}#view=FitH&toolbar=0&navpanes=0`}
            title="Compiled resume PDF preview"
          />
        ) : compileErrorCount > 0 ? (
          <div className="preview-empty">
            <AlertCircle size={32} color="var(--danger)" aria-hidden="true" />
            <h3>Unable to render PDF</h3>
            <p>
              Fix the LaTeX error shown below the editor on the left, and the preview will
              automatically recompile. You can still export your <code>.tex</code> file.
            </p>
          </div>
        ) : !hasCompiledOnce ? (
          <div className="preview-empty">
            <FileText size={32} color="var(--text-muted)" aria-hidden="true" />
            <h3>Preparing preview…</h3>
            <p>Your resume will compile automatically after a short pause.</p>
          </div>
        ) : (
          <div className="preview-empty">
            <FileText size={32} color="var(--text-muted)" aria-hidden="true" />
            <h3>No PDF available</h3>
            <p>Make a change or click Regenerate to trigger a fresh compilation.</p>
          </div>
        )}
      </div>
    </>
  );
}
