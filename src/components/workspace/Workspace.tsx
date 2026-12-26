import { Code2, Eye } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { compileLatex, getCompilerMode } from '../../lib/compile';
import {
  getLatexFontSize,
  getResumeFilename,
  setLatexFontSize,
} from '../../lib/latex';
import { useResumeStore } from '../../state/resumeStore';
import type { LatexCompileError } from '../../types/resume';
import { ConfirmModal } from '../shared/ConfirmModal';
import { ExportSuccessModal } from './ExportSuccessModal';
import { LatexEditor } from './LatexEditor';
import { PdfPreview } from './PdfPreview';
import { Toolbar } from './Toolbar';

const COMPILE_DEBOUNCE_MS = 500;

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Workspace() {
  const {
    resume,
    latexCode,
    setLatexCode,
    isEditorDirty,
    regenerateFromForm,
    setView,
  } = useResumeStore();

  const compilerMode = getCompilerMode();
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);
  const [errors, setErrors] = useState<LatexCompileError[]>([]);
  const [rawLog, setRawLog] = useState('');
  const [lastDurationMs, setLastDurationMs] = useState<number | null>(null);
  const [hasCompiledOnce, setHasCompiledOnce] = useState(false);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const [exportedFilename, setExportedFilename] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('editor');

  // Resizable split pane percentage (left editor pane width)
  const [splitPercent, setSplitPercent] = useState(48);
  const [isDragging, setIsDragging] = useState(false);
  const splitContainerRef = useRef<HTMLDivElement>(null);

  const pdfUrl = useMemo(() => {
    if (!pdfBytes) return null;
    const copy = new Uint8Array(pdfBytes);
    return URL.createObjectURL(new Blob([copy], { type: 'application/pdf' }));
  }, [pdfBytes]);

  // Revoke object URL whenever a new PDF replaces it or on unmount
  useEffect(() => {
    if (!pdfUrl) return;
    return () => {
      URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  // Debounced live compilation (500 ms)
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsCompiling(true);
      try {
        const result = await compileLatex(latexCode, {
          mode: compilerMode,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        setHasCompiledOnce(true);
        setLastDurationMs(result.durationMs);
        setRawLog(result.log);

        if (result.ok && result.pdfBytes) {
          setPdfBytes(result.pdfBytes);
          setErrors([]);
        } else {
          setPdfBytes(null);
          setErrors(result.errors);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setHasCompiledOnce(true);
        setPdfBytes(null);
        setErrors([
          {
            line: null,
            message: err instanceof Error ? err.message : 'Unexpected compilation error.',
          },
        ]);
      } finally {
        if (!controller.signal.aborted) {
          setIsCompiling(false);
        }
      }
    }, COMPILE_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [latexCode, compilerMode]);

  // Split divider drag handlers
  const handleDividerMouseDown = useCallback((event: ReactMouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const handleMove = (event: MouseEvent) => {
      const container = splitContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const next = ((event.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.min(72, Math.max(28, next)));
    };
    const handleUp = () => setIsDragging(false);

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isDragging]);

  const handleRegenerateClick = () => {
    if (isEditorDirty) {
      setConfirmRegenerate(true);
    } else {
      regenerateFromForm();
    }
  };

  const handleExportPdf = () => {
    if (!pdfBytes || errors.length > 0) return;
    const copy = new Uint8Array(pdfBytes);
    const filename = getResumeFilename(resume.personal.name, 'pdf');
    downloadBlob(new Blob([copy], { type: 'application/pdf' }), filename);
    setExportedFilename(filename);
  };

  const handleExportTex = () => {
    const filename = getResumeFilename(resume.personal.name, 'tex');
    downloadBlob(new Blob([latexCode], { type: 'text/plain;charset=utf-8' }), filename);
    setExportedFilename(filename);
  };

  const handleCopyTex = async () => {
    await navigator.clipboard.writeText(latexCode);
  };

  const canExportPdf = Boolean(pdfBytes) && errors.length === 0 && !isCompiling;
  const fontSize = getLatexFontSize(latexCode);

  const handleDecreaseFontSize = () => {
    const next = setLatexFontSize(latexCode, fontSize - 1);
    if (next !== latexCode) setLatexCode(next);
  };

  const handleIncreaseFontSize = () => {
    const next = setLatexFontSize(latexCode, fontSize + 1);
    if (next !== latexCode) setLatexCode(next);
  };

  return (
    <div className="workspace-shell">
      <Toolbar
        isEditorDirty={isEditorDirty}
        canExportPdf={canExportPdf}
        compilerMode={compilerMode}
        fontSize={fontSize}
        onDecreaseFontSize={handleDecreaseFontSize}
        onIncreaseFontSize={handleIncreaseFontSize}
        onEditDetails={() => setView('wizard')}
        onRegenerate={handleRegenerateClick}
        onExportPdf={handleExportPdf}
        onExportTex={handleExportTex}
        onCopyTex={handleCopyTex}
      />

      <div className="mobile-tabs" role="tablist" aria-label="Workspace view">
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'editor'}
          className={`mobile-tab ${mobileTab === 'editor' ? 'active' : ''}`}
          onClick={() => setMobileTab('editor')}
        >
          <Code2 size={15} aria-hidden="true" />
          LaTeX Editor
          {errors.length > 0 ? ` (${errors.length})` : ''}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'preview'}
          className={`mobile-tab ${mobileTab === 'preview' ? 'active' : ''}`}
          onClick={() => setMobileTab('preview')}
        >
          <Eye size={15} aria-hidden="true" />
          PDF Preview
        </button>
      </div>

      <div className="split-panes" ref={splitContainerRef}>
        <section
          className={`pane-editor ${mobileTab !== 'editor' ? 'pane-hidden-mobile' : ''}`}
          style={{ width: `${splitPercent}%` }}
          aria-label="LaTeX editor panel"
        >
          <LatexEditor
            value={latexCode}
            onChange={setLatexCode}
            errors={errors}
            rawLog={rawLog}
          />
        </section>

        <div
          className={`split-divider ${isDragging ? 'dragging' : ''}`}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize editor and preview panes"
          onMouseDown={handleDividerMouseDown}
        />

        <section
          className={`pane-preview ${mobileTab !== 'preview' ? 'pane-hidden-mobile' : ''}`}
          style={{ width: `${100 - splitPercent}%` }}
          aria-label="PDF preview panel"
        >
          <PdfPreview
            pdfUrl={pdfUrl}
            isCompiling={isCompiling}
            compileErrorCount={errors.length}
            lastDurationMs={lastDurationMs}
            hasCompiledOnce={hasCompiledOnce}
          />
        </section>
      </div>

      <ConfirmModal
        open={confirmRegenerate}
        title="Overwrite manual LaTeX edits?"
        description="Regenerating from the form will replace your manual edits in the editor with freshly generated LaTeX from the template."
        confirmLabel="Overwrite editor"
        cancelLabel="Cancel"
        onConfirm={() => {
          setConfirmRegenerate(false);
          regenerateFromForm();
        }}
        onCancel={() => setConfirmRegenerate(false)}
      />

      <ExportSuccessModal
        open={Boolean(exportedFilename)}
        filename={exportedFilename}
        onClose={() => setExportedFilename(null)}
      />
    </div>
  );
}
