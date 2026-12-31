import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  FileText,
  HelpCircle,
  MessageSquareText,
  RotateCcw,
  ScanSearch,
  Sparkles,
  User,
} from 'lucide-react';
import type { AnalysisResult, Finding } from '../types/brief';
import { BorderBeamFrame } from './ui/BorderBeam';

interface HeroTransformationProps {
  analysis: AnalysisResult;
  onTryExample: () => void;
}

const STEPS = [
  { id: 0, short: '1. Chat', label: 'Raw message received' },
  { id: 1, short: '2. Evidence', label: 'Highlighting exact quotes' },
  { id: 2, short: '3. Labels', label: 'Separating 3 evidence statuses' },
  { id: 3, short: '4. Brief', label: 'Actionable structured brief' },
] as const;

interface HighlightChunk {
  text: string;
  tone?: 'confirmed' | 'unclear' | 'excluded';
}

function buildDemoChunks(text: string, findings: Finding[]): HighlightChunk[] {
  const ranges = findings
    .filter(
      (f) =>
        f.sourceStart !== null &&
        f.sourceEnd !== null &&
        f.category !== 'project_type' &&
        f.owner !== 'client',
    )
    .map((f) => ({
      start: f.sourceStart!,
      end: f.sourceEnd!,
      tone:
        f.inclusion === 'excluded'
          ? ('excluded' as const)
          : f.status === 'unclear'
            ? ('unclear' as const)
            : ('confirmed' as const),
    }))
    .sort((a, b) => a.start - b.start);

  const chunks: HighlightChunk[] = [];
  let cursor = 0;
  for (const r of ranges) {
    if (r.start < cursor) continue;
    if (r.start > cursor) chunks.push({ text: text.slice(cursor, r.start) });
    chunks.push({ text: text.slice(r.start, r.end), tone: r.tone });
    cursor = r.end;
  }
  if (cursor < text.length) chunks.push({ text: text.slice(cursor) });
  return chunks;
}

