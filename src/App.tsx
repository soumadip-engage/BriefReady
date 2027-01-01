import './cloud/cloud.css';
import { Launcher } from './studio/Launcher';
import { lazy, Suspense } from 'react';
import { HashRouter, useLocation, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ReviewSessionProvider } from './hooks/useReviewSession';
import { AppShell } from './components/AppShell';
import { LandingPage } from './pages/LandingPage';

const WorkspacePage = lazy(() =>
  import('./pages/WorkspacePage').then((m) => ({ default: m.WorkspacePage })),
);
const ReviewPage = lazy(() =>
  import('./pages/ReviewPage').then((m) => ({ default: m.ReviewPage })),
);
const BriefPage = lazy(() => import('./pages/BriefPage').then((m) => ({ default: m.BriefPage })));
const ChecklistPage = lazy(() =>
  import('./pages/ChecklistPage').then((m) => ({ default: m.ChecklistPage })),
);
const QuestionsPage = lazy(() =>
  import('./pages/QuestionsPage').then((m) => ({ default: m.QuestionsPage })),
);
const ExportPage = lazy(() =>
  import('./pages/ExportPage').then((m) => ({ default: m.ExportPage })),
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);

const Cloud = lazy(() => import('./cloud/Cloud'));
function Account() {
  const { pathname } = useLocation();
  return pathname === '/account' ||
    sessionStorage.getItem('br-auth') ||
    /[?&](code|error|token_hash)=/.test(location.search) ? (
    <Cloud />
  ) : null;
}
function RouteLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-4xl px-4 py-16 text-center text-sm"
      style={{ color: 'var(--text-muted)' }}
    >
      Loading workspace…
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ReviewSessionProvider>
        <HashRouter>
          <AppShell>
            <Suspense fallback={<RouteLoader />}>
              <Account />
              <Routes>
                <Route path="/account" element={null} />
                <Route path="/" element={<LandingPage />} />
                <Route path="/workspace" element={<WorkspacePage />} />
                <Route path="/review" element={<ReviewPage />} />
                <Route path="/brief" element={<BriefPage />} />
                <Route path="/checklist" element={<ChecklistPage />} />
                <Route path="/questions" element={<QuestionsPage />} />
                <Route path="/export" element={<ExportPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </AppShell>
          <Launcher />
        </HashRouter>
      </ReviewSessionProvider>
    </MotionConfig>
  );
}

export default App;
