import { motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  Eye,
  GitBranch,
  ListChecks,
  MessageSquarePlus,
  RotateCcw,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { Finding } from '../types/brief';
import { useReviewSession } from '../hooks/useReviewSession';
import { FindingMetaBadges } from './StatusBadge';

interface FindingCardProps {
  finding: Finding;
  onShowSource?: (findingId: string) => void;
  compact?: boolean;
}

export function FindingCard({ finding, onShowSource, compact = false }: FindingCardProps) {
  const {
    selectedFindingId,
    highlightFinding,
    editFinding,
    restoreFinding,
    askClientAboutFinding,
    dismissFinding,
    undismissFinding,
  } = useReviewSession();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [draftValue, setDraftValue] = useState(finding.currentValue);
  const [showInterpretations, setShowInterpretations] = useState(false);
  const [showAcceptance, setShowAcceptance] = useState(false);

  const isSelected = selectedFindingId === finding.id;
  const hasInterpretations = Boolean(finding.interpretations && finding.interpretations.length > 0);
  const hasAcceptance = Boolean(
    finding.acceptanceSuggestions && finding.acceptanceSuggestions.length > 0,
  );

  const openEditor = () => {
    setDraftValue(finding.currentValue);
    setIsEditing(true);
  };

  const commitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    editFinding(finding.id, draftValue);
    setIsEditing(false);
  };

  const handleShowSource = () => {
    highlightFinding(finding.id);
    if (onShowSource) onShowSource(finding.id);
  };

  const handleAskClient = () => {
    askClientAboutFinding(finding.id);
    navigate('/questions');
  };

  return (
    <motion.article
      initial={false}
      animate={{ y: isSelected ? -2 : 0 }}
      transition={{ duration: 0.16 }}
      aria-label={finding.title}
      className={`rounded-xl border transition-colors ${compact ? 'p-3.5' : 'p-4'}`}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: isSelected
          ? 'var(--brand-primary)'
          : finding.pendingEdit
            ? 'var(--danger-border)'
            : finding.isHeldForConflict
              ? 'var(--danger-border)'
              : 'var(--border-subtle)',
        boxShadow: isSelected
          ? '0 0 0 2px color-mix(in srgb, var(--brand-primary) 25%, transparent)'
          : '0 1px 2px rgb(15 23 42 / 0.03)',
        opacity: finding.dismissed ? 0.72 : 1,
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1.5 min-w-0 flex-1">
          <FindingMetaBadges finding={finding} />
          <h3 className="text-sm font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
            {finding.title}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {finding.originalQuote && (
            <button
              type="button"
              onClick={handleShowSource}
              className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition hover:opacity-90"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Show source
            </button>
          )}
          {!finding.dismissed ? (
            <>
              <button
                type="button"
                onClick={openEditor}
                className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition hover:opacity-90"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-secondary)',
                }}
                aria-label={`Edit ${finding.title}`}
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => dismissFinding(finding.id)}
                className="inline-flex items-center justify-center rounded-lg border p-1.5 transition hover:opacity-90"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-muted)',
                }}
                aria-label={`Dismiss ${finding.title}`}
                title="Dismiss finding"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => undismissFinding(finding.id)}
              className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold"
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              Restore finding
            </button>
          )}
        </div>
      </div>

      {/* Inline Editor */}
      {isEditing ? (
        <form onSubmit={commitEdit} className="mt-3 space-y-2">
          <label className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Edit requirement (original evidence stays immutable and will be re-verified)
            <input
              type="text"
              value={draftValue}
              onChange={(e) => setDraftValue(e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--brand-primary)',
                color: 'var(--text-primary)',
              }}
              autoFocus
            />
          </label>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-95"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              Save &amp; verify evidence
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-lg border px-3 py-1.5 text-xs font-medium"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-secondary)',
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-2 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
          {finding.currentValue}
        </p>
      )}

      {/* Original quote vs Missing */}
      {finding.originalQuote ? (
        <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Source quote:{' '}
          </span>
          “{finding.originalQuote}”
          {finding.evidenceCheck === 'verified' && (
            <span
              className="ml-2 inline-flex items-center gap-0.5 font-semibold"
              style={{ color: 'var(--confirmed-text)' }}
            >
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Verified
            </span>
          )}
        </p>
      ) : (
        <p className="mt-1.5 text-xs italic" style={{ color: 'var(--missing-text)' }}>
          No source quote — this decision is missing from the client’s message.
        </p>
      )}

      <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
        {finding.reason}
      </p>

      {/* Innovation 2: Continuous Evidence Verification Alert */}
      {finding.pendingEdit && (
        <div
          role="alert"
          className="mt-3 rounded-xl border p-3 space-y-2"
          style={{
            backgroundColor: 'var(--danger-bg)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-text)',
          }}
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs space-y-1">
              <p className="font-bold">{finding.pendingEdit.summary}</p>
              {finding.pendingEdit.deltaSummary && (
                <p className="font-medium opacity-95">{finding.pendingEdit.deltaSummary}</p>
              )}
              <p className="opacity-90">
                Original supported value: <strong>{finding.originalValue}</strong> · Proposed edit:{' '}
                <strong>{finding.currentValue}</strong>.{' '}
                {finding.pendingEdit.pausedTask
                  ? 'Affected checklist task is paused and withheld from confirmed export.'
                  : 'Kept out of confirmed export until confirmed.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => restoreFinding(finding.id)}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restore Original
            </button>
            <button
              type="button"
              onClick={handleAskClient}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-95"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              Ask Client
            </button>
          </div>
        </div>
      )}

      {/* Innovation 1 & 3 expandable disclosures */}
      {(hasInterpretations || hasAcceptance) && !finding.dismissed && (
        <div
          className="mt-3 flex flex-wrap gap-2 border-t pt-2.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {hasInterpretations && (
            <button
              type="button"
              aria-expanded={showInterpretations}
              onClick={() => setShowInterpretations((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'var(--unclear-bg)',
                borderColor: 'var(--unclear-border)',
                color: 'var(--unclear-text)',
              }}
            >
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              Possible interpretations ({finding.interpretations!.length})
              {showInterpretations ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          )}
          {hasAcceptance && (
            <button
              type="button"
              aria-expanded={showAcceptance}
              onClick={() => setShowAcceptance((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'var(--brand-soft)',
                borderColor: 'color-mix(in srgb, var(--brand-primary) 25%, transparent)',
                color: 'var(--brand-text)',
              }}
            >
              <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
              {finding.hasAgreedAcceptance
                ? 'Acceptance criterion recorded'
                : 'Completion & acceptance prompts'}
              {showAcceptance ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      )}

      {showInterpretations && hasInterpretations && (
        <div
          className="mt-2.5 rounded-xl border p-3 space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
            Multiple realistic meanings — BriefReady never chooses one automatically
          </p>
          <ul className="space-y-2">
            {finding.interpretations!.map((opt) => (
              <li
                key={opt.id}
                className="rounded-lg border p-2.5 text-xs space-y-1"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <p className="font-bold" style={{ color: 'var(--text-primary)' }}>
                  {opt.label}
                </p>
                <p style={{ color: 'var(--text-secondary)' }}>{opt.description}</p>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  <strong>Decisions required:</strong> {opt.decisionsRequired.join(' · ')}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showAcceptance && hasAcceptance && (
        <div
          className="mt-2.5 rounded-xl border p-3 space-y-2"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
            {finding.hasAgreedAcceptance
              ? 'Client already specified an acceptance test (duplicate question suppressed)'
              : 'Suggested completion checks to confirm (NOT agreed requirements)'}
          </p>
          <ul className="list-disc pl-4 space-y-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            {finding.acceptanceSuggestions!.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ul>
        </div>
      )}
    </motion.article>
  );
}
