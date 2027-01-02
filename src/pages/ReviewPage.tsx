import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Eye,
  FileText,
  HelpCircle,
  ShieldAlert,
  User,
} from 'lucide-react';
import { useReviewSession } from '../hooks/useReviewSession';
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import { SourceViewer } from '../components/SourceViewer';
import { FindingCard } from '../components/FindingCard';

type FilterTab =
  | 'all'
  | 'confirmed'
  | 'unclear'
  | 'missing'
  | 'exclusions'
  | 'client'
  | 'constraints'
  | 'changes'
  | 'dismissed';

export function ReviewPage() {
  const {
    analysis,
    stats,
    selectedFindingId,
    highlightedSpans,
    highlightFinding,
    resolveConflict,
  } = useReviewSession();

  const [filter, setFilter] = useState<FilterTab>('all');
  const [mobileSourceOpen, setMobileSourceOpen] = useState(false);
  const [resolutionDrafts, setResolutionDrafts] = useState<Record<string, string>>({});
  const prefersReducedMotion = useReducedMotion();

  const activeFinding = useMemo(
    () => analysis?.findings.find((f) => f.id === selectedFindingId) ?? null,
    [analysis, selectedFindingId],
  );

  const filteredFindings = useMemo(() => {
    if (!analysis) return [];
    const list = analysis.findings;
    switch (filter) {
      case 'confirmed':
        return list.filter((f) => !f.dismissed && f.status === 'confirmed' && f.inclusion !== 'excluded');
      case 'unclear':
        return list.filter((f) => !f.dismissed && f.status === 'unclear');
      case 'missing':
        return list.filter((f) => !f.dismissed && f.status === 'missing');
      case 'exclusions':
        return list.filter((f) => !f.dismissed && f.inclusion === 'excluded');
      case 'client':
        return list.filter((f) => !f.dismissed && f.owner === 'client' && f.status !== 'missing');
      case 'constraints':
        return list.filter(
          (f) =>
            !f.dismissed &&
            (f.category === 'budget' ||
              f.category === 'technical_constraint' ||
              f.category === 'non_functional' ||
              f.category === 'timeline'),
        );
      case 'changes':
        return list.filter((f) => !f.dismissed && (f.pendingEdit !== null || f.isHeldForConflict));
      case 'dismissed':
        return list.filter((f) => f.dismissed);
      default:
        return list.filter((f) => !f.dismissed);
    }
  }, [analysis, filter]);

  if (!analysis || !stats) {
    return (
      <EmptyAnalysisState
        title="No request analyzed yet"
        description="Paste a client project request or try the café example to inspect evidence-backed findings, conflicts, and missing decisions."
      />
    );
  }

  const tabs: Array<{ id: FilterTab; label: string; count: number }> = [
    { id: 'all', label: 'All Active', count: analysis.findings.filter((f) => !f.dismissed).length },
    { id: 'confirmed', label: 'Confirmed', count: stats.confirmed },
    { id: 'unclear', label: 'Unclear', count: stats.unclear },
    { id: 'missing', label: 'Missing', count: stats.missing },
    { id: 'exclusions', label: 'Excluded', count: stats.exclusions },
    { id: 'client', label: 'Client Tasks', count: stats.clientResponsibilities },
    {
      id: 'constraints',
      label: 'Constraints',
      count: analysis.findings.filter(
        (f) =>
          !f.dismissed &&
          (f.category === 'budget' ||
            f.category === 'technical_constraint' ||
            f.category === 'non_functional' ||
            f.category === 'timeline'),
      ).length,
    },
    {
      id: 'changes',
      label: 'Held / Edits',
      count: analysis.findings.filter((f) => !f.dismissed && (f.pendingEdit || f.isHeldForConflict)).length,
    },
    ...(stats.dismissed > 0
      ? [{ id: 'dismissed' as FilterTab, label: 'Dismissed', count: stats.dismissed }]
      : []),
  ];

  const handleMobileShowSource = (findingId: string) => {
    highlightFinding(findingId);
    if (window.innerWidth < 1024) {
      setMobileSourceOpen(true);
    }
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { y: 8 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6"
    >
      {/* Header & Summary */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--brand-text)' }}>
            Analysis &amp; Review Dashboard · Revision #{analysis.sourceRevision}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {analysis.projectType}
          </h1>
          <p className="text-sm max-w-2xl" style={{ color: 'var(--text-muted)' }}>
            {analysis.overviewSummary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileSourceOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Show Source
          </button>
          <Link
            to="/brief"
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition hover:opacity-95"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            Open Brief Editor
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Input quality / safety warnings */}
      {analysis.warnings.map((w, i) => (
        <div
          key={i}
          role="status"
          className="flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--unclear-bg)',
            borderColor: 'var(--unclear-border)',
            color: 'var(--unclear-text)',
          }}
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{w}</span>
        </div>
      ))}

      {/* Summary Counts Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Confirmed', value: stats.confirmed, icon: CheckCircle2, color: 'var(--confirmed-text)', bg: 'var(--confirmed-bg)', border: 'var(--confirmed-border)', tab: 'confirmed' as FilterTab },
          { label: 'Unclear', value: stats.unclear, icon: AlertTriangle, color: 'var(--unclear-text)', bg: 'var(--unclear-bg)', border: 'var(--unclear-border)', tab: 'unclear' as FilterTab },
          { label: 'Missing', value: stats.missing, icon: HelpCircle, color: 'var(--missing-text)', bg: 'var(--missing-bg)', border: 'var(--missing-border)', tab: 'missing' as FilterTab },
          { label: 'Excluded', value: stats.exclusions, icon: Ban, color: 'var(--text-secondary)', bg: 'var(--bg-subtle)', border: 'var(--border-strong)', tab: 'exclusions' as FilterTab },
          { label: 'Client-owned', value: stats.clientResponsibilities, icon: User, color: 'var(--brand-text)', bg: 'var(--brand-soft)', border: 'color-mix(in srgb, var(--brand-primary) 25%, transparent)', tab: 'client' as FilterTab },
          { label: 'Held / Edits', value: stats.conflicts + stats.unsupportedChanges, icon: ShieldAlert, color: 'var(--danger-text)', bg: 'var(--danger-bg)', border: 'var(--danger-border)', tab: 'changes' as FilterTab },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              aria-pressed={filter === card.tab}
              onClick={() => setFilter(card.tab)}
              className="summary-tile rounded-xl border p-3.5 text-left transition hover:opacity-90"
              style={{
                backgroundColor: `var(--summary-surface, ${card.bg})`,
                borderColor: `var(--summary-border, ${card.border})`,
                color: card.color,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold" style={{ color: card.color }}>
                  {card.label}
                </span>
                <Icon className="h-4 w-4 shrink-0" style={{ color: card.color }} aria-hidden="true" />
              </div>
              <p className="mt-1.5 text-2xl font-extrabold">
                {card.value}
              </p>
            </button>
          );
        })}
      </div>

      {/* Conflicts Banner (shows BOTH original quotes!) */}
      {analysis.conflicts.length > 0 && (
        <section aria-label="Detected contradictions" className="space-y-3">
          {analysis.conflicts.map((conflict) => (
            <div
              key={conflict.id}
              className="rounded-xl border p-4 space-y-3"
              style={{
                backgroundColor: 'var(--danger-bg)',
                borderColor: 'var(--danger-border)',
                color: 'var(--danger-text)',
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <h2 className="text-sm font-bold">
                      Conflict detected: {conflict.topic}
                      {conflict.resolved ? ' (note recorded)' : ' — held pending resolution'}
                    </h2>
                    <p className="text-xs">{conflict.summary}</p>
                  </div>
                </div>
                {conflict.findingIds[0] && (
                  <button
                    type="button"
                    onClick={() => handleMobileShowSource(conflict.findingIds[0])}
                    className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    Highlight both quotes
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {conflict.spans.map((s, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border px-3 py-2 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--danger-border)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span className="font-semibold">Quote {idx + 1} (chars {s.start}–{s.end}): </span>
                    “{s.quote}”
                  </div>
                ))}
              </div>
              {conflict.resolved && conflict.resolutionNote ? (
                <p className="text-xs font-medium">
                  Note recorded: {conflict.resolutionNote} (Still ask client to confirm before editing scope.)
                </p>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={resolutionDrafts[conflict.id] ?? ''}
                    onChange={(e) =>
                      setResolutionDrafts((prev) => ({ ...prev, [conflict.id]: e.target.value }))
                    }
                    placeholder="Record reviewer note (e.g., confirm with client on call)..."
                    aria-label={`Resolution note for ${conflict.topic} conflict`}
                    className="flex-1 min-w-[200px] rounded-lg border px-3 py-1.5 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const note = (resolutionDrafts[conflict.id] ?? '').trim();
                      resolveConflict(
                        conflict.id,
                        note || 'Flagged for client clarification before lock-in.',
                      );
                    }}
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  >
                    Save note
                  </button>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Split-screen desktop workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Sticky Original Source Panel (Desktop) */}
        <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-20">
          <SourceViewer
            originalText={analysis.originalText}
            activeFinding={activeFinding}
            highlightedSpans={highlightedSpans}
          />
        </aside>

        {/* Right Findings Stream */}
        <section className="lg:col-span-7 space-y-4">
          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter findings"
            className="flex flex-wrap gap-1.5 pb-1"
          >
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition"
                  style={{
                    backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-surface)',
                    borderColor: active ? 'var(--brand-primary)' : 'var(--border-subtle)',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {tab.label}
                  <span
                    className="rounded-full px-1.5 py-0.2 text-[10px]"
                    style={{
                      backgroundColor: active ? 'rgb(0 0 0 / 0.16)' : 'var(--bg-subtle)',
                      color: active ? '#ffffff' : 'var(--text-muted)',
                    }}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredFindings.length === 0 ? (
            <div className="surface-card p-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              No findings match this filter.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFindings.map((finding) => (
                <FindingCard
                  key={finding.id}
                  finding={finding}
                  onShowSource={handleMobileShowSource}
                />
              ))}
            </div>
          )}

          {/* Bottom navigation helpers */}
          <div className="surface-card p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              All findings remain synchronized with the brief, checklist, questions, and export previews.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/checklist"
                className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              >
                Checklist ({stats.totalTasks})
              </Link>
              <Link
                to="/questions"
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                Client Questions ({analysis.questions.filter((q) => q.selected).length})
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Mobile Source Drawer */}
      {mobileSourceOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end sm:items-center justify-center p-3"
          style={{ backgroundColor: 'rgb(15 23 42 / 0.6)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Original client request source viewer"
        >
          <div className="w-full max-w-xl max-h-[88vh] overflow-y-auto">
            <SourceViewer
              originalText={analysis.originalText}
              activeFinding={activeFinding}
              highlightedSpans={highlightedSpans}
              onCloseMobile={() => setMobileSourceOpen(false)}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
