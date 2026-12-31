import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ReviewSessionProvider } from './hooks/useReviewSession';
import { AppShell } from './components/AppShell';
import { LandingPage } from './pages/LandingPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { ReviewPage } from './pages/ReviewPage';
import { BriefPage } from './pages/BriefPage';
import { ChecklistPage } from './pages/ChecklistPage';
import { QuestionsPage } from './pages/QuestionsPage';
import { ExportPage } from './pages/ExportPage';
import { PrivacyPage } from './pages/PrivacyPage';

export function App() {
  return (
    <ReviewSessionProvider>
      <HashRouter>
        <AppShell>
          <Routes>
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
        </AppShell>
      </HashRouter>
    </ReviewSessionProvider>
  );
}

export default App;
