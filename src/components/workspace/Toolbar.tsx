import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileCode2,
  Minus,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { useState } from 'react';
import type { CompilerMode } from '../../lib/compile';
import { MAX_FONT_SIZE, MIN_FONT_SIZE } from '../../lib/latex';

interface ToolbarProps {
  isEditorDirty: boolean;
  canExportPdf: boolean;
  compilerMode: CompilerMode;
  fontSize: number;
  onDecreaseFontSize: () => void;
  onIncreaseFontSize: () => void;
  onEditDetails: () => void;
  onRegenerate: () => void;
  onExportPdf: () => void;
  onExportTex: () => void;
  onCopyTex: () => Promise<void>;
}

export function Toolbar({
  isEditorDirty,
  canExportPdf,
  compilerMode,
  fontSize,
  onDecreaseFontSize,
  onIncreaseFontSize,
  onEditDetails,
  onRegenerate,
  onExportPdf,
  onExportTex,
  onCopyTex,
}: ToolbarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await onCopyTex();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <header className="toolbar">
      <div className="toolbar-left">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onEditDetails}
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Edit details
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onRegenerate}
        >
          <RefreshCw size={14} aria-hidden="true" />
          Regenerate from form
        </button>

        {isEditorDirty && (
          <span className="dirty-pill" title="The editor contains manual edits">
            Manual edits
          </span>
        )}

        <span
          className="compiler-pill"
          title="Set VITE_PDF_COMPILER=backend|wasm in .env to switch compilers"
        >
          {compilerMode === 'wasm' ? 'SwiftLaTeX WASM' : 'pdflatex backend'}
        </span>
      </div>

      <div className="toolbar-right">
        <div
          className="font-size-control"
          role="group"
          aria-label="Resume font size"
          title="Adjust resume font size (10pt–12pt)"
        >
          <button
            type="button"
            className="font-size-btn"
            onClick={onDecreaseFontSize}
            disabled={fontSize <= MIN_FONT_SIZE}
            aria-label="Decrease resume font size"
            title="Decrease font size"
          >
            <Minus size={13} aria-hidden="true" />
          </button>
          <span className="font-size-value" aria-live="polite">
            {fontSize}pt
          </span>
          <button
            type="button"
            className="font-size-btn"
            onClick={onIncreaseFontSize}
            disabled={fontSize >= MAX_FONT_SIZE}
            aria-label="Increase resume font size"
            title="Increase font size"
          >
            <Plus size={13} aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={handleCopy}
          title="Copy current LaTeX source"
        >
          {copied ? (
            <>
              <Check size={14} aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy size={14} aria-hidden="true" />
              Copy LaTeX
            </>
          )}
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onExportTex}
        >
          <FileCode2 size={14} aria-hidden="true" />
          Export LaTeX
        </button>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onExportPdf}
          disabled={!canExportPdf}
          title={
            canExportPdf
              ? 'Download compiled PDF'
              : 'Fix compilation errors to enable PDF export'
          }
        >
          <Download size={14} aria-hidden="true" />
          Export PDF
        </button>
      </div>
    </header>
  );
}
