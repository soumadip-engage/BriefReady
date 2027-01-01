import { Suspense, lazy, useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useReviewSession } from '../hooks/useReviewSession';
import type { Tab } from './assistant';
import './Studio.css';
const Studio = lazy(() => import('./Studio'));
function Button() {
  const [mode, show] = useState<Tab | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function jump(event: Event) {
      const next = (event as CustomEvent<Tab>).detail;
      show(next);
      setOpen(true);
    }
    window.addEventListener('briefready-tab', jump);
    return () => window.removeEventListener('briefready-tab', jump);
  }, []);
  useEffect(() => {
    function discover() {
      show('Discovery');
      setOpen(true);
    }
    window.addEventListener('briefready-discover', discover);
    return () => window.removeEventListener('briefready-discover', discover);
  }, []);
  return (
    <>
      <button
        className="bb-launch"
        aria-label="Open BriefBuddy"
        aria-haspopup="dialog"
        onClick={() => {
          show('Chat');
          setOpen(true);
        }}
      >
        <Sparkles size={20} aria-hidden="true" />
        <span>BriefBuddy</span>
      </button>
      {mode && (
        <Suspense
          fallback={
            <div role="status" className="bb-tour">
              Opening BriefBuddy…
            </div>
          }
        >
          <Studio open={open} start={mode} close={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
export function Launcher() {
  const { sessionId } = useReviewSession();
  return <Button key={sessionId} />;
}
