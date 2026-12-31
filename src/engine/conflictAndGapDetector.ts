import type { ConflictGroup, EvidenceSpan, Finding } from '../types/brief';
import type { ExtractionOutput } from './extractor';
import { nextDeterministicId } from '../utils/id';

function spanFromFinding(f: Finding): EvidenceSpan | null {
  if (f.originalQuote === null || f.sourceStart === null || f.sourceEnd === null) return null;
  return { quote: f.originalQuote, start: f.sourceStart, end: f.sourceEnd };
}

function phasesConflict(a: Finding, b: Finding): boolean {
  // Different explicit phases are NOT contradictory (e.g., "no booking in phase 1, maybe booking in phase 2")
  if (
    (a.phase === 'initial' && b.phase === 'future') ||
    (a.phase === 'future' && b.phase === 'initial')
  ) {
    return false;
  }
  // If one is future and the other is unspecified ("add booking" + "maybe booking later"), not a hard same-phase conflict
  if (a.phase === 'future' || b.phase === 'future') {
    return false;
  }
  return true;
}

export function detectConflictsAndMissingDecisions(
  extracted: ExtractionOutput,
  sourceRevision: number,
): {
  findings: Finding[];
  conflicts: ConflictGroup[];
} {
  const findings = extracted.findings.map((f) => ({ ...f }));
  const conflicts: ConflictGroup[] = [];

  // 1. Conflicting included vs excluded features within the SAME phase
  const byFeatureKey = new Map<string, Finding[]>();
  for (const f of findings) {
    if (!f.featureKey) continue;
    const arr = byFeatureKey.get(f.featureKey) ?? [];
    arr.push(f);
    byFeatureKey.set(f.featureKey, arr);
  }

  for (const [featureKey, group] of byFeatureKey.entries()) {
    const included = group.filter(
      (f) => f.inclusion === 'included' && f.status === 'confirmed' && f.phase !== 'future',
    );
    const excluded = group.filter(
      (f) => f.inclusion === 'excluded' && f.status === 'confirmed' && f.phase !== 'future',
    );

    if (included.length === 0 || excluded.length === 0) continue;

    for (const inc of included) {
      for (const exc of excluded) {
        if (!phasesConflict(inc, exc)) continue;
        const incSpan = spanFromFinding(inc);
        const excSpan = spanFromFinding(exc);
        const spans = [incSpan, excSpan].filter((s): s is EvidenceSpan => s !== null);
        const conflictId = nextDeterministicId('conflict', sourceRevision);

        conflicts.push({
          id: conflictId,
          sourceRevision,
          topic: featureKey.replace(/_/g, ' '),
          summary: `Contradictory instructions for "${inc.title}": one statement includes it while another excludes it in the same phase.`,
          phase: inc.phase === 'initial' || exc.phase === 'initial' ? 'initial' : 'unspecified',
          findingIds: [inc.id, exc.id],
          spans,
          resolved: false,
        });

        inc.isHeldForConflict = true;
        inc.conflictGroupId = conflictId;
        inc.secondarySpans = excSpan ? [excSpan] : undefined;
        inc.reason = `Held due to a contradiction in the original request: conflicts with "${exc.originalQuote ?? exc.originalValue}".`;

        exc.isHeldForConflict = true;
        exc.conflictGroupId = conflictId;
        exc.secondarySpans = incSpan ? [incSpan] : undefined;
        exc.reason = `Held due to a contradiction in the original request: conflicts with "${inc.originalQuote ?? inc.originalValue}".`;
      }
    }
  }

  // 2. Conflicting page counts
  const pageCountFindings = findings.filter(
    (f) => f.category === 'page_count' && f.extractedPageCount != null && f.inclusion !== 'excluded',
  );
  const distinctCounts = new Set(pageCountFindings.map((f) => f.extractedPageCount));
  if (distinctCounts.size > 1) {
    const conflictId = nextDeterministicId('conflict-pages', sourceRevision);
    const countsList = Array.from(distinctCounts).sort((a, b) => (a ?? 0) - (b ?? 0));
    const spans = pageCountFindings
      .map(spanFromFinding)
      .filter((s): s is EvidenceSpan => s !== null);

    conflicts.push({
      id: conflictId,
      sourceRevision,
      topic: 'page count',
      summary: `Conflicting page counts detected (${countsList.join(' vs ')} pages). Affected tasks are held until resolved.`,
      phase: 'initial',
      findingIds: pageCountFindings.map((f) => f.id),
      spans,
      resolved: false,
    });

    for (const pf of pageCountFindings) {
      pf.isHeldForConflict = true;
      pf.conflictGroupId = conflictId;
      pf.secondarySpans = spans.filter((s) => s.start !== pf.sourceStart || s.end !== pf.sourceEnd);
      pf.reason = `Held due to conflicting page counts in the request (${countsList.join(' vs ')} pages). Confirm the final page count before building.`;
    }
  }

  // 3. Conflicting delivery dates (when two different date statements appear for the same launch phase)
  const dateFindings = findings.filter(
    (f) =>
      f.category === 'timeline' &&
      f.datePrecision &&
      (f.datePrecision === 'firm' || f.datePrecision === 'preferred') &&
      f.phase !== 'future',
  );
  if (dateFindings.length > 1) {
    const normalizedDates = new Set(
      dateFindings.map((f) => f.title.replace(/^[^:]+:\s*/, '').toLowerCase().trim()),
    );
    if (normalizedDates.size > 1) {
      const conflictId = nextDeterministicId('conflict-date', sourceRevision);
      const spans = dateFindings
        .map(spanFromFinding)
        .filter((s): s is EvidenceSpan => s !== null);
      conflicts.push({
        id: conflictId,
        sourceRevision,
        topic: 'delivery date',
        summary: `Multiple differing delivery dates were mentioned (${Array.from(normalizedDates).join(' vs ')}). Confirm which target applies.`,
        phase: 'initial',
        findingIds: dateFindings.map((f) => f.id),
        spans,
        resolved: false,
      });
      for (const df of dateFindings) {
        df.isHeldForConflict = true;
        df.conflictGroupId = conflictId;
        df.secondarySpans = spans.filter((s) => s.start !== df.sourceStart || s.end !== df.sourceEnd);
      }
    }
  }

  // 4. Conflicting budget values
  const budgetFindings = findings.filter((f) => f.category === 'budget');
  if (budgetFindings.length > 1) {
    const uniqueBudgets = new Set(
      budgetFindings.map((f) => (f.originalQuote ?? '').replace(/\s+/g, ' ').toLowerCase()),
    );
    if (uniqueBudgets.size > 1) {
      const conflictId = nextDeterministicId('conflict-budget', sourceRevision);
      const spans = budgetFindings
        .map(spanFromFinding)
        .filter((s): s is EvidenceSpan => s !== null);
      conflicts.push({
        id: conflictId,
        sourceRevision,
        topic: 'budget',
        summary: 'Multiple differing budget constraints were stated in the request.',
        phase: 'initial',
        findingIds: budgetFindings.map((f) => f.id),
        spans,
        resolved: false,
      });
      for (const bf of budgetFindings) {
        bf.isHeldForConflict = true;
        bf.conflictGroupId = conflictId;
        bf.secondarySpans = spans.filter((s) => s.start !== bf.sourceStart || s.end !== bf.sourceEnd);
      }
    }
  }

  // 5. Missing Decisions (NO invented quotes: originalQuote = null, offsets = null!)
  const addMissing = (
    category: Finding['category'],
    title: string,
    value: string,
    reason: string,
    owner: Finding['owner'] = 'tbd',
  ) => {
    findings.push({
      id: nextDeterministicId('missing', sourceRevision),
      sourceRevision,
      category,
      title,
      originalQuote: null,
      originalValue: value,
      currentValue: value,
      status: 'missing',
      sourceStart: null,
      sourceEnd: null,
      reason,
      owner,
      phase: 'initial',
      inclusion: 'tbd',
      isDeliverable: false,
      relatedQuestionId: null,
      completed: false,
      pendingEdit: null,
      evidenceCheck: 'not_applicable',
    });
  };

  const hasWebsiteSignal =
    extracted.isWebProject ||
    findings.some((f) => f.category === 'page_count' || f.category === 'feature');

  if (hasWebsiteSignal) {
    // Missing page names & allocation
    const pageCountFinding = findings.find((f) => f.category === 'page_count');
    const explicitPagesList = findings.find((f) => f.category === 'pages');
    if (!explicitPagesList) {
      if (pageCountFinding?.extractedPageCount) {
        addMissing(
          'pages',
          'Page names and allocation',
          `To be confirmed (${pageCountFinding.extractedPageCount} pages requested, names not listed)`,
          `The request specifies ${pageCountFinding.extractedPageCount} page${pageCountFinding.extractedPageCount === 1 ? '' : 's'} without naming each page or deciding which features belong on each page.`,
          'shared',
        );
      } else {
        addMissing(
          'page_count',
          'Number of pages and page list',
          'To be confirmed',
          'The request does not state how many pages are needed or which pages belong in scope.',
          'shared',
        );
      }
    }

    // Contact form destination (only if contact form requested and not excluded and destination missing)
    if (
      extracted.hasContactForm &&
      !extracted.excludedFeatureKeys.has('contact_form') &&
      !extracted.hasFormDestination
    ) {
      addMissing(
        'functional',
        'Contact form destination & fields',
        'To be confirmed',
        'A contact form was requested, but the message does not specify where submissions arrive, which fields are required, or the confirmation state.',
        'client',
      );
    }

    // Content ownership & timing
    if (extracted.hasClientContentNote) {
      addMissing(
        'content',
        'Content ownership & delivery timing',
        'To be confirmed (remaining copy, branding, and asset delivery date)',
        'The client confirmed providing specific assets, but written copy, brand guidelines/logo, and when all assets will arrive remain unspecified.',
        'client',
      );
    } else {
      addMissing(
        'content',
        'Content ownership (copy, photos, branding)',
        'To be confirmed',
        'The request does not specify who provides written copy, photography, logo, and brand assets — or when they will be ready.',
        'client',
      );
    }

    // Timeline / deadline if absent
    if (!extracted.hasAnyTimeline) {
      addMissing(
        'timeline',
        'Timeline and launch deadline',
        'To be confirmed',
        'No delivery date, launch target, or milestone schedule was stated in the request.',
        'shared',
      );
    }

    // Budget constraints if absent
    if (!extracted.hasAnyBudget) {
      addMissing(
        'budget',
        'Budget and constraints',
        'To be confirmed',
        'No budget range or financial constraint was provided in the request.',
        'client',
      );
    }

    // Technical / hosting constraints if absent
    const hasTech = findings.some((f) => f.category === 'technical_constraint');
    if (!hasTech) {
      addMissing(
        'technical_constraint',
        'Platform, hosting, and domain details',
        'To be confirmed',
        'No preferred platform/CMS, existing hosting, or domain ownership details were stated.',
        'shared',
      );
    }

    // Acceptance & approval criteria
    if (!extracted.hasAgreedOverallAcceptance || !extracted.hasApprovalProcess) {
      const bothMissing = !extracted.hasAgreedOverallAcceptance && !extracted.hasApprovalProcess;
      addMissing(
        'acceptance',
        bothMissing
          ? 'Final acceptance and approval'
          : !extracted.hasApprovalProcess
            ? 'Approval process and sign-off owner'
            : 'Final acceptance criteria',
        'To be confirmed',
        bothMissing
          ? 'The request does not define who approves the finished work, how many revision rounds are included, or what tests confirm completion.'
          : !extracted.hasApprovalProcess
            ? 'The request states an acceptance check but does not specify who signs off or how revisions are handled.'
            : 'The request mentions approval but lacks concrete completion criteria for each deliverable.',
        'shared',
      );
    }
  } else if (extracted.projectType !== 'Unspecified project') {
    // Non-website project (e.g., mobile or desktop app): add general missing decisions
    addMissing(
      'feature',
      'Core features and scope',
      'To be confirmed',
      'Automated feature extraction is focused on websites. Confirm the exact features, screens, and workflows required for the first release.',
      'shared',
    );
    addMissing(
      'functional',
      'Target users and roles',
      'To be confirmed',
      'The request does not specify who will use the application, what roles exist, or what permissions each role needs.',
      'client',
    );
    if (!extracted.hasAnyTimeline) {
      addMissing(
        'timeline',
        'Timeline and launch deadline',
        'To be confirmed',
        'No delivery date, launch target, or milestone schedule was stated in the request.',
        'shared',
      );
    }
    if (!extracted.hasAnyBudget) {
      addMissing(
        'budget',
        'Budget and constraints',
        'To be confirmed',
        'No budget range or financial constraint was provided in the request.',
        'client',
      );
    }
    if (!extracted.hasAgreedOverallAcceptance || !extracted.hasApprovalProcess) {
      addMissing(
        'acceptance',
        'Final acceptance and approval',
        'To be confirmed',
        'The request does not define who approves the finished work or what tests confirm completion.',
        'shared',
      );
    }
  }

  return { findings, conflicts };
}
