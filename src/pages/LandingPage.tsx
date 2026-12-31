import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  FileText,
  GitBranch,
  HelpCircle,
  ListChecks,
  Lock,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useReviewSession } from '../hooks/useReviewSession';
import { DEFAULT_EXAMPLE_REQUEST } from '../utils/constants';
import { analyzeRequest } from '../engine/analyze';

export function LandingPage() {
  const { runAnalysis } = useReviewSession();
  const navigate = useNavigate();

  // Live preview runs through the real local analysis engine — zero hardcoded analysis output
  const livePreview = useMemo(() => {
    const out = analyzeRequest(DEFAULT_EXAMPLE_REQUEST, 1);
    return out.ok ? out.result : null;
  }, []);

  const handleTryExample = () => {
    const ok = runAnalysis(DEFAULT_EXAMPLE_REQUEST);
    if (ok) navigate('/review');
  };

  const confirmedPreview = livePreview?.findings.filter(
    (f) => f.status === 'confirmed' && f.inclusion === 'included' && f.owner === 'builder',
  ) ?? [];
  const clientPreview = livePreview?.findings.filter(
    (f) => f.owner === 'client' && f.status === 'confirmed',
  ) ?? [];
  const excludedPreview = livePreview?.findings.filter((f) => f.inclusion === 'excluded') ?? [];
  const unclearPreview = livePreview?.findings.filter((f) => f.status === 'unclear') ?? [];
  const missingPreview = livePreview?.findings.filter((f) => f.status === 'missing') ?? [];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden subtle-grid-bg border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0.92, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 space-y-6"
            >
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--brand-text)',
                }}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                100% browser-based · Zero external AI APIs · No login required
              </div>

              <h1
                className="text-4xl font-extrabold tracking-tight leading-[1.12] sm:text-5xl"
                style={{ color: 'var(--text-primary)' }}
              >
                From unclear requests to{' '}
                <span style={{ color: 'var(--brand-text)' }}>actionable project briefs.</span>
              </h1>

              <p
                className="text-base sm:text-lg leading-relaxed max-w-xl"
                style={{ color: 'var(--text-secondary)' }}
              >
                Turn messy client emails and chats into evidence-backed briefs, verified deliverable
                checklists, and prioritized clarification questions. BriefReady never silently turns
                an assumption into an agreed requirement.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/workspace')}
                  className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleTryExample}
                  className="inline-flex items-center gap-2 rounded-xl border px-6 py-3 text-sm font-semibold transition hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Sparkles className="h-4 w-4" style={{ color: 'var(--brand-text)' }} aria-hidden="true" />
                  Try Example
                </button>
              </div>

              <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Client messages stay in browser memory only — nothing is stored or transmitted.
              </p>
            </motion.div>

            {/* Live Transformation Visual */}
            <motion.div
              initial={{ opacity: 0.92, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.04 }}
              className="lg:col-span-6"
            >
              <div className="surface-elevated overflow-hidden">
                {/* Raw message bar */}
                <div
                  className="border-b px-5 py-4 space-y-2"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                    <span className="inline-flex items-center gap-1.5">
                      <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                      Incoming client message
                    </span>
                    <span>Original preserved verbatim</span>
                  </div>
                  <p
                    className="rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    “Build a <mark className="evidence-unclear">modern</mark>{' '}
                    <mark className="evidence-confirmed">two-page</mark> café website with a{' '}
                    <mark className="evidence-confirmed">menu</mark> and a{' '}
                    <mark className="evidence-confirmed">contact form</mark>. We’ll send photos.{' '}
                    <mark className="evidence-excluded">No online payments.</mark>{' '}
                    <mark className="evidence-unclear">Maybe add booking later.</mark>{' '}
                    <mark className="evidence-unclear">Ideally live by Friday.</mark>”
                  </p>
                </div>

                {/* Live Brief Output */}
                <div className="p-5 space-y-3" style={{ backgroundColor: 'var(--bg-surface)' }}>
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--brand-text)' }}>
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      Structured brief (live engine output)
                    </span>
                    <span>Evidence-verified</span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div
                      className="rounded-xl border p-3 space-y-1.5"
                      style={{
                        backgroundColor: 'var(--confirmed-bg)',
                        borderColor: 'var(--confirmed-border)',
                      }}
                    >
                      <p className="text-xs font-bold flex items-center gap-1" style={{ color: 'var(--confirmed-text)' }}>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Confirmed tasks ({confirmedPreview.filter((f) => f.isDeliverable).length})
                      </p>
                      <ul className="text-xs space-y-0.5" style={{ color: 'var(--confirmed-text)' }}>
                        {confirmedPreview
                          .filter((f) => f.isDeliverable)
                          .slice(0, 3)
                          .map((f) => (
                            <li key={f.id}>• {f.currentValue}</li>
                          ))}
                      </ul>
                    </div>

                    <div
                      className="rounded-xl border p-3 space-y-1.5"
                      style={{
                        backgroundColor: 'var(--unclear-bg)',
                        borderColor: 'var(--unclear-border)',
                      }}
                    >
                      <p className="text-xs font-bold flex items-center gap-1" style={{ color: 'var(--unclear-text)' }}>
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        Unclear ({unclearPreview.length})
                      </p>
                      <ul className="text-xs space-y-0.5" style={{ color: 'var(--unclear-text)' }}>
                        {unclearPreview.slice(0, 3).map((f) => (
                          <li key={f.id}>• {f.title}</li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className="rounded-xl border p-3 space-y-1.5"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        borderColor: 'var(--border-strong)',
                      }}
                    >
                      <p className="text-xs font-bold flex items-center gap-1" style={{ color: 'var(--text-primary)' }}>
                        <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                        Excluded ({excludedPreview.length}) &amp; Client ({clientPreview.length})
                      </p>
                      <ul className="text-xs space-y-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {excludedPreview.slice(0, 1).map((f) => (
                          <li key={f.id}>• {f.currentValue}</li>
                        ))}
                        {clientPreview.slice(0, 1).map((f) => (
                          <li key={f.id} className="flex items-center gap-1">
                            <User className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{f.currentValue}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className="rounded-xl border p-3 space-y-1.5"
                      style={{
                        backgroundColor: 'var(--missing-bg)',
                        borderColor: 'var(--missing-border)',
                      }}
                    >
                      <p className="text-xs font-bold flex items-center gap-1" style={{ color: 'var(--missing-text)' }}>
                        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Missing decisions ({missingPreview.length})
                      </p>
                      <ul className="text-xs space-y-0.5" style={{ color: 'var(--missing-text)' }}>
                        {missingPreview.slice(0, 3).map((f) => (
                          <li key={f.id}>• {f.title}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Three-Step How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <h2 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            How BriefReady works
          </h2>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
            A transparent, three-step review workflow built for freelancers, designers, and small
            teams before estimating or writing code.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Paste the original message',
              desc: 'Drop one raw email or chat message (up to 10,000 characters). BriefReady keeps every character immutable in browser memory.',
              icon: MessageSquareText,
            },
            {
              step: '02',
              title: 'Review verified evidence',
              desc: 'Every confirmed and unclear finding links to an exact source span. Negations, future ideas, client tasks, conflicts, and gaps stay cleanly separated.',
              icon: ShieldCheck,
            },
            {
              step: '03',
              title: 'Edit, verify & copy outputs',
              desc: 'Unsupported edits are flagged immediately. Copy the brief, confirmed-only checklist, prioritized client questions, or annotated working draft.',
              icon: FileText,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="surface-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-text)' }}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span
                    className="text-xs font-bold tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Three Essential Innovations */}
      <section
        id="innovations"
        className="border-y py-16"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl space-y-3 mb-10">
            <h2 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Built to stop silent assumptions
            </h2>
            <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
              Three dedicated safeguards protect your scope from the moment a message arrives to
              the moment you copy your reply.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="surface-card p-6 space-y-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: 'var(--unclear-bg)', color: 'var(--unclear-text)' }}
              >
                <GitBranch className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                Multiple interpretation detection
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Requests like “add table booking” show realistic options — simple form, staff
                approval, or instant availability — without silently picking one for you.
              </p>
            </div>

            <div className="surface-card p-6 space-y-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger-text)' }}
              >
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                Continuous evidence verification
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Change “two-page” to “five-page” and BriefReady flags the +3 unsupported pages,
                pauses the task, blocks confirmed export, and offers Restore Original or Ask Client.
              </p>
            </div>

            <div className="surface-card p-6 space-y-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-text)' }}
              >
                <ListChecks className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                Acceptance &amp; completion planning
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Prompts for inbox destination, required fields, and pass checks — while recording
                client-stated tests and suppressing duplicate questions automatically.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="surface-elevated p-8 sm:p-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--confirmed-text)' }}>
              <Lock className="h-4 w-4" aria-hidden="true" />
              Privacy by architecture
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Ready to clarify your next client request?
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              No account, no backend, no API keys, and zero network transmission of client messages.
              Read our honest{' '}
              <Link to="/privacy" className="font-semibold underline" style={{ color: 'var(--brand-text)' }}>
                privacy and security boundaries
              </Link>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={handleTryExample}
              className="rounded-xl border px-5 py-3 text-sm font-semibold transition hover:opacity-90"
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              Try Example
            </button>
            <button
              type="button"
              onClick={() => navigate('/workspace')}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:opacity-95"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              Open Workspace
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
