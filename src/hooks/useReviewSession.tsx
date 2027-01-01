import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  AnalysisResult,
  ClientQuestion,
  EvidenceSpan,
  Finding,
  QuestionPriority,
  ReviewStats,
} from '../types/brief';
import {
  analyzeRequest,
  computeReviewStats,
  createManualFinding,
  type ManualFindingInput,
} from '../engine/analyze';
import {
  applyFindingEdit,
  buildProposedChangeQuestionText,
  restoreFindingOriginal,
} from '../engine/evidenceVerifier';
import { nextDeterministicId } from '../utils/id';

interface ReviewSessionContextValue {
  sessionId: number;
  draftInput: string;
  setDraftInput: (value: string) => void;
  analysis: AnalysisResult | null;
  stats: ReviewStats | null;
  lastError: string | null;
  setLastError: (msg: string | null) => void;
  toastMessage: string | null;
  notify: (msg: string) => void;
  dismissToast: () => void;
  selectedFindingId: string | null;
  setSelectedFindingId: (id: string | null) => void;
  highlightedSpans: EvidenceSpan[];
  highlightFinding: (findingId: string | null) => void;
  runAnalysis: (textOverride?: string) => boolean;
  clearSession: () => void;
  resume: (saved: AnalysisResult) => void;
  editFinding: (findingId: string, newValue: string) => void;
  restoreFinding: (findingId: string) => void;
  askClientAboutFinding: (findingId: string) => string | null;
  toggleTaskComplete: (findingId: string) => void;
  dismissFinding: (findingId: string, reason?: string) => void;
  undismissFinding: (findingId: string) => void;
  addManualFinding: (input: Omit<ManualFindingInput, 'originalText' | 'sourceRevision'>) => Finding | null;
  resolveConflict: (conflictId: string, note: string) => void;
  updateOverview: (summary: string) => void;
  updateQuestion: (questionId: string, patch: Partial<Pick<ClientQuestion, 'text' | 'priority' | 'selected'>>) => void;
  addQuestion: (text: string, priority: QuestionPriority, context?: string) => string;
  removeQuestion: (questionId: string) => void;
  reorderQuestion: (questionId: string, direction: 'up' | 'down') => void;
  setAllQuestionsSelected: (selected: boolean) => void;
}

const ReviewSessionContext = createContext<ReviewSessionContextValue | null>(null);

/**
 * In-memory single source of truth for BriefReady.
 * Strictly avoids localStorage, sessionStorage, cookies, IndexedDB, and URL params
 * for any client request content, findings, edits, or questions.
 */
