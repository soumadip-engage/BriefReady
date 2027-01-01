import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Check, Copy, Eye, EyeOff, FileText, ShieldCheck } from 'lucide-react';
import { useReviewSession } from '../hooks/useReviewSession';
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import { FindingCard } from '../components/FindingCard';
import { buildExportPayload } from '../engine/exporter';
import { isEligibleChecklistTask, isEligibleForConfirmedExport } from '../engine/evidenceVerifier';
import { writeTextToClipboard } from '../utils/clipboard';

export function BriefPage() {
  const { analysis, updateOverview, notify } = useReviewSession();
  const [showPreview, setShowPreview] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const briefExport = useMemo(
    () => (analysis ? buildExportPayload(analysis, 'brief') : null),
    [analysis],
  );

  if (!analysis || !briefExport) {
    return (
      <EmptyAnalysisState
        title="No project brief yet"
        description="Analyze a client request first to generate an editable, evidence-verified project brief."
      />
    );
  }

  const active = analysis.findings.filter((f) => !f.dismissed);
  const verified = active.filter((f) => isEligibleForConfirmedExport(f, analysis.originalText));
  const confirmedScope = verified.filter(
    (f) =>
      f.inclusion === 'included' &&
      (f.category === 'project_type' || f.category === 'page_count' || f.category === 'pages'),
  );
  const deliverables = active.filter((f) => isEligibleChecklistTask(f, analysis.originalText));
  const features = verified.filter(
    (f) => f.inclusion === 'included' && (f.category === 'feature' || f.category === 'functional'),
  );
  const constraints = verified.filter(
    (f) =>
      f.inclusion === 'included' &&
      (f.category === 'budget' ||
        f.category === 'technical_constraint' ||
        f.category === 'non_functional'),
  );
  const clientResp = verified.filter((f) => f.owner === 'client');
  const exclusions = verified.filter((f) => f.inclusion === 'excluded');
  const timeline = verified.filter((f) => f.category === 'timeline' && f.inclusion === 'included');
  const acceptance = verified.filter(
    (f) => f.category === 'acceptance' || f.category === 'approval',
  );
  const openDecisions = active.filter(
    (f) =>
      f.status === 'missing' ||
      f.status === 'unclear' ||
      f.pendingEdit !== null ||
      f.isHeldForConflict,
  );

  const handleCopy = async () => {
    setCopyError(null);
    const res = await writeTextToClipboard(briefExport.content);
    if (!res.ok) {
      setCopyError(res.reason ?? 'Copy blocked. Select the preview text and copy manually.');
      return;
    }
    setCopied(true);
    notify('Complete project brief copied to clipboard.');
    window.setTimeout(() => setCopied(false), 2200);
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
          <p
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: 'var(--brand-text)' }}
          >
            Editable Project Brief
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {analysis.projectType}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Unresolved decisions remain marked <strong>“To be confirmed.”</strong> Unsupported edits
            are withheld from Confirmed Scope automatically.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {showPreview ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
            {showPreview ? 'Hide live preview' : 'Show live preview'}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition hover:opacity-95"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            {copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            {copied ? 'Copied Brief' : 'Copy Brief'}
          </button>
        </div>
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
          {copyError}
        </div>
      )}

      <div className={`grid grid-cols-1 gap-6 ${showPreview ? 'lg:grid-cols-12' : ''} items-start`}>
        {/* Editable Brief Sections */}
        <div className={`${showPreview ? 'lg:col-span-7' : ''} space-y-5`}>
          {/* 1. Overview */}
          <nav className="brief-outline" aria-label="Brief outline">
            {[
              'Overview',
              'Scope',
              'Deliverables',
              'Features',
              'Constraints',
              'Responsibilities',
              'Exclusions',
              'Timeline',
              'Acceptance',
              'Decisions',
            ].map((label, i) => (
              <button
                key={label}
                onClick={() => {
                  const section = document.getElementById('brief-part-' + (i + 1));
                  section?.focus();
                  section?.scrollIntoView({ block: 'start' });
                }}
              >
                {i + 1} · {label}
              </button>
            ))}
          </nav>
          <section id="brief-part-1" tabIndex={-1} className="surface-card p-5 space-y-2.5">
            <label
              htmlFor="brief-overview"
              className="text-sm font-bold block"
              style={{ color: 'var(--text-primary)' }}
            >
              1. Project overview
            </label>
            <textarea
              id="brief-overview"
              rows={3}
              value={analysis.overviewSummary}
              onChange={(e) => updateOverview(e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
          </section>

          <BriefSection
            title="2. Confirmed scope"
            items={confirmedScope}
            emptyLabel="To be confirmed."
          />
          <BriefSection
            title="3. Confirmed deliverables"
            items={deliverables}
            emptyLabel="To be confirmed."
          />
          <BriefSection
            title="4. Features & functional requirements"
            items={features}
            emptyLabel="To be confirmed."
          />
          <BriefSection
            title="5. Constraints (budget, platform & NFRs)"
            items={constraints}
            emptyLabel="To be confirmed."
          />
          <BriefSection
            title="6. Client responsibilities"
            items={clientResp}
            emptyLabel="To be confirmed."
          />
          <BriefSection
            title="7. Exclusions (out of scope)"
            items={exclusions}
            emptyLabel="None explicitly stated yet."
          />
          <BriefSection
            title="8. Timeline and deadline"
            items={timeline}
            emptyLabel="To be confirmed."
          />
          <BriefSection
            title="9. Acceptance criteria & approval"
            items={acceptance}
            emptyLabel="To be confirmed."
          />
          <BriefSection
            title="10. Open decisions & pending proposals"
            items={openDecisions}
            emptyLabel="None outstanding."
            note="Items here are NOT confirmed and are withheld from Confirmed Scope until clarified."
          />
        </div>

        {/* Live Copy Preview */}
        {showPreview && (
          <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-3">
            <div className="surface-card overflow-hidden">
              <div
                className="flex items-center justify-between gap-2 border-b px-4 py-3"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
              >
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <FileText
                    className="h-4 w-4"
                    style={{ color: 'var(--brand-primary)' }}
                    aria-hidden="true"
                  />
                  Live Copy Preview (Exact output)
                </span>
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-semibold"
                  style={{ color: 'var(--confirmed-text)' }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {briefExport.verifiedEvidenceCount} verified
                </span>
              </div>
              <textarea
                readOnly
                aria-label="Live project brief copy preview"
                value={briefExport.content}
                className="w-full h-[520px] p-4 font-mono text-xs leading-relaxed resize-y border-0 focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              />
              <div
                className="flex items-center justify-between border-t px-4 py-2.5 text-[11px]"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
              >
                <span>
                  Withheld proposals/conflicts: <strong>{briefExport.withheldProposalCount}</strong>
                </span>
                <Link
                  to="/export"
                  className="font-semibold underline"
                  style={{ color: 'var(--brand-text)' }}
                >
                  All export formats
                </Link>
              </div>
            </div>
          </aside>
        )}
      </div>
    </motion.div>
  );
}

function BriefSection({
  title,
  items,
  emptyLabel,
  note,
}: {
  title: string;
  items: NonNullable<ReturnType<typeof useReviewSession>['analysis']>['findings'];
  emptyLabel: string;
  note?: string;
}) {
  return (
    <section
      id={'brief-part-' + title.split('.')[0]}
      tabIndex={-1}
      className="surface-card p-5 space-y-3"
    >
      <div className="space-y-0.5">
        <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h2>
        {note && (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {note}
          </p>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>
          {emptyLabel}
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <FindingCard key={item.id} finding={item} compact />
          ))}
        </div>
      )}
    </section>
  );
}
