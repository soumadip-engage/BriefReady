import type {
  AnalysisResult,
  Finding,
  FindingCategory,
  EvidenceStatus,
  ResponsibilityOwner,
  ReviewStats,
} from '../types/brief';
import { resetIdCounter, nextDeterministicId } from '../utils/id';
import { assessInputQuality, validateClientRequest } from './validator';
import { segmentText } from './segmenter';
import { extractRequirements } from './extractor';
import { detectConflictsAndMissingDecisions } from './conflictAndGapDetector';
import { generateClientQuestions } from './questionGenerator';
import { isEligibleChecklistTask, verifyFindingEvidence } from './evidenceVerifier';

export interface AnalyzeOutput {
  ok: true;
  result: AnalysisResult;
}

export interface AnalyzeFailure {
  ok: false;
  error: string;
  errorCode: 'empty' | 'whitespace' | 'oversized';
}

/**
 * Full 10-stage deterministic analysis pipeline:
 * 1. Input validation
 * 2. Preserve original text verbatim
 * 3. Sentence & clause segmentation (exact UTF-16 offsets)
 * 4. Candidate requirement extraction
 * 5. Negation, uncertainty, and conditional detection
 * 6. Responsibility & project phase determination
 * 7. Contradiction / conflict detection
 * 8. Source evidence verification
 * 9. Missing decision detection
 * 10. Brief summary, checklist eligibility, and prioritized question generation
 */
export function analyzeRequest(
  rawInput: string,
  sourceRevision = 1,
): AnalyzeOutput | AnalyzeFailure {
  const validation = validateClientRequest(rawInput);
  if (!validation.ok) {
    return {
      ok: false,
      error: validation.error ?? 'Invalid request input.',
      errorCode: validation.errorCode ?? 'empty',
    };
  }

  // Deterministic IDs per analysis run so repeated analyses never collide or retain stale IDs
  resetIdCounter();

  // Stage 2: exact unmodified text
  const originalText = rawInput;
  const { quality, warnings: baseWarnings } = assessInputQuality(originalText);
  const warnings = [...baseWarnings];

  // Stage 3: segmentation with exact UTF-16 offsets
  const segments = segmentText(originalText);

  // Stages 4–6: extraction with negation/uncertainty/ownership/phase
  const extracted = extractRequirements(originalText, segments, sourceRevision);

  if (
    !extracted.isWebProject &&
    extracted.projectType !== 'Unspecified project' &&
    quality !== 'irrelevant' &&
    quality !== 'malformed'
  ) {
    warnings.push(
      `Non-website project detected (${extracted.projectType}). Automated feature extraction is focused on website requests — general missing decisions and questions are provided below, and manual review is recommended.`,
    );
  }

  // Stages 7 & 9: conflicts + missing decisions
  const { findings: rawFindings, conflicts } = detectConflictsAndMissingDecisions(
    extracted,
    sourceRevision,
  );

  // Stage 8: verify evidence on every finding
  const verifiedFindings = rawFindings.map((f) => ({
    ...f,
    evidenceCheck: verifyFindingEvidence(originalText, f),
  }));

  // Stage 10: generate prioritized, deduplicated client questions
  const questions = generateClientQuestions(
    verifiedFindings,
    conflicts,
    sourceRevision,
    extracted.excludedFeatureKeys,
  );

  const stats = computeReviewStats(verifiedFindings, conflicts, originalText);

  const overviewSummary = buildOverviewSummary(
    extracted.projectType,
    quality,
    stats,
  );

  return {
    ok: true,
    result: {
      sourceRevision,
      originalText,
      analyzedAt: new Date().toISOString(),
      projectType: extracted.projectType,
      isWebProject: extracted.isWebProject,
      inputQuality: quality,
      segments,
      findings: verifiedFindings,
      conflicts,
      questions,
      warnings,
      overviewSummary,
    },
  };
}

