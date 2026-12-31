import type { EvidenceCheckResult, Finding, PendingEditAnnotation } from '../types/brief';
import { NUMBER_WORDS } from './knowledgeBase';
import { normalizeWhitespace } from '../utils/id';

const PAGE_COUNT_REGEX =
  /\b(\d{1,3}|one|single|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)[\s-]+(?:web\s*)?(?:pages?|pgs?)\b/i;

const STANDALONE_NUMBER_REGEX =
  /^\s*(\d{1,3}|one|single|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\s*$/i;

export function parsePageCount(value: string): number | null {
  const match = value.match(PAGE_COUNT_REGEX);
  if (match) {
    const raw = match[1].toLowerCase();
    if (/^\d+$/.test(raw)) {
      const n = Number.parseInt(raw, 10);
      return Number.isFinite(n) && n > 0 && n <= 500 ? n : null;
    }
    return NUMBER_WORDS[raw] ?? null;
  }

  const standalone = value.match(STANDALONE_NUMBER_REGEX);
  if (standalone) {
    const raw = standalone[1].toLowerCase();
    if (/^\d+$/.test(raw)) {
      const n = Number.parseInt(raw, 10);
      return Number.isFinite(n) && n > 0 && n <= 500 ? n : null;
    }
    return NUMBER_WORDS[raw] ?? null;
  }

  return null;
}

/**
 * Verifies that a finding's stored UTF-16 source range exactly reproduces its
 * originalQuote inside the immutable originalText.
 * Missing findings must have no invented quote or offsets.
 */
export function verifyFindingEvidence(
  originalText: string,
  finding: Finding,
): EvidenceCheckResult {
  if (finding.status === 'missing') {
    if (
      finding.originalQuote === null &&
      finding.sourceStart === null &&
      finding.sourceEnd === null
    ) {
      return 'not_applicable';
    }
    return 'mismatch';
  }

  if (
    finding.originalQuote === null ||
    finding.sourceStart === null ||
    finding.sourceEnd === null
  ) {
    return 'missing_source';
  }

  if (
    finding.sourceStart < 0 ||
    finding.sourceEnd > originalText.length ||
    finding.sourceEnd <= finding.sourceStart
  ) {
    return 'mismatch';
  }

  const sliced = originalText.slice(finding.sourceStart, finding.sourceEnd);
  if (sliced !== finding.originalQuote) {
    return 'mismatch';
  }

  // Verify any secondary conflict spans as well
  if (finding.secondarySpans && finding.secondarySpans.length > 0) {
    for (const span of finding.secondarySpans) {
      if (
        span.start < 0 ||
        span.end > originalText.length ||
        span.end <= span.start ||
        originalText.slice(span.start, span.end) !== span.quote
      ) {
        return 'mismatch';
      }
    }
  }

  return 'verified';
}

export function isEligibleForConfirmedExport(finding: Finding, originalText: string): boolean {
  if (finding.dismissed) return false;
  if (finding.status !== 'confirmed') return false;
  if (finding.pendingEdit !== null) return false;
  if (finding.isHeldForConflict) return false;
  return verifyFindingEvidence(originalText, finding) === 'verified';
}

export function isEligibleChecklistTask(finding: Finding, originalText: string): boolean {
  if (!finding.isDeliverable) return false;
  if (finding.inclusion !== 'included') return false;
  if (finding.owner !== 'builder' && finding.owner !== 'shared') return false;
  if (finding.phase === 'future') return false;
  return isEligibleForConfirmedExport(finding, originalText);
}

/**
 * Innovation 2 — Continuous evidence verification.
 * Edits never overwrite originalQuote, originalValue, status, or offsets.
 * If the edited value diverges from the source-supported originalValue, attaches
 * a PendingEditAnnotation and pauses affected checklist tasks.
 */
export function applyFindingEdit(
  finding: Finding,
  proposedValueRaw: string,
  originalText: string,
): Finding {
  const proposedValue = proposedValueRaw.trim();
  const normalizedProposed = normalizeWhitespace(proposedValue).toLowerCase();
  const normalizedOriginal = normalizeWhitespace(finding.originalValue).toLowerCase();

  // Re-verify underlying evidence every time an edit occurs
  const evidenceCheck = verifyFindingEvidence(originalText, finding);

  // Restored to original wording -> clear pending edit
  if (normalizedProposed === normalizedOriginal || proposedValue.length === 0) {
    return {
      ...finding,
      currentValue: finding.originalValue,
      pendingEdit: null,
      evidenceCheck,
    };
  }

  // For missing findings (no source evidence yet), mark as clarification needed
  if (finding.status === 'missing') {
    const pendingEdit: PendingEditAnnotation = {
      originalValue: finding.originalValue,
      proposedValue,
      annotationType: 'clarification_needed',
      summary: 'Proposed draft note added to a missing decision — confirm with the client before treating as agreed.',
      deltaSummary: `Original status: To be confirmed · Draft proposal: "${proposedValue}"`,
      pausedTask: false,
      updatedAt: new Date().toISOString(),
    };
    return {
      ...finding,
      currentValue: proposedValue,
      pendingEdit,
      evidenceCheck,
    };
  }

  // Detect numeric page-count drift specifically (e.g., 2 pages -> 5 pages)
  const originalCount =
    finding.extractedPageCount ?? (finding.category === 'page_count' ? parsePageCount(finding.originalValue) : null);
  const proposedCount =
    finding.category === 'page_count' || originalCount !== null
      ? parsePageCount(proposedValue)
      : null;

  if (originalCount !== null && proposedCount !== null && originalCount !== proposedCount) {
    const delta = proposedCount - originalCount;
    const deltaLabel = delta > 0 ? `+${delta} additional` : `${delta} fewer`;
    const pendingEdit: PendingEditAnnotation = {
      originalValue: finding.originalValue,
      proposedValue,
      annotationType: 'unsupported_change',
      summary:
        delta > 0
          ? `Unsupported proposed change: page count increased from ${originalCount} to ${proposedCount} (+${delta} page${delta === 1 ? '' : 's'}).`
          : `Unsupported proposed change: page count reduced from ${originalCount} to ${proposedCount} (${delta} page${Math.abs(delta) === 1 ? '' : 's'}).`,
      deltaSummary: `Original page count: ${originalCount} · Proposed page count: ${proposedCount} · Difference: ${deltaLabel} page${Math.abs(delta) === 1 ? '' : 's'}`,
      pausedTask: true,
      originalCount,
      proposedCount,
      additionalCount: delta > 0 ? delta : 0,
      updatedAt: new Date().toISOString(),
    };
    return {
      ...finding,
      currentValue: proposedValue,
      pendingEdit,
      evidenceCheck,
    };
  }

  // Any other change to a confirmed finding is an unsupported proposed change
  if (finding.status === 'confirmed') {
    const pendingEdit: PendingEditAnnotation = {
      originalValue: finding.originalValue,
      proposedValue,
      annotationType: 'unsupported_change',
      summary: 'Unsupported proposed change: edited requirement differs from the original client quote.',
      deltaSummary: `Original: "${finding.originalValue}" · Proposed: "${proposedValue}"`,
      pausedTask: finding.isDeliverable,
      updatedAt: new Date().toISOString(),
    };
    return {
      ...finding,
      currentValue: proposedValue,
      pendingEdit,
      evidenceCheck,
    };
  }

  // Editing an unclear finding keeps it unclear with a clarification annotation
  const pendingEdit: PendingEditAnnotation = {
    originalValue: finding.originalValue,
    proposedValue,
    annotationType: 'clarification_needed',
    summary: 'Updated proposal for an unclear requirement — requires client confirmation before moving to confirmed scope.',
    deltaSummary: `Original: "${finding.originalValue}" · Proposed: "${proposedValue}"`,
    pausedTask: false,
    updatedAt: new Date().toISOString(),
  };

  return {
    ...finding,
    currentValue: proposedValue,
    pendingEdit,
    evidenceCheck,
  };
}

export function restoreFindingOriginal(finding: Finding, originalText: string): Finding {
  return {
    ...finding,
    currentValue: finding.originalValue,
    pendingEdit: null,
    evidenceCheck: verifyFindingEvidence(originalText, finding),
  };
}

export function buildProposedChangeQuestionText(finding: Finding): string {
  const edit = finding.pendingEdit;
  if (!edit) {
    return `Could you confirm the exact details for "${finding.currentValue}"?`;
  }
  if (
    edit.originalCount !== null &&
    edit.originalCount !== undefined &&
    edit.proposedCount !== null &&
    edit.proposedCount !== undefined
  ) {
    const diff = edit.proposedCount - edit.originalCount;
    if (diff > 0) {
      return `Your original message mentioned ${edit.originalCount} page${edit.originalCount === 1 ? '' : 's'}, and we noted a proposal for ${edit.proposedCount} pages (${diff} additional). Would you like to confirm ${edit.originalCount} or expand scope to ${edit.proposedCount} pages?`;
    }
    return `Your original message mentioned ${edit.originalCount} page${edit.originalCount === 1 ? '' : 's'}, and we noted a proposal for ${edit.proposedCount} pages. Which page count should we confirm?`;
  }
  return `Your original message said "${finding.originalQuote ?? finding.originalValue}". Could you confirm whether we should proceed with "${edit.proposedValue}" instead?`;
}