export function HeroTransformation({ analysis, onTryExample }: HeroTransformationProps) {
  const prefersReducedMotion = useReducedMotion();
  // Show full Stage 4 immediately under reduced motion; auto-walk 0 -> 1 -> 2 -> 3 otherwise
  const [step, setStep] = useState<number>(() => (prefersReducedMotion ? 3 : 0));
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(() => !prefersReducedMotion);
  const [playNonce, setPlayNonce] = useState<number>(0);

  useEffect(() => {
    if (!isAutoPlaying || prefersReducedMotion) return;
    const timers: number[] = [
      window.setTimeout(() => setStep(1), 850),
      window.setTimeout(() => setStep(2), 1850),
      window.setTimeout(() => {
        setStep(3);
        setIsAutoPlaying(false);
      }, 2900),
    ];
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [isAutoPlaying, playNonce, prefersReducedMotion]);

  const handleSelectStep = (id: number) => {
    setIsAutoPlaying(false);
    setStep(id);
  };

  const handleReplay = () => {
    if (prefersReducedMotion) {
      setStep(3);
      return;
    }
    setStep(0);
    setIsAutoPlaying(true);
    setPlayNonce((n) => n + 1);
  };

  const chunks = useMemo(
    () => buildDemoChunks(analysis.originalText, analysis.findings),
    [analysis.originalText, analysis.findings],
  );

  const confirmedTasks = analysis.findings.filter(
    (f) => f.status === 'confirmed' && f.inclusion === 'included' && f.isDeliverable,
  );
  const unclearItems = analysis.findings.filter((f) => f.status === 'unclear');
  const missingItems = analysis.findings.filter((f) => f.status === 'missing');
  const excludedItems = analysis.findings.filter((f) => f.inclusion === 'excluded');
  const clientItems = analysis.findings.filter(
    (f) => f.owner === 'client' && f.status === 'confirmed',
  );

  return (
    <BorderBeamFrame>
      <div className="flex flex-col">
        {/* Top Interactive Step Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="flex flex-wrap items-center gap-1"
            role="tablist"
            aria-label="Transformation steps"
          >
            {STEPS.map((s) => {
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectStep(s.id)}
                  className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap"
                  style={{
                    backgroundColor: active ? 'var(--brand-primary)' : 'transparent',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {s.short}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition hover:opacity-85 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Replay
          </button>
        </div>

        {/* Incoming Chat Message (Always visible — highlights turn on at Step 1+) */}
        <div
          className="border-b px-5 py-4 space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide"
            style={{ color: 'var(--text-muted)' }}
          >
            <span className="inline-flex items-center gap-1.5">
              {step === 1 ? (
                <ScanSearch
                  className="h-3.5 w-3.5"
                  style={{ color: 'var(--brand-text)' }}
                  aria-hidden="true"
                />
              ) : (
                <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {STEPS[step].label}
            </span>
            <span
              className="rounded-full border px-2 py-0.5 text-[10px] font-bold normal-case"
              style={{
                backgroundColor: 'var(--mint-bg)',
                borderColor: 'var(--mint-border)',
                color: 'var(--mint-text)',
              }}
            >
              Live local engine
            </span>
          </div>

          {/* Chat bubble */}
          <div
            className="rounded-2xl rounded-tl-sm border px-4 py-3 text-sm leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: step >= 1 ? 'var(--brand-primary)' : 'var(--border-subtle)',
              color: 'var(--text-primary)',
              transition: 'border-color 280ms ease',
            }}
          >
            {step >= 1
              ? chunks.map((chunk, i) =>
                  chunk.tone ? (
                    <mark key={i} className={`evidence-${chunk.tone}`}>
                      {chunk.text}
                    </mark>
                  ) : (
                    <span key={i}>{chunk.text}</span>
                  ),
                )
              : analysis.originalText}
          </div>
        </div>

        {/* Animated Lower Stage Container — fixed height reserves Stage 4 space so CLS stays ~0 */}
        <div
          className="px-5 py-4 min-h-[436px] sm:min-h-[308px] flex flex-col justify-between gap-3"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          {/* Replace the panel immediately. An interrupted exit must never strand the previous step. */}
          {step === 0 && (
            <div
              key="stage-raw"
              className="br-panel-enter flex-1 flex flex-col items-center justify-center text-center py-6 space-y-2.5"
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl border"
                style={{
                  backgroundColor: 'var(--brand-soft)',
                  borderColor: 'color-mix(in srgb, var(--brand-primary) 25%, transparent)',
                  color: 'var(--brand-text)',
                }}
              >
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Mixed requirements, exclusions, vague terms &amp; missing details
              </p>
              <p className="text-xs max-w-sm" style={{ color: 'var(--text-muted)' }}>
                One unstructured chat message arrives. Watch BriefReady extract exact source
                evidence before anything enters your brief.
              </p>
            </div>
          )}

          {step === 1 && (
            <div
              key="stage-scan"
              className="br-panel-enter flex-1 flex flex-col justify-center space-y-3 py-3"
            >
              <p
                className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5"
                style={{ color: 'var(--brand-text)' }}
              >
                <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
                Scanning exact UTF-16 source spans
              </p>
              <div className="space-y-2 text-xs">
                <div
                  className="flex items-center justify-between rounded-lg border px-3 py-2"
                  style={{
                    borderColor: 'var(--confirmed-border)',
                    backgroundColor: 'var(--confirmed-bg)',
                    color: 'var(--confirmed-text)',
                  }}
                >
                  <span>“two-page”, “menu”, “contact form”</span>
                  <strong>Explicit tasks</strong>
                </div>
                <div
                  className="flex items-center justify-between rounded-lg border px-3 py-2"
                  style={{
                    borderColor: 'var(--unclear-border)',
                    backgroundColor: 'var(--unclear-bg)',
                    color: 'var(--unclear-text)',
                  }}
                >
                  <span>“modern”, “Maybe add booking later.”, “Ideally live by Friday.”</span>
                  <strong>Ambiguous</strong>
                </div>
                <div
                  className="flex items-center justify-between rounded-lg border px-3 py-2"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>“No online payments.” · “We’ll send photos.”</span>
                  <strong>Excluded / Client</strong>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div
              key="stage-labels"
              className="br-panel-enter flex-1 flex flex-col justify-center gap-3 py-2"
            >
              <p
                className="text-xs font-bold uppercase tracking-wide"
                style={{ color: 'var(--text-muted)' }}
              >
                Three core evidence statuses — zero silent assumptions
              </p>
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div
                  className="rounded-xl border p-3 space-y-1"
                  style={{
                    backgroundColor: 'var(--confirmed-bg)',
                    borderColor: 'var(--confirmed-border)',
                    color: 'var(--confirmed-text)',
                  }}
                >
                  <CheckCircle2 className="h-5 w-5 mx-auto" aria-hidden="true" />
                  <p className="text-xl font-extrabold">{confirmedTasks.length}</p>
                  <p className="text-[11px] font-bold">Confirmed</p>
                </div>
                <div
                  className="rounded-xl border p-3 space-y-1"
                  style={{
                    backgroundColor: 'var(--unclear-bg)',
                    borderColor: 'var(--unclear-border)',
                    color: 'var(--unclear-text)',
                  }}
                >
                  <AlertTriangle className="h-5 w-5 mx-auto" aria-hidden="true" />
                  <p className="text-xl font-extrabold">{unclearItems.length}</p>
                  <p className="text-[11px] font-bold">Unclear</p>
                </div>
                <div
                  className="rounded-xl border p-3 space-y-1"
                  style={{
                    backgroundColor: 'var(--missing-bg)',
                    borderColor: 'var(--missing-border)',
                    color: 'var(--missing-text)',
                  }}
                >
                  <HelpCircle className="h-5 w-5 mx-auto" aria-hidden="true" />
                  <p className="text-xl font-extrabold">{missingItems.length}</p>
                  <p className="text-[11px] font-bold">Missing</p>
                </div>
              </div>
              <p className="text-[11px] text-center" style={{ color: 'var(--text-muted)' }}>
                Plus {excludedItems.length} confirmed exclusion &amp; {clientItems.length}{' '}
                client-owned asset separated from developer tasks.
              </p>
            </div>
          )}

          {step === 3 && (
            <div key="stage-brief" className="br-panel-enter space-y-2.5">
              <div
                className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide"
                style={{ color: 'var(--brand-text)' }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Clean brief output (live engine)
                </span>
                <span>Exact quotes verified</span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div
                  className="rounded-xl border p-2.5 space-y-1"
                  style={{
                    backgroundColor: 'var(--confirmed-bg)',
                    borderColor: 'var(--confirmed-border)',
                  }}
                >
                  <p
                    className="text-xs font-bold flex items-center gap-1"
                    style={{ color: 'var(--confirmed-text)' }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Confirmed ({confirmedTasks.length})
                  </p>
                  <ul className="text-xs space-y-0.5" style={{ color: 'var(--confirmed-text)' }}>
                    {confirmedTasks.slice(0, 3).map((f) => (
                      <li key={f.id}>• {f.currentValue}</li>
                    ))}
                  </ul>
                </div>

                <div
                  className="rounded-xl border p-2.5 space-y-1"
                  style={{
                    backgroundColor: 'var(--unclear-bg)',
                    borderColor: 'var(--unclear-border)',
                  }}
                >
                  <p
                    className="text-xs font-bold flex items-center gap-1"
                    style={{ color: 'var(--unclear-text)' }}
                  >
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Unclear ({unclearItems.length})
                  </p>
                  <ul className="text-xs space-y-0.5" style={{ color: 'var(--unclear-text)' }}>
                    {unclearItems.slice(0, 3).map((f) => (
                      <li key={f.id}>• {f.title}</li>
                    ))}
                  </ul>
                </div>

                <div
                  className="rounded-xl border p-2.5 space-y-1"
                  style={{
                    backgroundColor: 'var(--missing-bg)',
                    borderColor: 'var(--missing-border)',
                  }}
                >
                  <p
                    className="text-xs font-bold flex items-center gap-1"
                    style={{ color: 'var(--missing-text)' }}
                  >
                    <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Missing ({missingItems.length})
                  </p>
                  <ul className="text-xs space-y-0.5" style={{ color: 'var(--missing-text)' }}>
                    {missingItems.slice(0, 2).map((f) => (
                      <li key={f.id}>• {f.title}</li>
                    ))}
                  </ul>
                </div>

                <div
                  className="rounded-xl border p-2.5 space-y-1"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-strong)',
                  }}
                >
                  <p
                    className="text-xs font-bold flex items-center gap-1"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Ban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Excluded &amp; Client
                  </p>
                  <ul className="text-xs space-y-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {excludedItems.slice(0, 1).map((f) => (
                      <li key={f.id}>• {f.currentValue}</li>
                    ))}
                    {clientItems.slice(0, 1).map((f) => (
                      <li key={f.id} className="flex items-center gap-1">
                        <User className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{f.currentValue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Footer Action Row */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Same analysis engine runs on your own messages.
            </span>
            <button
              type="button"
              onClick={onTryExample}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'var(--brand-soft)',
                color: 'var(--brand-text)',
              }}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Inspect full review
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </BorderBeamFrame>
  );
}
