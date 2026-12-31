import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Highlighter,
  PlusCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  EvidenceSpan,
  EvidenceStatus,
  Finding,
  FindingCategory,
  ResponsibilityOwner,
} from '../types/brief';
import { useReviewSession } from '../hooks/useReviewSession';

interface SourceViewerProps {
  originalText: string;
  activeFinding: Finding | null;
  highlightedSpans: EvidenceSpan[];
  onCloseMobile?: () => void;
}

interface TextChunk {
  text: string;
  highlight?: 'confirmed' | 'unclear' | 'conflict' | 'excluded';
  isFirstHighlight?: boolean;
}

function buildHighlightedChunks(
  text: string,
  spans: EvidenceSpan[],
  activeFinding: Finding | null,
): TextChunk[] {
  if (spans.length === 0) return [{ text }];

  const valid = spans
    .filter((s) => s.start >= 0 && s.end <= text.length && s.end > s.start)
    .sort((a, b) => a.start - b.start);

  if (valid.length === 0) return [{ text }];

  // Merge overlapping spans safely
  const merged: EvidenceSpan[] = [];
  for (const s of valid) {
    const prev = merged[merged.length - 1];
    if (prev && s.start <= prev.end) {
      prev.end = Math.max(prev.end, s.end);
      prev.quote = text.slice(prev.start, prev.end);
    } else {
      merged.push({ ...s });
    }
  }

  const tone: TextChunk['highlight'] = activeFinding?.isHeldForConflict
    ? 'conflict'
    : activeFinding?.inclusion === 'excluded'
      ? 'excluded'
      : activeFinding?.status === 'unclear'
        ? 'unclear'
        : 'confirmed';

  const chunks: TextChunk[] = [];
  let cursor = 0;
  merged.forEach((span, idx) => {
    if (span.start > cursor) {
      chunks.push({ text: text.slice(cursor, span.start) });
    }
    chunks.push({
      text: text.slice(span.start, span.end),
      highlight: tone,
      isFirstHighlight: idx === 0,
    });
    cursor = span.end;
  });
  if (cursor < text.length) {
    chunks.push({ text: text.slice(cursor) });
  }
  return chunks;
}

