import { useMemo, useState } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Edit3,
  Mail,
  MessageSquare,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useReviewSession } from '../hooks/useReviewSession';
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import { DEFAULT_VISIBLE_QUESTIONS } from '../utils/constants';
import { buildExportPayload } from '../engine/exporter';
import { writeTextToClipboard } from '../utils/clipboard';
import type { QuestionPriority } from '../types/brief';

export function QuestionsPage() {
  const {
    analysis,
    updateQuestion,
    addQuestion,
    removeQuestion,
    reorderQuestion,
    setAllQuestionsSelected,
    notify,
  } = useReviewSession();

  const [format, setFormat] = useState<'chat' | 'email'>('chat');
  const [showAll, setShowAll] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newPriority, setNewPriority] = useState<QuestionPriority>('high');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [questionsListRef] = useAutoAnimate<HTMLDivElement>({
    duration: prefersReducedMotion ? 0 : 250,
    easing: 'ease-out',
  });

  const orderedQuestions = useMemo(
    () =>
      analysis
        ? [...analysis.questions].filter((q) => !q.suppressed).sort((a, b) => a.order - b.order)
        : [],
    [analysis],
  );

  const exportPayload = useMemo(
    () => (analysis ? buildExportPayload(analysis, 'questions', format) : null),
    [analysis, format],
  );

  if (!analysis || !exportPayload) {
    return (
      <EmptyAnalysisState
        title="No client questions yet"
        description="Analyze a client request to generate prioritized, context-specific clarification questions ready for email or chat."
      />
    );
  }

  const visibleQuestions = showAll
    ? orderedQuestions
    : orderedQuestions.slice(0, DEFAULT_VISIBLE_QUESTIONS);
  const hiddenCount = Math.max(0, orderedQuestions.length - DEFAULT_VISIBLE_QUESTIONS);
  const selectedCount = orderedQuestions.filter((q) => q.selected).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;
    addQuestion(newQuestionText, newPriority);
    setNewQuestionText('');
    setShowAll(true);
  };

  const handleCopy = async () => {
    setCopyError(null);
    const res = await writeTextToClipboard(exportPayload.content);
    if (!res.ok) {
      setCopyError(res.reason ?? 'Copy blocked. Select the preview text and copy manually.');
      return;
    }
    setCopied(true);
    notify(`Copied ${selectedCount} selected question${selectedCount === 1 ? '' : 's'} (${format}).`);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const priorityStyle = (p: QuestionPriority) => {
    if (p === 'high') {
      return { bg: 'var(--danger-bg)', border: 'var(--danger-border)', text: 'var(--danger-text)', label: 'High' };
    }
    if (p === 'medium') {
      return { bg: 'var(--unclear-bg)', border: 'var(--unclear-border)', text: 'var(--unclear-text)', label: 'Medium' };
    }
    return { bg: 'var(--bg-subtle)', border: 'var(--border-strong)', text: 'var(--text-secondary)', label: 'Low' };
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0.96, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--brand-text)' }}>
            Clarification Questions
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Client Follow-up Builder
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Up to five prioritized questions are selected by default. Edit, reorder, add, or remove
            questions — BriefReady never sends messages automatically.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shrink-0" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          Manual copy only — never auto-sent
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Questions List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {selectedCount} of {orderedQuestions.length} selected for copy
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAllQuestionsSelected(true)}
                className="text-xs font-semibold underline"
                style={{ color: 'var(--brand-text)' }}
              >
                Select all
              </button>
              <button
                type="button"
                onClick={() => setAllQuestionsSelected(false)}
                className="text-xs font-semibold underline"
                style={{ color: 'var(--text-muted)' }}
              >
                Clear selection
              </button>
            </div>
          </div>

          <div ref={questionsListRef} className="space-y-3">
            {visibleQuestions.map((q, idx) => {
              const ps = priorityStyle(q.priority);
              const isEditing = editingId === q.id;
              const isFirst = idx === 0;
              const isLast = idx === orderedQuestions.length - 1;

              return (
                <article
                  key={q.id}
                  className="surface-card p-4 space-y-2.5"
                  style={{
                    borderColor: q.selected ? 'var(--brand-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-start gap-3">
                    <input
                      id={`q-check-${q.id}`}
                      type="checkbox"
                      checked={q.selected}
                      onChange={(e) => updateQuestion(q.id, { selected: e.target.checked })}
                      aria-label={`Select question ${idx + 1}`}
                      className="mt-1 h-4 w-4 rounded accent-indigo-600 shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                          style={{
                            backgroundColor: ps.bg,
                            borderColor: ps.border,
                            color: ps.text,
                          }}
                        >
                          {ps.label} priority
                        </span>
                        <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                          #{idx + 1} · {q.category.replace('_', ' ')}
                        </span>
                      </div>

                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (editText.trim()) {
                              updateQuestion(q.id, { text: editText.trim() });
                            }
                            setEditingId(null);
                          }}
                          className="space-y-2"
                        >
                          <textarea
                            rows={3}
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="w-full rounded-lg border px-3 py-2 text-sm"
                            style={{
                              backgroundColor: 'var(--bg-page)',
                              borderColor: 'var(--brand-primary)',
                              color: 'var(--text-primary)',
                            }}
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              className="rounded-lg px-3 py-1 text-xs font-semibold text-white"
                              style={{ backgroundColor: 'var(--brand-primary)' }}
                            >
                              Save question
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="rounded-lg border px-3 py-1 text-xs"
                              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-secondary)' }}
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <label
                          htmlFor={`q-check-${q.id}`}
                          className="block text-sm font-medium leading-relaxed cursor-pointer"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {q.text}
                        </label>
                      )}
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {q.context}
                      </p>
                    </div>

                    <div className="flex flex-col gap-1 shrink-0">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={isFirst}
                          onClick={() => reorderQuestion(q.id, 'up')}
                          aria-label={`Move question ${idx + 1} up`}
                          className="rounded-lg border p-1 disabled:opacity-35"
                          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={isLast}
                          onClick={() => reorderQuestion(q.id, 'down')}
                          aria-label={`Move question ${idx + 1} down`}
                          className="rounded-lg border p-1 disabled:opacity-35"
                          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditText(q.text);
                            setEditingId(q.id);
                          }}
                          aria-label={`Edit question ${idx + 1}`}
                          className="rounded-lg border p-1"
                          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeQuestion(q.id)}
                          aria-label={`Remove question ${idx + 1}`}
                          className="rounded-lg border p-1"
                          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              {showAll ? (
                <>
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  Show top 5 prioritized questions only
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  Show {hiddenCount} additional lower-priority question{hiddenCount === 1 ? '' : 's'}
                </>
              )}
            </button>
          )}

          {/* Add custom question */}
          <form onSubmit={handleAdd} className="surface-card p-4 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
              Add custom question
            </h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={newQuestionText}
                onChange={(e) => setNewQuestionText(e.target.value)}
                placeholder="Ask about browser support, hosting access, languages..."
                aria-label="New client question"
                className="flex-1 rounded-lg border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as QuestionPriority)}
                aria-label="New question priority"
                className="rounded-lg border px-3 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="high">High priority</option>
                <option value="medium">Medium priority</option>
                <option value="low">Low priority</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-lg px-4 py-2 text-xs font-semibold text-white shrink-0"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add
              </button>
            </div>
          </form>
        </div>

        {/* Formatted Preview */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-3">
          <div className="surface-card overflow-hidden">
            <div
              className="flex items-center justify-between gap-2 border-b px-4 py-3"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
            >
              <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}>
                <button
                  type="button"
                  onClick={() => setFormat('chat')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: format === 'chat' ? 'var(--brand-primary)' : 'transparent',
                    color: format === 'chat' ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  Chat
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('email')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: format === 'email' ? 'var(--brand-primary)' : 'transparent',
                    color: format === 'email' ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Email
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy Questions'}
              </button>
            </div>

            {copyError && (
              <div
                role="alert"
                className="border-b px-4 py-2.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--unclear-bg)',
                  borderColor: 'var(--unclear-border)',
                  color: 'var(--unclear-text)',
                }}
              >
                {copyError}
              </div>
            )}

            <textarea
              readOnly
              aria-label="Client questions copy preview"
              value={exportPayload.content}
              className="w-full h-[380px] p-4 font-mono text-xs leading-relaxed border-0 focus:outline-none resize-y"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
