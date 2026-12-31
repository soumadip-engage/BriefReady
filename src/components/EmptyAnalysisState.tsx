import { useNavigate } from 'react-router-dom';
import { FileSearch, Sparkles } from 'lucide-react';
import { useReviewSession } from '../hooks/useReviewSession';
import { DEFAULT_EXAMPLE_REQUEST } from '../utils/constants';

interface EmptyAnalysisStateProps {
  title: string;
  description: string;
}

export function EmptyAnalysisState({ title, description }: EmptyAnalysisStateProps) {
  const { runAnalysis } = useReviewSession();
  const navigate = useNavigate();

  const handleLoadDemo = () => {
    const ok = runAnalysis(DEFAULT_EXAMPLE_REQUEST);
    if (ok) navigate('/review');
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="surface-card p-8 text-center space-y-5">
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-text)' }}
        >
          <FileSearch className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {description}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/workspace')}
            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            Paste a request
          </button>
          <button
            type="button"
            onClick={handleLoadDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border px-5 py-2.5 text-sm font-semibold transition hover:opacity-90"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            <Sparkles className="h-4 w-4" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
            Try Example
          </button>
        </div>
      </div>
    </div>
  );
}