function buildOverviewSummary(
  projectType: string,
  quality: AnalysisResult['inputQuality'],
  stats: ReviewStats,
): string {
  if (quality === 'irrelevant' || quality === 'malformed') {
    return 'No clear software or website project requirements were automatically detected. Original text is preserved intact for manual passage review.';
  }
  const parts: string[] = [
    `${projectType} request analyzed locally into ${stats.confirmed} confirmed item${stats.confirmed === 1 ? '' : 's'}`,
  ];
  if (stats.unclear > 0) parts.push(`${stats.unclear} unclear item${stats.unclear === 1 ? '' : 's'}`);
  if (stats.missing > 0) parts.push(`${stats.missing} missing decision${stats.missing === 1 ? '' : 's'}`);
  if (stats.exclusions > 0) parts.push(`${stats.exclusions} confirmed exclusion${stats.exclusions === 1 ? '' : 's'}`);
  if (stats.conflicts > 0) parts.push(`${stats.conflicts} conflict${stats.conflicts === 1 ? '' : 's'} held`);
  return `${parts.join(', ')}. Unresolved details remain marked "To be confirmed."`;
}

export function computeReviewStats(
  findings: Finding[],
  conflicts: AnalysisResult['conflicts'],
  originalText: string,
): ReviewStats {
  const active = findings.filter((f) => !f.dismissed);
  const confirmed = active.filter((f) => f.status === 'confirmed' && f.inclusion !== 'excluded').length;
  const tasks = active.filter((f) => isEligibleChecklistTask(f, originalText));
  const unclear = active.filter((f) => f.status === 'unclear').length;
  const missing = active.filter((f) => f.status === 'missing').length;
  const exclusions = active.filter((f) => f.inclusion === 'excluded').length;
  const clientResponsibilities = active.filter(
    (f) => f.owner === 'client' && f.status !== 'missing' && f.inclusion !== 'excluded',
  ).length;
  const unsupportedChanges = active.filter((f) => f.pendingEdit !== null).length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const dismissed = findings.filter((f) => f.dismissed).length;

  return {
    confirmed,
    confirmedDeliverables: tasks.length,
    unclear,
    missing,
    exclusions,
    clientResponsibilities,
    conflicts: conflicts.filter((c) => !c.resolved).length,
    unsupportedChanges,
    completedTasks,
    totalTasks: tasks.length,
    dismissed,
  };
}

export interface ManualFindingInput {
  originalText: string;
  sourceRevision: number;
  start: number;
  end: number;
  title: string;
  value: string;
  status: EvidenceStatus;
  category: FindingCategory;
  owner: ResponsibilityOwner;
  inclusion: Finding['inclusion'];
  isDeliverable: boolean;
  reason?: string;
}

export function createManualFinding(input: ManualFindingInput): Finding | null {
  const { originalText, start, end } = input;
  if (input.status !== 'missing') {
    if (start < 0 || end > originalText.length || end <= start) return null;
  }
  const quote = input.status === 'missing' ? null : originalText.slice(start, end);
  const finding: Finding = {
    id: nextDeterministicId('manual', input.sourceRevision),
    sourceRevision: input.sourceRevision,
    category: input.category,
    title: input.title.trim() || 'Manual finding',
    originalQuote: quote,
    originalValue: input.value.trim() || quote || 'To be confirmed',
    currentValue: input.value.trim() || quote || 'To be confirmed',
    status: input.status,
    sourceStart: input.status === 'missing' ? null : start,
    sourceEnd: input.status === 'missing' ? null : end,
    reason:
      input.reason?.trim() ||
      'Added manually during reviewer inspection of the original client message.',
    owner: input.owner,
    phase: 'initial',
    inclusion: input.inclusion,
    isDeliverable: input.isDeliverable && input.inclusion === 'included' && input.owner !== 'client',
    relatedQuestionId: null,
    completed: false,
    pendingEdit: null,
    evidenceCheck: 'not_applicable',
    isManual: true,
  };
  finding.evidenceCheck = verifyFindingEvidence(originalText, finding);
  return finding;
}
