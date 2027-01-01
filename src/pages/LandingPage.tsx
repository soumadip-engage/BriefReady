import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';

import {
  AlertTriangle,
  ArrowRight,
  FileText,
  GitBranch,
  ListChecks,
  Lock,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useReviewSession } from '../hooks/useReviewSession';
import { DEFAULT_EXAMPLE_REQUEST } from '../utils/constants';
import { analyzeRequest } from '../engine/analyze';
import { HeroTransformation } from '../components/HeroTransformation';
import { DotGridPattern } from '../components/ui/DotGridPattern';
import { BlurFade } from '../components/ui/BlurFade';

export function LandingPage() {
  const { runAnalysis } = useReviewSession();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  // Smooth scrolling via Lenis ONLY on the landing page (respects reduced-motion)
  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    if (typeof ResizeObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    // Touch scrolling is native. Load wheel smoothing only on precise pointing devices.
    if (!window.matchMedia('(pointer: fine)').matches) return;
    let disposed = false;
    let instance: import('lenis').default | undefined;
    void import('lenis')
      .then(({ default: Lenis }) => {
        if (!disposed)
          instance = new Lenis({
            duration: 1.05,
            smoothWheel: true,
            wheelMultiplier: 0.95,
            autoRaf: true,
          });
      })
      .catch(() => {
        /* Native scrolling remains available if the optional chunk fails. */
      });
    return () => {
      disposed = true;
      instance?.destroy();
    };
  }, [prefersReducedMotion]);

  // Real engine preview — zero hardcoded analysis output
  const livePreview = useMemo(() => {
    const out = analyzeRequest(DEFAULT_EXAMPLE_REQUEST, 1);
    return out.ok ? out.result : null;
  }, []);

  const handleTryExample = () => {
    const ok = runAnalysis(DEFAULT_EXAMPLE_REQUEST);
    if (ok) navigate('/review');
  };

  return (
    <div className="w-full">
      {/* Hero Section with original local SVG art & subtle DotGridPattern */}
      <section
        className="relative overflow-hidden hero-atmosphere border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <DotGridPattern className="text-indigo-500/70 dark:text-indigo-300/60" />
        <img
          src="./art/hero-workflow-bg.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 h-full w-full object-cover opacity-80 dark:opacity-55"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="br-panel-enter lg:col-span-6 space-y-6">
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-sm"
                style={{
                  backgroundColor: 'var(--mint-bg)',
                  borderColor: 'var(--mint-border)',
                  color: 'var(--mint-text)',
                }}
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                BriefReady 2.0 · Local analysis · Optional public research
              </div>

              <h1
                className="text-4xl font-extrabold tracking-tight leading-[1.1] sm:text-5xl lg:text-[3.35rem]"
                style={{ color: 'var(--text-primary)' }}
              >
                From unclear requests to{' '}
                <span className="brand-gradient-text">actionable project briefs.</span>
              </h1>

              <p
                className="text-base sm:text-lg leading-relaxed max-w-xl"
                style={{ color: 'var(--text-secondary)' }}
              >
                Convert messy client emails and chats into evidence-backed briefs, confirmed-only
                deliverable checklists, and prioritized clarification questions. Never silently turn
                an assumption into an agreed requirement.
              </p>

              {/* Color legend pills for instant clarity */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1"
                  style={{
                    backgroundColor: 'var(--confirmed-bg)',
                    borderColor: 'var(--confirmed-border)',
                    color: 'var(--confirmed-text)',
                  }}
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
                  Confirmed
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1"
                  style={{
                    backgroundColor: 'var(--unclear-bg)',
                    borderColor: 'var(--unclear-border)',
                    color: 'var(--unclear-text)',
                  }}
                >
                  <span className="h-2 w-2 rounded-full bg-amber-600" aria-hidden="true" />
                  Unclear
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1"
                  style={{
                    backgroundColor: 'var(--missing-bg)',
                    borderColor: 'var(--missing-border)',
                    color: 'var(--missing-text)',
                  }}
                >
                  <span className="h-2 w-2 rounded-full bg-rose-600" aria-hidden="true" />
                  Missing
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/workspace')}
                  className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
                  style={{
                    background:
                      'linear-gradient(120deg, var(--brand-primary), var(--brand-violet))',
                  }}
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
                  <Sparkles
                    className="h-4 w-4"
                    style={{ color: 'var(--brand-text)' }}
                    aria-hidden="true"
                  />
                  Try Example
                </button>
                <button type="button" onClick={() => window.dispatchEvent(new Event('briefready-discover'))}
                  className="rounded-xl px-3 py-3 text-sm font-semibold" style={{ color: 'var(--brand-text)' }}>
                  Explore an idea ↗
                </button>
              </div>

              <p
                className="text-xs flex items-center gap-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Client analysis stays local. Public searches require your approval.
              </p>
            </div>

            {/* Step-by-step Hero Transformation */}
            <div className="br-panel-enter lg:col-span-6">
              {livePreview && (
                <HeroTransformation analysis={livePreview} onTryExample={handleTryExample} />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Three-Step How It Works */}
      <section id="how-it-works" tabIndex={-1} className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <BlurFade className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <h2 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            How BriefReady works
          </h2>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
            A calm, three-step review workflow built for freelancers, designers, and small teams
            before estimating or writing code.
          </p>
        </BlurFade>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Paste the original message',
              desc: 'Drop one raw email or chat message (up to 10,000 characters). Local warnings flag sensitive data before analysis, and every character stays verbatim.',
              icon: MessageSquareText,
              accentBg: 'var(--brand-soft)',
              accentColor: 'var(--brand-text)',
            },
            {
              step: '02',
              title: 'Review verified evidence',
              desc: 'Every confirmed and unclear finding links to an exact UTF-16 quote. List negations, durations, future ideas, client tasks, conflicts, and gaps stay cleanly separated.',
              icon: ShieldCheck,
              accentBg: 'var(--mint-bg)',
              accentColor: 'var(--mint-text)',
            },
            {
              step: '03',
              title: 'Edit, verify & copy outputs',
              desc: 'Unsupported edits are flagged immediately. Copy the brief, confirmed-only checklist, prioritized client questions, or annotated working draft.',
              icon: FileText,
              accentBg: 'var(--missing-bg)',
              accentColor: 'var(--missing-text)',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <BlurFade key={item.step} delay={idx * 0.06}>
                <div className="surface-card h-full p-6 space-y-4 transition hover:-translate-y-0.5">
                  <div className="flex items-center justify-between">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ backgroundColor: item.accentBg, color: item.accentColor }}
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
              </BlurFade>
            );
          })}
        </div>
      </section>

      {/* Three Essential Innovations */}
      <section
        id="innovations" tabIndex={-1}
        className="relative overflow-hidden border-y py-16"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <img
          src="./art/workflow-accent.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute right-0 top-0 h-full w-auto max-w-[560px] object-contain opacity-65 dark:opacity-35"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <BlurFade className="max-w-2xl space-y-3 mb-10">
            <h2 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Built to stop silent assumptions
            </h2>
            <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
              Three dedicated safeguards protect your scope from the moment a message arrives to the
              moment you copy your reply.
            </p>
          </BlurFade>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {[
              {
                title: 'Multiple interpretation detection',
                desc: 'Requests like “add table booking” show realistic options — simple form, staff approval, or instant availability — without silently picking one for you.',
                icon: GitBranch,
                bg: 'var(--unclear-bg)',
                color: 'var(--unclear-text)',
              },
              {
                title: 'Continuous evidence verification',
                desc: 'Change “two-page” to “five-page” and BriefReady flags the +3 unsupported pages, pauses the task, blocks confirmed export, and offers Restore Original or Ask Client.',
                icon: AlertTriangle,
                bg: 'var(--missing-bg)',
                color: 'var(--missing-text)',
              },
              {
                title: 'Acceptance & completion planning',
                desc: 'Prompts for inbox destination, required fields, and pass checks — while recording client-stated tests and suppressing duplicate questions automatically.',
                icon: ListChecks,
                bg: 'var(--mint-bg)',
                color: 'var(--mint-text)',
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <BlurFade key={card.title} delay={idx * 0.06}>
                  <div className="surface-card h-full p-6 space-y-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ backgroundColor: card.bg, color: card.color }}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                      {card.title}
                    </h3>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {card.desc}
                    </p>
                  </div>
                </BlurFade>
              );
            })}
          </div>
        </div>
      </section>

      {/* Privacy & CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <BlurFade>
          <div className="surface-elevated relative overflow-hidden p-8 sm:p-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <img
              src="./art/workflow-accent.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute -right-10 -bottom-6 h-48 w-auto opacity-50 dark:opacity-25"
            />
            <div className="relative z-10 space-y-3 max-w-2xl">
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide"
                style={{
                  backgroundColor: 'var(--mint-bg)',
                  borderColor: 'var(--mint-border)',
                  color: 'var(--mint-text)',
                }}
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Privacy by architecture
              </div>
              <h2
                className="text-2xl sm:text-3xl font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                Ready to clarify your next client request?
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                No account, no backend, no API keys, and zero network transmission of client
                messages. Read our honest{' '}
                <Link
                  to="/privacy"
                  className="font-semibold underline"
                  style={{ color: 'var(--brand-text)' }}
                >
                  privacy and security boundaries
                </Link>
                .
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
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
                style={{
                  background: 'linear-gradient(120deg, var(--brand-primary), var(--brand-violet))',
                }}
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </BlurFade>
      </section>
    </div>
  );
}