export function SourceViewer({
  originalText,
  activeFinding,
  highlightedSpans,
  onCloseMobile,
}: SourceViewerProps) {
  const { addManualFinding } = useReviewSession();
  const sourceContainerRef = useRef<HTMLDivElement>(null);
  const firstMarkRef = useRef<HTMLElement>(null);

  const [manualOpen, setManualOpen] = useState(false);
  const [manualStart, setManualStart] = useState<number>(0);
  const [manualEnd, setManualEnd] = useState<number>(Math.min(20, originalText.length));
  const [manualTitle, setManualTitle] = useState('');
  const [manualValue, setManualValue] = useState('');
  const [manualStatus, setManualStatus] = useState<EvidenceStatus>('confirmed');
  const [manualCategory, setManualCategory] = useState<FindingCategory>('feature');
  const [manualOwner, setManualOwner] = useState<ResponsibilityOwner>('builder');
  const [manualInclusion, setManualInclusion] = useState<Finding['inclusion']>('included');
  const [manualDeliverable, setManualDeliverable] = useState(true);
  const [manualError, setManualError] = useState<string | null>(null);

  const chunks = useMemo(
    () => buildHighlightedChunks(originalText, highlightedSpans, activeFinding),
    [originalText, highlightedSpans, activeFinding],
  );

  useEffect(() => {
    if (firstMarkRef.current) {
      firstMarkRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeFinding?.id, highlightedSpans.length]);

  const captureBrowserSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !sourceContainerRef.current) return;
    const selectedText = sel.toString();
    if (!selectedText.trim()) return;
    const idx = originalText.indexOf(selectedText);
    if (idx >= 0) {
      setManualStart(idx);
      setManualEnd(idx + selectedText.length);
      setManualTitle(selectedText.slice(0, 48).trim());
      setManualValue(selectedText.trim());
      setManualError(null);
      setManualOpen(true);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualStatus !== 'missing') {
      if (manualEnd <= manualStart || manualStart < 0 || manualEnd > originalText.length) {
        setManualError('Select a valid start and end character range within the original message.');
        return;
      }
    }
    const created = addManualFinding({
      start: manualStart,
      end: manualEnd,
      title: manualTitle || 'Manual finding',
      value: manualValue || originalText.slice(manualStart, manualEnd),
      status: manualStatus,
      category: manualCategory,
      owner: manualOwner,
      inclusion: manualInclusion,
      isDeliverable: manualDeliverable,
    });
    if (!created) {
      setManualError('Could not verify source range for this manual finding.');
      return;
    }
    setManualOpen(false);
    setManualTitle('');
    setManualValue('');
    setManualError(null);
  };

  const previewQuote =
    manualEnd > manualStart && manualStart >= 0 && manualEnd <= originalText.length
      ? originalText.slice(manualStart, manualEnd)
      : '';

  return (
    <div className="surface-card flex flex-col overflow-hidden">
      <div
        className="flex items-center justify-between gap-2 border-b px-4 py-3"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Highlighter className="h-4 w-4 shrink-0" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
              Original Client Request
            </h2>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Immutable plain text · {originalText.length.toLocaleString()} chars
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              captureBrowserSelection();
              setManualOpen((v) => !v);
            }}
            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition hover:opacity-90"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add finding</span>
          </button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close source viewer"
              className="rounded-lg p-1.5 transition hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Rendered strictly as React text nodes — never dangerouslySetInnerHTML */}
      <div
        ref={sourceContainerRef}
        onMouseUp={captureBrowserSelection}
        tabIndex={0}
        aria-label="Immutable original client request text"
        className="max-h-[420px] overflow-y-auto px-4 py-4 text-sm leading-relaxed whitespace-pre-wrap break-words font-normal"
        style={{ color: 'var(--text-primary)', backgroundColor: 'var(--bg-surface)' }}
      >
        {chunks.map((chunk, i) =>
          chunk.highlight ? (
            <mark
              key={i}
              ref={chunk.isFirstHighlight ? firstMarkRef : undefined}
              className={`evidence-${chunk.highlight}`}
            >
              {chunk.text}
            </mark>
          ) : (
            <span key={i}>{chunk.text}</span>
          ),
        )}
      </div>

      {/* Active evidence verification strip */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
      >
        {activeFinding ? (
          activeFinding.status === 'missing' ? (
            <span style={{ color: 'var(--missing-text)' }}>
              <strong>{activeFinding.title}</strong>: Missing decision — no quotation invented.
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--confirmed-text)' }}>
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Evidence verified · chars {activeFinding.sourceStart}–{activeFinding.sourceEnd}
                {activeFinding.secondarySpans && activeFinding.secondarySpans.length > 0
                  ? ` (+${activeFinding.secondarySpans.length} conflict span)`
                  : ''}
              </span>
            </span>
          )
        ) : (
          <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Select any finding to highlight its exact quote, or highlight text to add one manually.</span>
          </span>
        )}
      </div>

      {manualOpen && (
        <form
          onSubmit={handleManualSubmit}
          className="border-t p-4 space-y-3"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-tint)' }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--brand-text)' }}>
              Add Manual Finding (Preserves Original)
            </h3>
            <button
              type="button"
              onClick={() => setManualOpen(false)}
              className="text-xs font-medium underline"
              style={{ color: 'var(--text-muted)' }}
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs font-medium space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <span>Start offset</span>
              <input
                type="number"
                min={0}
                max={originalText.length}
                value={manualStart}
                onChange={(e) => setManualStart(Number(e.target.value))}
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </label>
            <label className="text-xs font-medium space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <span>End offset</span>
              <input
                type="number"
                min={0}
                max={originalText.length}
                value={manualEnd}
                onChange={(e) => setManualEnd(Number(e.target.value))}
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </label>
          </div>

          {manualStatus !== 'missing' && (
            <div
              className="rounded-lg border px-3 py-2 text-xs"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <span className="font-semibold">Quoted passage: </span>
              <span>{previewQuote || '(empty range)'}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2">
            <label className="text-xs font-medium space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <span>Finding title</span>
              <input
                type="text"
                required
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                placeholder="e.g., Custom shipping calculator"
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </label>
            <label className="text-xs font-medium space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <span>Requirement wording</span>
              <input
                type="text"
                value={manualValue}
                onChange={(e) => setManualValue(e.target.value)}
                placeholder="Defaults to the quoted passage"
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs font-medium space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <span>Status</span>
              <select
                value={manualStatus}
                onChange={(e) => setManualStatus(e.target.value as EvidenceStatus)}
                className="w-full rounded-lg border px-2 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="confirmed">Confirmed</option>
                <option value="unclear">Unclear</option>
                <option value="missing">Missing</option>
              </select>
            </label>
            <label className="text-xs font-medium space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <span>Owner</span>
              <select
                value={manualOwner}
                onChange={(e) => setManualOwner(e.target.value as ResponsibilityOwner)}
                className="w-full rounded-lg border px-2 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="builder">Builder</option>
                <option value="client">Client</option>
                <option value="shared">Shared</option>
                <option value="tbd">TBD</option>
              </select>
            </label>
            <label className="text-xs font-medium space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <span>Category</span>
              <select
                value={manualCategory}
                onChange={(e) => setManualCategory(e.target.value as FindingCategory)}
                className="w-full rounded-lg border px-2 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="feature">Feature</option>
                <option value="functional">Functional</option>
                <option value="non_functional">Non-functional</option>
                <option value="technical_constraint">Technical constraint</option>
                <option value="content">Client content</option>
                <option value="exclusion">Exclusion</option>
                <option value="timeline">Timeline</option>
                <option value="budget">Budget</option>
                <option value="acceptance">Acceptance</option>
                <option value="manual">Manual note</option>
              </select>
            </label>
            <label className="text-xs font-medium space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <span>Scope</span>
              <select
                value={manualInclusion}
                onChange={(e) => setManualInclusion(e.target.value as Finding['inclusion'])}
                className="w-full rounded-lg border px-2 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="included">Included</option>
                <option value="excluded">Excluded</option>
                <option value="optional">Optional</option>
                <option value="conditional">Conditional</option>
                <option value="tbd">TBD</option>
              </select>
            </label>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={manualDeliverable}
              onChange={(e) => setManualDeliverable(e.target.checked)}
              className="rounded"
            />
            Include in deliverables checklist (only if Confirmed + Included + Builder-owned)
          </label>

          {manualError && (
            <p className="text-xs font-medium" style={{ color: 'var(--danger-text)' }} role="alert">
              {manualError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg px-3 py-2 text-xs font-semibold text-white transition hover:opacity-95"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            Save manual finding
          </button>
        </form>
      )}
    </div>
  );
}
