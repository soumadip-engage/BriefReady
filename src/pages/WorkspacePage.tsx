import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  ClipboardPaste,
  Eraser,
  Lock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useReviewSession } from '../hooks/useReviewSession';
import {
  DEFAULT_EXAMPLE_REQUEST,
  MAX_INPUT_CHARS,
  QUICK_SAMPLES,
} from '../utils/constants';
import { readTextFromClipboard } from '../utils/clipboard';
import { containsPotentialHtmlOrScript } from '../utils/id';
import {
  detectSensitiveDataCategories,
  formatSensitiveWarning,
} from '../utils/privacyCheck';

export function WorkspacePage() {
  const { draftInput, setDraftInput, lastError, setLastError, runAnalysis, notify } =
    useReviewSession();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [clipboardNotice, setClipboardNotice] = useState<string | null>(null);

  const charCount = draftInput.length;
  const isOversized = charCount > MAX_INPUT_CHARS;
  const pct = Math.min(100, Math.round((charCount / MAX_INPUT_CHARS) * 100));
  const hasMarkup = containsPotentialHtmlOrScript(draftInput);
  const sensitiveCategories = detectSensitiveDataCategories(draftInput);

  const handlePaste = async () => {
    setClipboardNotice(null);
    const result = await readTextFromClipboard();
    if (!result.ok) {
      setClipboardNotice(result.reason ?? 'Could not read clipboard. Paste manually with Ctrl+V.');
      return;
    }
    setDraftInput(result.text ?? '');
    setLastError(null);
    notify('Pasted text from clipboard (not transmitted anywhere).');
  };

  const handleLoadExample = (text = DEFAULT_EXAMPLE_REQUEST) => {
    setDraftInput(text);
    setLastError(null);
    setClipboardNotice(null);
  };

  const handleClear = () => {
    setDraftInput('');
    setLastError(null);
    setClipboardNotice(null);
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = runAnalysis(draftInput);
    if (ok) {
      navigate('/review');
    }
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0.96, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8"
    >
      <div className="space-y-2">
        <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Request Input Workspace
        </h1>
        <p className="text-sm sm:text-base max-w-2xl" style={{ color: 'var(--text-muted)' }}>
          Paste one client email or chat message below. BriefReady preserves your original wording
          verbatim and classifies every requirement locally in your browser.
        </p>
      </div>

      {/* Privacy Notice */}
      <div
        className="flex items-start gap-3 rounded-xl border px-4 py-3 text-xs leading-relaxed"
        style={{
          backgroundColor: 'var(--brand-soft)',
          borderColor: 'color-mix(in srgb, var(--brand-primary) 25%, transparent)',
          color: 'var(--text-secondary)',
        }}
      >
        <Lock className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
        <p>
          <strong style={{ color: 'var(--text-primary)' }}>Privacy note:</strong> Processing happens
          locally in browser memory only (nothing is saved to browser storage or sent to servers).
          Still, please remove passwords, API keys, payment numbers, or sensitive personal data
          before pasting any client message.
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="surface-card p-5 sm:p-6 space-y-5">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="client-request-input"
            className="text-sm font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            Client project request
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePaste}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
              Paste from clipboard
            </button>
            <button
              type="button"
              onClick={() => handleLoadExample(DEFAULT_EXAMPLE_REQUEST)}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'var(--brand-soft)',
                borderColor: 'color-mix(in srgb, var(--brand-primary) 28%, transparent)',
                color: 'var(--brand-text)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Load Example
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <textarea
          id="client-request-input"
          name="client-request"
          rows={9}
          value={draftInput}
          onChange={(e) => {
            setDraftInput(e.target.value);
            if (lastError) setLastError(null);
          }}
          aria-invalid={Boolean(lastError || isOversized)}
          aria-describedby="request-char-count request-error-region"
          placeholder="Example: Build a modern two-page café website with a menu and a contact form. We’ll send photos. No online payments. Maybe add booking later. Ideally live by Friday."
          className="w-full rounded-xl border px-4 py-3.5 text-sm leading-relaxed transition focus:border-indigo-500"
          style={{
            backgroundColor: 'var(--bg-page)',
            borderColor: lastError || isOversized ? '#be123c' : 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        />

        {/* Character Counter & Meter */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              id="request-char-count"
              className="font-medium"
              style={{ color: isOversized ? 'var(--danger-text)' : 'var(--text-muted)' }}
            >
              {charCount.toLocaleString()} / {MAX_INPUT_CHARS.toLocaleString()} characters
              {isOversized && ' — exceeds maximum (original text is NOT truncated)'}
            </span>
            <span style={{ color: 'var(--text-muted)' }}>One pasted request at a time</span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${pct}%`,
                backgroundColor: isOversized
                  ? '#be123c'
                  : pct > 85
                    ? '#d97706'
                    : 'var(--brand-primary)',
              }}
            />
          </div>
        </div>

        {/* Warnings / Errors */}
        {clipboardNotice && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs"
            style={{
              backgroundColor: 'var(--unclear-bg)',
              borderColor: 'var(--unclear-border)',
              color: 'var(--unclear-text)',
            }}
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{clipboardNotice}</span>
          </div>
        )}

        {sensitiveCategories.length > 0 && (
          <div
            role="status"
            aria-label="Sensitive data warning"
            className="flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--unclear-bg)',
              borderColor: 'var(--unclear-border)',
              color: 'var(--unclear-text)',
            }}
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{formatSensitiveWarning(sensitiveCategories)}</span>
          </div>
        )}

        {hasMarkup && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-secondary)',
            }}
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              HTML/script-like text detected. BriefReady renders all client requests strictly as
              inert plain text and never executes pasted markup or links.
            </span>
          </div>
        )}

        <div id="request-error-region">
          {lastError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--danger-bg)',
                borderColor: 'var(--danger-border)',
                color: 'var(--danger-text)',
              }}
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{lastError}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Re-analyzing replaces the previous review cleanly so no stale findings remain.
          </p>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            Analyze Request
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      {/* Quick Synthetic Sample Requests */}
      <section className="space-y-3" aria-label="Sample client requests">
        <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
          Quick sample requests
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {QUICK_SAMPLES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => handleLoadExample(sample.text)}
              className="surface-card p-4 text-left space-y-1 transition hover:border-indigo-400"
            >
              <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {sample.label}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {sample.description}
              </p>
            </button>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
