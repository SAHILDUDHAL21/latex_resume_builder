import { indentWithTab } from '@codemirror/commands';
import { StreamLanguage } from '@codemirror/language';
import { stex } from '@codemirror/legacy-modes/mode/stex';
import { forceLinting, linter, type Diagnostic } from '@codemirror/lint';
import { Annotation, EditorState } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView, keymap } from '@codemirror/view';
import { basicSetup } from 'codemirror';
import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { LatexCompileError } from '../../types/resume';

const externalSyncAnnotation = Annotation.define<boolean>();

interface LatexEditorProps {
  value: string;
  onChange: (next: string) => void;
  errors: LatexCompileError[];
  rawLog: string;
}

export function LatexEditor({ value, onChange, errors, rawLog }: LatexEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const errorsRef = useRef(errors);
  const [showRawLog, setShowRawLog] = useState(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    errorsRef.current = errors;
    if (viewRef.current) {
      forceLinting(viewRef.current);
    }
  }, [errors]);

  useEffect(() => {
    if (!hostRef.current) return;

    const latexLinter = linter((view): Diagnostic[] => {
      const diagnostics: Diagnostic[] = [];
      for (const err of errorsRef.current) {
        if (!err.line || err.line < 1 || err.line > view.state.doc.lines) continue;
        const lineInfo = view.state.doc.line(err.line);
        diagnostics.push({
          from: lineInfo.from,
          to: Math.max(lineInfo.from, lineInfo.to),
          severity: 'error',
          message: err.message,
        });
      }
      return diagnostics;
    });

    const state = EditorState.create({
      doc: value,
      extensions: [
        basicSetup,
        keymap.of([indentWithTab]),
        StreamLanguage.define(stex),
        oneDark,
        latexLinter,
        EditorView.lineWrapping,
        EditorView.updateListener.of((update) => {
          if (!update.docChanged) return;
          const isExternal = update.transactions.some((tr) =>
            tr.annotation(externalSyncAnnotation),
          );
          if (!isExternal) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
        EditorView.theme({
          '&': { height: '100%' },
          '.cm-content': { padding: '10px 0' },
        }),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Mount editor once; external updates are synchronized below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Synchronize external value updates (e.g., Regenerate from form)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
        annotations: externalSyncAnnotation.of(true),
      });
    }
  }, [value]);

  const jumpToLine = (lineNumber: number | null) => {
    const view = viewRef.current;
    if (!view || !lineNumber || lineNumber < 1) return;
    const safeLine = Math.min(lineNumber, view.state.doc.lines);
    const lineInfo = view.state.doc.line(safeLine);
    view.dispatch({
      selection: { anchor: lineInfo.from },
      scrollIntoView: true,
    });
    view.focus();
  };

  return (
    <>
      <div className="pane-header pane-header-dark">
        <span>resume.tex</span>
        <span style={{ opacity: 0.75, fontWeight: 400 }}>
          {value.split('\n').length} lines
        </span>
      </div>

      <div ref={hostRef} className="editor-container" aria-label="LaTeX source editor" />

      {errors.length > 0 && (
        <div className="editor-error-panel" role="alert" aria-live="polite">
          <div className="editor-error-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <AlertTriangle size={14} aria-hidden="true" />
              {errors.length} compilation {errors.length === 1 ? 'error' : 'errors'}
            </span>
            {rawLog && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ color: '#fca5a5', padding: '0.15rem 0.45rem' }}
                onClick={() => setShowRawLog((prev) => !prev)}
              >
                {showRawLog ? 'Hide log' : 'Show log'}
                {showRawLog ? (
                  <ChevronDown size={13} aria-hidden="true" />
                ) : (
                  <ChevronUp size={13} aria-hidden="true" />
                )}
              </button>
            )}
          </div>

          {errors.map((err, idx) => (
            <button
              key={`${err.line ?? 'x'}-${idx}`}
              type="button"
              className="editor-error-item"
              onClick={() => jumpToLine(err.line)}
              disabled={!err.line}
              title={err.line ? `Jump to line ${err.line}` : undefined}
            >
              {err.line ? (
                <span className="error-line-badge">Line {err.line}</span>
              ) : (
                <span className="error-line-badge" style={{ background: '#57534e' }}>
                  Error
                </span>
              )}
              <span>
                <span>{err.message}</span>
                {err.detail && <span className="error-detail">{err.detail}</span>}
              </span>
            </button>
          ))}

          {showRawLog && rawLog && <pre className="raw-log">{rawLog}</pre>}
        </div>
      )}
    </>
  );
}
