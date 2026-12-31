import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Copy,
  Edit3,
  Eye,
  MessageSquarePlus,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useReviewSession } from '../hooks/useReviewSession';
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import {
  isEligibleChecklistTask,
} from '../engine/evidenceVerifier';
import { buildExportPayload } from '../engine/exporter';
import { writeTextToClipboard } from '../utils/clipboard';

export function ChecklistPage() {
  const {
    analysis,
    stats,
    toggleTaskComplete,
    editFinding,
    restoreFinding,
    askClientAboutFinding,
    highlightFinding,
    notify,
  } = useReviewSession();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [activeListRef] = useAutoAnimate<HTMLElement>({
    duration: prefersReducedMotion ? 0 : 240,
    easing: 'ease-out',
  });
  const [pausedListRef] = useAutoAnimate<HTMLElement>({
    duration: prefersReducedMotion ? 0 : 240,
    easing: 'ease-out',
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  if (!analysis || !stats) {
    return (
      <EmptyAnalysisState
        title="No deliverables checklist yet"
        description="Analyze a client request to generate an interactive checklist strictly from confirmed, in-scope builder tasks."
      />
    );
  }

  const activeTasks = analysis.findings.filter(
    (f) => !f.dismissed && isEligibleChecklistTask(f, analysis.originalText),
  );
  const pausedOrHeld = analysis.findings.filter(
    (f) =>
      !f.dismissed &&
      f.isDeliverable &&
      f.inclusion === 'included' &&
      (f.pendingEdit?.pausedTask || f.isHeldForConflict),
  );
  const excludedCount = analysis.findings.filter(
    (f) => !f.dismissed && f.inclusion === 'excluded',
  ).length;
  const futureCount = analysis.findings.filter(
    (f) => !f.dismissed && f.phase === 'future' && f.status === 'unclear',
  ).length;

  const progressPct =
    activeTasks.length > 0
      ? Math.round((activeTasks.filter((t) => t.completed).length / activeTasks.length) * 100)
      : 0;

  const checklistExport = buildExportPayload(analysis, 'checklist');

  const handleCopyChecklist = async () => {
    setCopyError(null);
    const res = await writeTextToClipboard(checklistExport.content);
    if (!res.ok) {
      setCopyError(res.reason ?? 'Copy blocked. Use the Export page to copy manually.');
      return;
    }
    setCopied(true);
    notify('Confirmed deliverables checklist copied.');
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0.96, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--brand-text)' }}>
            Deliverables Checklist
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Confirmed Builder Tasks
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Generated strictly from confirmed, in-scope builder tasks. Checking a box marks task
            completion only — it never turns an unclear item into a confirmed requirement.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyChecklist}
          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shrink-0 transition hover:opacity-95"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {copied ? 'Copied Checklist' : 'Copy Checklist'}
        </button>
      </div>

      {copyError && (
        <div
          role="alert"
          className="rounded-xl border px-4 py-3 text-xs font-medium"
          style={{
            backgroundColor: 'var(--unclear-bg)',
            borderColor: 'var(--unclear-border)',
            color: 'var(--unclear-text)',
          }}
        >
          {copyError}{' '}
          <Link to="/export" className="underline font-semibold">
            Open manual preview
          </Link>
        </div>
      )}

      {/* Progress & Guardrail Card */}
      <div className="surface-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="inline-flex items-center gap-2 font-bold" style={{ color: 'var(--text-primary)' }}>
            <CheckSquare className="h-4 w-4" style={{ color: 'var(--confirmed-text)' }} aria-hidden="true" />
            {activeTasks.filter((t) => t.completed).length} of {activeTasks.length} active tasks completed
          </span>
          <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            {progressPct}%
          </span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Deliverables completion progress"
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%`, backgroundColor: '#059669' }}
          />
        </div>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Automatically excluded: <strong>{excludedCount}</strong> explicit exclusion
          {excludedCount === 1 ? '' : 's'}, <strong>{futureCount}</strong> future-phase idea
          {futureCount === 1 ? '' : 's'}, and all client-owned responsibilities.
        </p>
      </div>

      {/* Active Confirmed Tasks */}
      <section ref={activeListRef} className="space-y-3" aria-label="Active deliverables">
        {activeTasks.length === 0 ? (
          <div className="surface-card p-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            No confirmed, unblocked builder tasks are currently active. Check Review for paused
            edits or unresolved conflicts.
          </div>
        ) : (
          activeTasks.map((task) => {
            const isEditing = editingId === task.id;
            return (
              <div
                key={task.id}
                className="surface-card p-4 space-y-2.5"
                style={{
                  borderColor: task.completed ? 'var(--confirmed-border)' : 'var(--border-subtle)',
                }}
              >
                <div className="flex items-start gap-3">
                  <input
                    id={`task-${task.id}`}
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTaskComplete(task.id)}
                    className="mt-1 h-4 w-4 rounded accent-emerald-600 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          editFinding(task.id, editDraft);
                          setEditingId(null);
                        }}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <input
                          type="text"
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          aria-label={`Edit task ${task.title}`}
                          className="flex-1 min-w-[180px] rounded-lg border px-3 py-1.5 text-sm"
                          style={{
                            backgroundColor: 'var(--bg-page)',
                            borderColor: 'var(--brand-primary)',
                            color: 'var(--text-primary)',
                          }}
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                          style={{ backgroundColor: 'var(--brand-primary)' }}
                        >
                          Save &amp; verify
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border px-3 py-1.5 text-xs font-medium"
                          style={{ borderColor: 'var(--border-strong)', color: 'var(--text-secondary)' }}
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <label
                        htmlFor={`task-${task.id}`}
                        className={`block text-sm font-semibold cursor-pointer ${
                          task.completed ? 'line-through opacity-75' : ''
                        }`}
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {task.currentValue}
                      </label>
                    )}

                    <p className="text-xs flex flex-wrap items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                      <span>Source: “{task.originalQuote}”</span>
                      <span
                        className="inline-flex items-center gap-0.5 font-semibold"
                        style={{ color: 'var(--confirmed-text)' }}
                      >
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Verified
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        highlightFinding(task.id);
                        navigate('/review');
                      }}
                      className="rounded-lg border p-1.5 transition hover:opacity-90"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                      aria-label={`Verify source for ${task.currentValue}`}
                      title="Inspect source in Review"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditDraft(task.currentValue);
                        setEditingId(task.id);
                      }}
                      className="rounded-lg border p-1.5 transition hover:opacity-90"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                      aria-label={`Edit ${task.currentValue}`}
                      title="Edit safely (re-verifies evidence)"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Paused / Held Tasks (Innovation 2 + Conflicts) */}
      {pausedOrHeld.length > 0 && (
        <section ref={pausedListRef} className="space-y-3" aria-label="Paused tasks awaiting confirmation">
          <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--danger-text)' }}>
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            Paused / withheld tasks ({pausedOrHeld.length}) — not included in active checklist
          </h2>
          {pausedOrHeld.map((task) => (
            <div
              key={task.id}
              className="rounded-xl border p-4 space-y-2.5"
              style={{
                backgroundColor: 'var(--danger-bg)',
                borderColor: 'var(--danger-border)',
                color: 'var(--danger-text)',
              }}
            >
              <p className="text-sm font-bold">{task.title}</p>
              <p className="text-xs">
                {task.pendingEdit
                  ? `${task.pendingEdit.summary} (Original: "${task.originalValue}" · Proposed: "${task.currentValue}")`
                  : task.reason}
              </p>
              <div className="flex flex-wrap gap-2">
                {task.pendingEdit && (
                  <button
                    type="button"
                    onClick={() => restoreFinding(task.id)}
                    className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Restore Original
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    askClientAboutFinding(task.id);
                    navigate('/questions');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Ask Client
                </button>
              </div>
            </div>
          ))}
        </section>
      )}
    </motion.div>
  );
}
