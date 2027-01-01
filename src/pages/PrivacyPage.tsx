import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Lock, ShieldCheck, Trash2 } from 'lucide-react';
import { useReviewSession } from '../hooks/useReviewSession';

export function PrivacyPage() {
  const { analysis, clearSession } = useReviewSession();
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0.96, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8"
    >
      <div className="space-y-2">
        <div
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--confirmed-bg)',
            borderColor: 'var(--confirmed-border)',
            color: 'var(--confirmed-text)',
          }}
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Local-first privacy architecture
        </div>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Privacy &amp; Security Boundaries
        </h1>
        <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          BriefReady is built for commercially sensitive project requests. Here is what our code
          protects — and the honest limits no web app can control.
        </p>
      </div>

      <section className="surface-card p-6 space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <ShieldCheck className="h-5 w-5" style={{ color: 'var(--confirmed-text)' }} aria-hidden="true" />
          What BriefReady enforces
        </h2>
        <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {[
            'All parsing, classification, conflict detection, and verification run locally in your browser using deterministic TypeScript rules.',
            'Guest mode uses local memory. Sign-in uses Supabase and stores the session in this tab. No account is required.',
            'Saving uploads the analyzed request, findings, edits, checklist and questions to Supabase in Ireland. Ten prior versions are kept. Chat and research stay local. Clear Session leaves cloud copies intact. Delete them in My projects.',
            'All pasted content is rendered strictly as inert plain text (never dangerouslySetInnerHTML). Script tags, HTML markup, and URLs are never executed or auto-opened.',
            'Input length is bounded to 10,000 characters without silent truncation.',
            'Optional public research sends only the keywords you approve to GitHub or Wikipedia. They may log searches and connection details. Device AI runs locally and may require a browser model download. Downloads and printed files remain outside Clear Session.',
            'Re-analyzing a new request increments the source revision and replaces prior analysis state completely so no stale data leaks across clients.',
          ].map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--confirmed-text)' }} aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="surface-card p-6 space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <AlertTriangle className="h-5 w-5" style={{ color: 'var(--unclear-text)' }} aria-hidden="true" />
          Honest limitations
        </h2>
        <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <li>
            <strong>System clipboard &amp; extensions:</strong> Clearing your BriefReady session
            removes data from app memory, but cannot clear text from your OS clipboard, browser
            extensions, screen recorders, or emails sent elsewhere.
          </li>
          <li>
            <strong>Not legal advice or perfect accuracy:</strong> Deterministic rule-based analysis
            works best on clear English website development requests. Always review findings manually
            before sending a quote or signing a contract.
          </li>
          <li>
            <strong>HTTP security headers:</strong> Static meta CSP protects scripts and
            connections inside the page; framing protections like <code>frame-ancestors &apos;none&apos;</code>{' '}
            require hosting-layer HTTP headers when deployed on platforms that support custom headers.
          </li>
        </ul>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 surface-card p-5">
        <div className="space-y-0.5">
          <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            Current session status
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {analysis
              ? `Revision #${analysis.sourceRevision} active in memory (${analysis.originalText.length.toLocaleString()} characters).`
              : 'No client request is currently loaded in memory.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {analysis && (
            <button
              type="button"
              onClick={clearSession}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white"
              style={{ backgroundColor: '#be123c' }}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear Session Now
            </button>
          )}
          <Link
            to="/workspace"
            className="rounded-xl border px-4 py-2 text-xs font-semibold"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            Back to Workspace
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
