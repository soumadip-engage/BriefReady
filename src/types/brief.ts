export type EvidenceStatus = 'confirmed' | 'unclear' | 'missing';

export type ResponsibilityOwner = 'builder' | 'client' | 'shared' | 'tbd';

export type ProjectPhase = 'initial' | 'future' | 'unspecified';

export type InclusionState = 'included' | 'excluded' | 'conditional' | 'optional' | 'tbd';

export type DatePrecision = 'firm' | 'preferred' | 'ambiguous' | 'none';

export type FindingCategory =
  | 'project_type'
  | 'page_count'
  | 'pages'
  | 'feature'
  | 'functional'
  | 'non_functional'
  | 'technical_constraint'
  | 'timeline'
  | 'budget'
  | 'content'
  | 'exclusion'
  | 'approval'
  | 'acceptance'
  | 'conflict'
  | 'vague_term'
  | 'manual';

export type EvidenceCheckResult = 'verified' | 'mismatch' | 'missing_source' | 'not_applicable';

export type InputQuality = 'valid' | 'short' | 'irrelevant' | 'malformed';

export interface InterpretationOption {
  id: string;
  label: string;
  description: string;
  decisionsRequired: string[];
}

export interface PendingEditAnnotation {
  originalValue: string;
  proposedValue: string;
  annotationType: 'unsupported_change' | 'clarification_needed';
  summary: string;
  deltaSummary: string | null;
  pausedTask: boolean;
  originalCount?: number | null;
  proposedCount?: number | null;
  additionalCount?: number | null;
  updatedAt: string;
}

export interface EvidenceSpan {
  quote: string;
  start: number;
  end: number;
}

export interface Finding {
  id: string;
  sourceRevision: number;
  category: FindingCategory;
  title: string;
  featureKey?: string;
  originalQuote: string | null;
  originalValue: string;
  currentValue: string;
  status: EvidenceStatus;
  sourceStart: number | null;
  sourceEnd: number | null;
  secondarySpans?: EvidenceSpan[];
  reason: string;
  owner: ResponsibilityOwner;
  phase: ProjectPhase;
  inclusion: InclusionState;
  isDeliverable: boolean;
  relatedQuestionId: string | null;
  completed: boolean;
  pendingEdit: PendingEditAnnotation | null;
  evidenceCheck: EvidenceCheckResult;
  interpretations?: InterpretationOption[];
  acceptanceSuggestions?: string[];
  hasAgreedAcceptance?: boolean;
  datePrecision?: DatePrecision;
  extractedPageCount?: number | null;
  conflictGroupId?: string | null;
  isManual?: boolean;
  dismissed?: boolean;
  dismissReason?: string;
  isHeldForConflict?: boolean;
}

export interface ConflictGroup {
  id: string;
  sourceRevision: number;
  topic: string;
  summary: string;
  phase: ProjectPhase;
  findingIds: string[];
  spans: EvidenceSpan[];
  resolved: boolean;
  resolutionNote?: string;
}

export type QuestionPriority = 'high' | 'medium' | 'low';

export interface ClientQuestion {
  id: string;
  sourceRevision: number;
  text: string;
  context: string;
  priority: QuestionPriority;
  order: number;
  selected: boolean;
  relatedFindingIds: string[];
  category:
    | 'scope'
    | 'interpretation'
    | 'conflict'
    | 'timeline'
    | 'budget'
    | 'content'
    | 'acceptance'
    | 'approval'
    | 'constraints'
    | 'change_request'
    | 'general';
  isUserCreated?: boolean;
  suppressed?: boolean;
}

export interface AnalysisSegment {
  id: string;
  text: string;
  start: number;
  end: number;
  sentenceIndex: number;
}

export interface ValidationResult {
  ok: boolean;
  error?: string;
  errorCode?: 'empty' | 'whitespace' | 'oversized';
  charCount: number;
}

export interface AnalysisResult {
  sourceRevision: number;
  originalText: string;
  analyzedAt: string;
  projectType: string;
  isWebProject: boolean;
  inputQuality: InputQuality;
  segments: AnalysisSegment[];
  findings: Finding[];
  conflicts: ConflictGroup[];
  questions: ClientQuestion[];
  warnings: string[];
  overviewSummary: string;
}

export interface BriefExportPayload {
  kind: 'brief' | 'checklist' | 'questions' | 'annotated';
  title: string;
  content: string;
  excludedCount: number;
  withheldProposalCount: number;
  verifiedEvidenceCount: number;
  mismatchCount: number;
  questionFormat?: 'chat' | 'email';
}

export interface ReviewStats {
  confirmed: number;
  confirmedDeliverables: number;
  unclear: number;
  missing: number;
  exclusions: number;
  clientResponsibilities: number;
  conflicts: number;
  unsupportedChanges: number;
  completedTasks: number;
  totalTasks: number;
  dismissed: number;
}

export interface DiagnosticEvent {
  type: 'copy_ok' | 'copy_manual' | 'clear_session' | 'analysis_run';
  message: string;
}
