import {CircleUserRound} from 'lucide-react'
import {
  Lightbulb,
  Network,
  Globe,
  ChartPie,
  GitCompare,
  BookOpen,
  Compass,
  PanelLeft,
} from 'lucide-react';
import type { Tab } from '../studio/assistant';
import '../styles/premium.css';
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  Download,
  FileText,
  Lock,
  Menu,
  MessageSquareText,
  Moon,
  PenLine,
  SearchCheck,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { useTheme } from '../hooks/useTheme';
import { useReviewSession } from '../hooks/useReviewSession';
import { APP_INFO } from '../utils/constants';

const shortcuts = [
  ['Discovery', 'Idea discovery', Lightbulb],
  ['Plan', 'Readiness & risks', ChartPie],
  ['Research', 'Public research', Globe],
  ['Map', 'Scope map', Network],
  ['Replies', 'Compare replies', GitCompare],
  ['Blueprint', 'Blueprint', BookOpen],
  ['Tour', 'Guided tour', Compass],
] as const;
function StudioLinks({ close }: { close?: () => void }) {
  return (
    <div className="shortcuts">
      <small>Studio</small>
      {shortcuts.map(([tab, label, Icon]) => (
        <button
          key={tab}
          aria-label={label}
          title={label}
          onClick={() => {
            close?.();
            window.dispatchEvent(new CustomEvent<Tab>('briefready-tab', { detail: tab }));
          }}
        >
          <Icon size={16} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
const PRIMARY_NAV = [
  { to: '/workspace', label: 'Workspace', icon: PenLine },
  { to: '/review', label: 'Review', icon: SearchCheck },
  { to: '/brief', label: 'Brief', icon: FileText },
  { to: '/checklist', label: 'Checklist', icon: CheckSquare },
  { to: '/questions', label: 'Questions', icon: MessageSquareText },
  { to: '/export', label: 'Export', icon: Download },
];

// HashRouter owns the URL fragment. Keep local keyboard jumps inside this route.
function jumpWithinPage(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  const target = document.getElementById(event.currentTarget.hash.slice(1));
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start', behavior: 'instant' });
}

export function AppShell({ children }: { children: ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { analysis, stats, clearSession, toastMessage, dismissToast } = useReviewSession();
  const [compact, collapse] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  const isLanding = location.pathname === '/';

  const handleConfirmClear = () => {
    clearSession();
    setConfirmClearOpen(false);
    setMobileMenuOpen(false);
    if (location.pathname !== '/' && location.pathname !== '/workspace') {
      navigate('/workspace');
    }
  };

  return (
    <div
      data-screen={location.pathname.slice(1)}
      data-compact={compact}
      className={`min-h-screen flex flex-col ${isLanding ? 'landing-shell' : 'app-space'}`}
      style={{ backgroundColor: 'var(--bg-page)' }}
    >
      <a href="#main-content" onClick={jumpWithinPage} className="skip-link">
        Skip to main content
      </a>

      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 90%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="shrink-0 focus-visible:rounded-lg" aria-label="BriefReady home">
            <Logo size={34} />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {isLanding ? (
              <>
                <a
                  href="#how-it-works"
                  onClick={jumpWithinPage}
                  className="rounded-lg px-3 py-2 text-sm font-medium transition hover:opacity-80"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  How it works
                </a>
                <a
                  href="#innovations"
                  onClick={jumpWithinPage}
                  className="rounded-lg px-3 py-2 text-sm font-medium transition hover:opacity-80"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Features
                </a>
                <Link
                  to="/privacy"
                  className="rounded-lg px-3 py-2 text-sm font-medium transition hover:opacity-80"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Privacy
                </Link>
              </>
            ) : (
              PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const badgeCount =
                  item.to === '/review'
                    ? stats?.unsupportedChanges || stats?.conflicts || undefined
                    : item.to === '/checklist'
                      ? stats?.totalTasks
                      : item.to === '/questions'
                        ? analysis?.questions.filter((q) => q.selected && !q.suppressed).length
                        : undefined;
                return (
                  <NavLink
                    title={item.label}
                    aria-label={compact ? item.label : undefined}
                    key={item.to}
                    to={item.to}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition"
                    style={({ isActive }) => ({
                      backgroundColor: isActive ? 'var(--brand-soft)' : 'transparent',
                      color: isActive ? 'var(--brand-text)' : 'var(--text-secondary)',
                    })}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                    {badgeCount !== undefined && badgeCount > 0 && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none"
                        style={{
                          backgroundColor:
                            item.to === '/review' && (stats?.unsupportedChanges || stats?.conflicts)
                              ? 'var(--danger-bg)'
                              : 'var(--bg-subtle)',
                          color:
                            item.to === '/review' && (stats?.unsupportedChanges || stats?.conflicts)
                              ? 'var(--danger-text)'
                              : 'var(--text-secondary)',
                        }}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </NavLink>
                );
              })
            )}
            {!isLanding && (
              <>
                <StudioLinks />
                <button
                  className="fold-nav"
                  aria-label="Compact navigation"
                  aria-pressed={compact}
                  onClick={() => collapse(!compact)}
                >
                  <PanelLeft size={16} />
                  <span>Compact navigation</span>
                </button>
              </>
            )}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Link className="cloud-entry" to="/account" title="Account and projects" aria-label="My projects and account"><CircleUserRound size={19}/><span>My projects</span></Link>
            {analysis && (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition hover:opacity-90"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear Session
              </button>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border transition hover:opacity-90"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            {isLanding && (
              <Link
                to="/workspace"
                className="hidden sm:inline-flex items-center rounded-lg px-3.5 py-2 text-sm font-semibold text-white transition hover:opacity-95"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                Get Started
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t px-4 py-3 space-y-1"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium"
                  style={({ isActive }) => ({
                    backgroundColor: isActive ? 'var(--brand-soft)' : 'transparent',
                    color: isActive ? 'var(--brand-primary)' : 'var(--text-secondary)',
                  })}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </NavLink>
              );
            })}
            <StudioLinks close={() => setMobileMenuOpen(false)} />
            <NavLink
              to="/privacy"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              Privacy &amp; Security
            </NavLink>
            {analysis && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setConfirmClearOpen(true);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold"
                style={{ color: 'var(--danger-text)' }}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear Session
              </button>
            )}
          </nav>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 w-full">
        {children}
      </main>

      {/* Clear Session Confirmation Dialog */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgb(15 23 42 / 0.55)' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-session-title"
        >
          <div className="surface-elevated w-full max-w-md p-6 space-y-4">
            <h2
              id="clear-session-title"
              className="text-lg font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              Clear current session?
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              This removes the pasted client request, all extracted findings, edits, checklist
              states, and clarification questions from browser memory. Cloud copies are kept. Clearing BriefReady
              cannot erase your system clipboard, browser extensions, or messages sent elsewhere.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="rounded-lg border px-4 py-2 text-sm font-medium"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-secondary)',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="rounded-lg px-4 py-2 text-sm font-semibold text-white"
                style={{ backgroundColor: '#be123c' }}
              >
                Clear Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live region toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-full border pl-4 pr-2.5 py-2 text-xs font-semibold shadow-lg max-w-[92vw]"
          style={{
            backgroundColor: 'var(--text-primary)',
            color: 'var(--bg-page)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <span className="truncate">{toastMessage}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="rounded-full p-0.5 opacity-80 hover:opacity-100 transition shrink-0"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <footer
        className="border-t py-8 mt-12"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <Logo size={26} />
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {APP_INFO.tagline} Local analysis, optional cloud storage, no
              tracking.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium">
            <Link
              to="/workspace"
              className="hover:underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              Workspace
            </Link>
            <Link
              to="/privacy"
              className="hover:underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              Privacy &amp; Security
            </Link>
            <a
              href={APP_INFO.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              GitHub Repository
            </a>
            <span style={{ color: 'var(--text-muted)' }}>
              Built by Team <strong>{APP_INFO.team}</strong> · {APP_INFO.event}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
