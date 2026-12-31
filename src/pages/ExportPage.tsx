import { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Copy,
  FileCode2,
  FileText,
  Mail,
  MessageSquare,
  MessageSquareText,
  ShieldCheck,
} from 'lucide-react';
import { useReviewSession } from '../hooks/useReviewSession';
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import { buildExportPayload } from '../engine/exporter';
import { writeTextToClipboard } from '../utils/clipboard';
import type { BriefExportPayload } from '../types/brief';

const EXPORT_TABS: ReadonlyArray<{
  kind: BriefExportPayload['kind'];
  label: string;
  desc: string;
  icon: typeof FileText;
}> = [
  {
    kind: 'brief',
    label: 'Complete Brief',
    desc: 'Confirmed verified facts + unresolved items marked “To be confirmed.”',
    icon: FileText,
  },
  {
    kind: 'checklist',
    label: 'Deliverables Checklist',
    desc: 'Confirmed, in-scope, unblocked builder tasks only.',
    icon: CheckSquare,
  },
  {
    kind: 'questions',
    label: 'Clarification Questions',
    desc: 'Selected prioritized questions formatted for chat or email.',
    icon: MessageSquareText,
  },
  {
    kind: 'annotated',
    label: 'Annotated Draft',
    desc: 'Internal working copy tagging unsupported proposed changes & conflicts.',
    icon: FileCode2,
  },
];

export function ExportPage() {
  const { analysis, notify } = useReviewSession();
  const [activeKind, setActiveKind] = useState<BriefExportPayload['kind']>('brief');
  const [questionFormat, setQuestionFormat] = useState<'chat' | 'email'>('chat');
  const [copiedKind, setCopiedKind] = useState<string | null>(null);
  const [manualFallbackMsg, setManualFallbackMsg] = useState<string | null>(null);
  const previewRef = useRef<HTMLTextAreaElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const payload = useMemo(
    () => (analysis ? buildExportPayload(analysis, activeKind, questionFormat) : null),
    [analysis, activeKind, questionFormat],
  );

  if (!analysis || !payload) {
    return (
      <EmptyAnalysisState
        title="Nothing to export yet"
        description="Analyze a client request first to preview and copy the verified project brief, deliverables checklist, client questions, or annotated draft."
      />
    );
  }

  const handleCopy = async () => {
    setManualFallbackMsg(null);
    const res = await writeTextToClipboard(payload.content);
    if (!res.ok) {
      setManualFallbackMsg(
        res.reason ??
          'Clipboard permission was denied. Press Ctrl+C (or Cmd+C) while the preview text below is selected.',
      );
      previewRef.current?.focus();
      previewRef.current?.select();
      return;
    }
    setCopiedKind(activeKind);
    notify(`${payload.title} copied to clipboard.`);
    window.setTimeout(() => setCopiedKind(null), 2200);
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0.96, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6"
    >
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--brand-text)' }}>
          Export &amp; Preview
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Copy Verified Outputs
        </h1>
        <p className="text-sm max-w-2xl" style={{ color: 'var(--text-muted)' }}>
          BriefReady re-verifies every source quote immediately before rendering each preview. The
          copied text always matches this preview character-for-character.
        </p>
      </div>

      {/* Live Verification Status Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="surface-card p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--confirmed-text)' }}>
            Evidence verified
          </p>
          <p className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--confirmed-text)' }}>
            {payload.verifiedEvidenceCount}
          </p>
        </div>
        <div className="surface-card p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
            Confirmed exclusions
          </p>
          <p className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            {payload.excludedCount}
          </p>
        </div>
        <div className="surface-card p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--unclear-text)' }}>
            Withheld edits / conflicts
          </p>
          <p className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--unclear-text)' }}>
            {payload.withheldProposalCount}
          </p>
        </div>
        <div className="surface-card p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: payload.mismatchCount > 0 ? 'var(--danger-text)' : 'var(--confirmed-text)' }}>
            Source mismatches
          </p>
          <p className="mt-1 text-2xl font-extrabold" style={{ color: payload.mismatchCount > 0 ? 'var(--danger-text)' : 'var(--confirmed-text)' }}>
            {payload.mismatchCount}
          </p>
        </div>
      </div>

      {/* 4 Output Selector Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" role="tablist" aria-label="Export output format">
        {EXPORT_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeKind === tab.kind;
          return (
            <button
              key={tab.kind}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => {
                setActiveKind(tab.kind);
                setManualFallbackMsg(null);
              }}
              className="rounded-xl border p-4 text-left space-y-1.5 transition"
              style={{
                backgroundColor: active ? 'var(--brand-soft)' : 'var(--bg-surface)',
                borderColor: active ? 'var(--brand-primary)' : 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center gap-2">
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={{ color: active ? 'var(--brand-primary)' : 'var(--text-secondary)' }}
                  aria-hidden="true"
                />
                <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  {tab.label}
                </span>
              </div>
              <p className="text-xs leading-snug" style={{ color: 'var(--text-muted)' }}>
                {tab.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Preview Box */}
      <div className="surface-card overflow-hidden">
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              <ShieldCheck className="h-4 w-4" style={{ color: 'var(--confirmed-text)' }} aria-hidden="true" />
              {payload.title}
            </span>
            {activeKind === 'questions' && (
              <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}>
                <button
                  type="button"
                  onClick={() => setQuestionFormat('chat')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: questionFormat === 'chat' ? 'var(--brand-primary)' : 'transparent',
                    color: questionFormat === 'chat' ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  Chat
                </button>
                <button
                  type="button"
                  onClick={() => setQuestionFormat('email')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: questionFormat === 'email' ? 'var(--brand-primary)' : 'transparent',
                    color: questionFormat === 'email' ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Email
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition hover:opacity-95"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            {copiedKind === activeKind ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            {copiedKind === activeKind ? 'Copied!' : `Copy ${payload.title}`}
          </button>
        </div>

        {manualFallbackMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 border-b px-4 py-3 text-xs font-medium"
            style={{
              backgroundColor: 'var(--unclear-bg)',
              borderColor: 'var(--unclear-border)',
              color: 'var(--unclear-text)',
            }}
          >
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{manualFallbackMsg}</span>
          </div>
        )}

        <textarea
          ref={previewRef}
          readOnly
          aria-label={`${payload.title} exact copy preview`}
          value={payload.content}
          className="w-full h-[460px] p-5 font-mono text-xs leading-relaxed border-0 focus:outline-none resize-y"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
          }}
        />
      </div>
    </motion.div>
  );
}