export function ReviewSessionProvider({ children }: { children: ReactNode }) {
  const [sessionId, resetStudio] = useState(0);
  const [draftInput, setDraftInput] = useState<string>('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const revisionRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);

  const dismissToast = useCallback(() => {
    setToastMessage(null);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  const runAnalysis = useCallback(
    (textOverride?: string): boolean => {
      const targetText = textOverride !== undefined ? textOverride : draftInput;
      const nextRev = revisionRef.current + 1;
      const outcome = analyzeRequest(targetText, nextRev);
      if (!outcome.ok) {
        setLastError(outcome.error);
        return false;
      }
      revisionRef.current = nextRev;
      setDraftInput(targetText);
      // Completely replace prior state so zero stale findings, edits, or questions persist
      resetStudio(n => n + 1);
      setAnalysis(outcome.result);
      setSelectedFindingId(null);
      setLastError(null);
      notify('Request analyzed locally in your browser.');
      return true;
    },
    [draftInput, notify],
  );

  const clearSession = useCallback(() => {
    resetStudio(n => n + 1);
    revisionRef.current = 0;
    setDraftInput('');
    setAnalysis(null);
    setSelectedFindingId(null);
    setLastError(null);
    notify('Session cleared from memory.');
  }, [notify]);

  const highlightFinding = useCallback((findingId: string | null) => {
    setSelectedFindingId(findingId);
  }, []);

  // A proposal belongs to one particular edit. Never send it after undo or replacement.
  const reviseFinding = useCallback((findingId: string, newValue?: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const current = prev.findings.find(f => f.id === findingId);
      if (!current || (newValue !== undefined && newValue === current.currentValue)) return prev;
      const next = newValue === undefined
        ? restoreFindingOriginal(current, prev.originalText)
        : applyFindingEdit(current, newValue, prev.originalText);
      const questions = prev.questions.filter(q =>
        q.category !== 'change_request' || !q.relatedFindingIds.includes(findingId)
      );
      const relatedQuestionId = questions.find(q => q.relatedFindingIds.includes(findingId))?.id ?? null;
      return {
        ...prev,
        findings: prev.findings.map(f => f.id === findingId ? {...next, relatedQuestionId} : f),
        questions: questions.map((q,order) => ({...q, order})),
      };
    });
  }, []);
  const editFinding = reviseFinding;
  const restoreFinding = useCallback((findingId: string) => {
    reviseFinding(findingId);
    notify('Restored original source-supported requirement.');
  }, [notify, reviseFinding]);

  const askClientAboutFinding = useCallback(
    (findingId: string): string | null => {
      let createdId: string | null = null;
      setAnalysis((prev) => {
        if (!prev) return prev;
        const finding = prev.findings.find((f) => f.id === findingId);
        if (!finding) return prev;

        const qText = buildProposedChangeQuestionText(finding);
        const existingSame = prev.questions.find(
          (q) =>
            q.relatedFindingIds.includes(findingId) &&
            q.text.toLowerCase() === qText.toLowerCase(),
        );
        if (existingSame) {
          createdId = existingSame.id;
          return {
            ...prev,
            questions: prev.questions.map((q) =>
              q.id === existingSame.id ? { ...q, selected: true, priority: 'high' } : q,
            ),
          };
        }

        const newQId = nextDeterministicId('q-edit', prev.sourceRevision);
        createdId = newQId;
        const newQ: ClientQuestion = {
          id: newQId,
          sourceRevision: prev.sourceRevision,
          text: qText,
          context: finding.pendingEdit?.summary ?? finding.reason,
          priority: 'high',
          order: 0,
          selected: true,
          relatedFindingIds: [findingId],
          category: finding.pendingEdit ? 'change_request' : 'scope',
          isUserCreated: true,
        };

        const updatedQuestions = [newQ, ...prev.questions].map((q, idx) => ({
          ...q,
          order: idx,
        }));
        return {
          ...prev,
          findings: prev.findings.map((f) =>
            f.id === findingId ? { ...f, relatedQuestionId: newQId } : f,
          ),
          questions: updatedQuestions,
        };
      });
      notify('Added client clarification question and selected it for export.');
      return createdId;
    },
    [notify],
  );

  const toggleTaskComplete = useCallback((findingId: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        findings: prev.findings.map((f) => {
          if (f.id !== findingId) return f;
          // Completion toggle ONLY updates completed state — NEVER modifies status or eligibility
          if (f.status !== 'confirmed' || f.inclusion !== 'included' || f.pendingEdit !== null) {
            return f;
          }
          return { ...f, completed: !f.completed };
        }),
      };
    });
  }, []);

  const setDismissal = useCallback((findingId: string, reason?: string) => {
    setAnalysis(prev => {
      if (!prev) return prev;
      const findings = prev.findings.map(f => f.id === findingId
        ? {...f, dismissed: reason !== undefined, dismissReason: reason} : f);
      const hidden = new Set(findings.filter(f => f.dismissed).map(f => f.id));
      return {
        ...prev, findings,
        questions: prev.questions.map(q => ({
          ...q, suppressed: q.relatedFindingIds.some(id => hidden.has(id)),
        })),
      };
    });
    notify(reason === undefined ? 'Finding restored to active review.' : 'Finding dismissed (source evidence preserved).');
  }, [notify]);
  const dismissFinding = useCallback((id: string, reason = 'Dismissed during manual review.') =>
    setDismissal(id, reason), [setDismissal]);
  const undismissFinding = useCallback((id: string) => setDismissal(id), [setDismissal]);

  const addManualFinding = useCallback(
    (input: Omit<ManualFindingInput, 'originalText' | 'sourceRevision'>): Finding | null => {
      let created: Finding | null = null;
      setAnalysis((prev) => {
        if (!prev) return prev;
        created = createManualFinding({
          ...input,
          originalText: prev.originalText,
          sourceRevision: prev.sourceRevision,
        });
        if (!created) return prev;
        return {
          ...prev,
          findings: [...prev.findings, created],
        };
      });
      if (created) {
        setSelectedFindingId((created as Finding).id);
        notify('Added manual finding linked to the exact source passage.');
      }
      return created;
    },
    [notify],
  );

  const resolveConflict = useCallback(
    (conflictId: string, note: string) => {
      setAnalysis((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          conflicts: prev.conflicts.map((c) =>
            c.id === conflictId ? { ...c, resolved: true, resolutionNote: note.trim() } : c,
          ),
        };
      });
      notify('Conflict resolution note recorded (ask client to confirm before changing scope).');
    },
    [notify],
  );

  const updateOverview = useCallback((summary: string) => {
    setAnalysis((prev) => (prev ? { ...prev, overviewSummary: summary } : prev));
  }, []);

  const updateQuestion = useCallback(
    (
      questionId: string,
      patch: Partial<Pick<ClientQuestion, 'text' | 'priority' | 'selected'>>,
    ) => {
      setAnalysis((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          questions: prev.questions.map((q) => (q.id === questionId ? { ...q, ...patch } : q)),
        };
      });
    },
    [],
  );

  const addQuestion = useCallback(
    (text: string, priority: QuestionPriority, context = 'Added during review.'): string => {
      let newId = '';
      setAnalysis((prev) => {
        if (!prev) return prev;
        newId = nextDeterministicId('q-user', prev.sourceRevision);
        const nextQ: ClientQuestion = {
          id: newId,
          sourceRevision: prev.sourceRevision,
          text: text.trim(),
          context,
          priority,
          order: prev.questions.length,
          selected: true,
          relatedFindingIds: [],
          category: 'general',
          isUserCreated: true,
        };
        return {
          ...prev,
          questions: [...prev.questions, nextQ],
        };
      });
      notify('Added new client question.');
      return newId;
    },
    [notify],
  );

  const removeQuestion = useCallback(
    (questionId: string) => {
      setAnalysis((prev) => {
        if (!prev) return prev;
        const remaining = prev.questions
          .filter((q) => q.id !== questionId)
          .map((q, idx) => ({ ...q, order: idx }));
        return {
          ...prev,
          questions: remaining,
        };
      });
      notify('Question removed.');
    },
    [notify],
  );

  const reorderQuestion = useCallback((questionId: string, direction: 'up' | 'down') => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const ordered = [...prev.questions].sort((a, b) => a.order - b.order);
      const idx = ordered.findIndex((q) => q.id === questionId);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= ordered.length) return prev;
      const [item] = ordered.splice(idx, 1);
      ordered.splice(targetIdx, 0, item);
      return {
        ...prev,
        questions: ordered.map((q, i) => ({ ...q, order: i })),
      };
    });
  }, []);

  const setAllQuestionsSelected = useCallback((selected: boolean) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        questions: prev.questions.map((q) => ({ ...q, selected })),
      };
    });
  }, []);

  const stats = useMemo(
    () =>
      analysis
        ? computeReviewStats(analysis.findings, analysis.conflicts, analysis.originalText)
        : null,
    [analysis],
  );

  const highlightedSpans = useMemo<EvidenceSpan[]>(() => {
    if (!analysis || !selectedFindingId) return [];
    const found = analysis.findings.find((f) => f.id === selectedFindingId);
    if (!found || found.sourceStart === null || found.sourceEnd === null || !found.originalQuote) {
      return [];
    }
    const primary: EvidenceSpan = {
      quote: found.originalQuote,
      start: found.sourceStart,
      end: found.sourceEnd,
    };
    return [primary, ...(found.secondarySpans ?? [])];
  }, [analysis, selectedFindingId]);

  const value: ReviewSessionContextValue = {
    sessionId,
    draftInput,
    setDraftInput,
    analysis,
    stats,
    lastError,
    setLastError,
    toastMessage,
    notify,
    dismissToast,
    selectedFindingId,
    setSelectedFindingId,
    highlightedSpans,
    highlightFinding,
    runAnalysis,
    clearSession,
    resume(saved) {
      resetStudio(n=>n+1);
      revisionRef.current=saved.sourceRevision;
      setAnalysis(saved);
      setDraftInput(saved.originalText);
      setSelectedFindingId(null);
      setLastError(null);
      dismissToast();
    },
    editFinding,
    restoreFinding,
    askClientAboutFinding,
    toggleTaskComplete,
    dismissFinding,
    undismissFinding,
    addManualFinding,
    resolveConflict,
    updateOverview,
    updateQuestion,
    addQuestion,
    removeQuestion,
    reorderQuestion,
    setAllQuestionsSelected,
  };

  return (
    <ReviewSessionContext.Provider value={value}>{children}</ReviewSessionContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useReviewSession(): ReviewSessionContextValue {
  const ctx = useContext(ReviewSessionContext);
  if (!ctx) {
    throw new Error('useReviewSession must be used inside ReviewSessionProvider');
  }
  return ctx;
}
