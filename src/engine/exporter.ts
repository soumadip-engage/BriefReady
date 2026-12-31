import type {
  AnalysisResult,
  BriefExportPayload,
  ClientQuestion,
  Finding,
} from '../types/brief';
import {
  isEligibleChecklistTask,
  isEligibleForConfirmedExport,
  verifyFindingEvidence,
} from './evidenceVerifier';

function activeFindings(findings: Finding[]): Finding[] {
  return findings.filter((f) => !f.dismissed);
}

function formatLine(text: string): string {
  return `- ${text}`;
}

function quoteSuffix(f: Finding): string {
  if (!f.originalQuote) return '';
  return ` (source: "${f.originalQuote}")`;
}

/**
 * Generates the exact preview/clipboard payload for one of four export formats.
 * Re-verifies every finding's evidence range against the immutable originalText
 * immediately before generating output so unsupported edits or mismatches can
 * never leak into confirmed sections.
 */
export function buildExportPayload(
  analysis: AnalysisResult,
  kind: BriefExportPayload['kind'],
  questionFormat: 'chat' | 'email' = 'chat',
): BriefExportPayload {
  const { originalText, conflicts, questions, projectType, overviewSummary } = analysis;
  const findings = activeFindings(analysis.findings);

  let verifiedEvidenceCount = 0;
  let mismatchCount = 0;
  let withheldProposalCount = 0;

  for (const f of findings) {
    const check = verifyFindingEvidence(originalText, f);
    if (check === 'verified') verifiedEvidenceCount += 1;
    if (check === 'mismatch') mismatchCount += 1;
    if (f.pendingEdit || f.isHeldForConflict) withheldProposalCount += 1;
  }

  const confirmedVerified = findings.filter((f) => isEligibleForConfirmedExport(f, originalText));
  const confirmedInScope = confirmedVerified.filter(
    (f) => f.inclusion === 'included' && f.phase !== 'future',
  );
  const confirmedExclusions = confirmedVerified.filter((f) => f.inclusion === 'excluded');
  const confirmedClientResp = confirmedVerified.filter((f) => f.owner === 'client');
  const confirmedConstraints = confirmedInScope.filter(
    (f) => f.category === 'budget' || f.category === 'technical_constraint' || f.category === 'non_functional',
  );
  const confirmedTimeline = confirmedInScope.filter((f) => f.category === 'timeline');
  const confirmedAcceptance = confirmedInScope.filter(
    (f) => f.category === 'acceptance' || f.category === 'approval',
  );
  const confirmedDeliverables = findings.filter((f) => isEligibleChecklistTask(f, originalText));
  const confirmedFeatures = confirmedInScope.filter(
    (f) => f.category === 'feature' || f.category === 'functional',
  );

  const pendingChanges = findings.filter((f) => f.pendingEdit !== null);
  const heldConflicts = findings.filter((f) => f.isHeldForConflict);
  const unclearItems = findings.filter(
    (f) => f.status === 'unclear' && !f.isHeldForConflict,
  );
  const missingItems = findings.filter((f) => f.status === 'missing');
  const mismatchedItems = findings.filter(
    (f) => f.status !== 'missing' && verifyFindingEvidence(originalText, f) === 'mismatch',
  );

  if (kind === 'checklist') {
    const lines: string[] = [
      `DELIVERABLES CHECKLIST — ${projectType.toUpperCase()}`,
      `Confirmed, in-scope builder tasks only (${confirmedDeliverables.length} active)`,
      '',
    ];

    if (confirmedDeliverables.length === 0) {
      lines.push('- No confirmed, unblocked builder tasks ready yet.');
    } else {
      for (const task of confirmedDeliverables) {
        const mark = task.completed ? '[x]' : '[ ]';
        lines.push(`${mark} ${task.currentValue}${quoteSuffix(task)}`);
      }
    }

    if (pendingChanges.some((f) => f.pendingEdit?.pausedTask) || heldConflicts.some((f) => f.isDeliverable)) {
      lines.push('', 'PAUSED / WITHHELD (NOT CONFIRMED):');
      for (const p of pendingChanges.filter((f) => f.pendingEdit?.pausedTask)) {
        lines.push(
          `- [PAUSED] Original: "${p.originalValue}" | Proposed edit: "${p.currentValue}" — awaiting client confirmation`,
        );
      }
      for (const h of heldConflicts.filter((f) => f.isDeliverable && !f.pendingEdit?.pausedTask)) {
        lines.push(`- [HELD FOR CONFLICT] ${h.currentValue}${quoteSuffix(h)}`);
      }
    }

    return {
      kind,
      title: 'Deliverables checklist',
      content: lines.join('\n'),
      excludedCount: confirmedExclusions.length,
      withheldProposalCount,
      verifiedEvidenceCount,
      mismatchCount,
    };
  }

  if (kind === 'questions') {
    const selectedQuestions = [...questions]
      .filter((q) => !q.suppressed && q.selected)
      .sort((a, b) => a.order - b.order);

    const content = formatQuestions(selectedQuestions, projectType, questionFormat);
    return {
      kind,
      title: questionFormat === 'email' ? 'Clarification questions (Email)' : 'Clarification questions (Chat)',
      content,
      excludedCount: confirmedExclusions.length,
      withheldProposalCount,
      verifiedEvidenceCount,
      mismatchCount,
      questionFormat,
    };
  }

  if (kind === 'annotated') {
    const lines: string[] = [
      `ANNOTATED WORKING DRAFT — ${projectType.toUpperCase()}`,
      'NOTE: Contains unresolved proposals and unconfirmed edits. Do NOT send as an agreed scope.',
      '',
      '1. ORIGINAL CLIENT REQUEST (IMMUTABLE)',
      `"${originalText}"`,
      '',
      '2. CONFIRMED & VERIFIED ITEMS',
    ];

    if (confirmedInScope.length === 0) {
      lines.push('- None verified yet.');
    } else {
      for (const item of confirmedInScope) {
        lines.push(formatLine(`[CONFIRMED] ${item.currentValue}${quoteSuffix(item)}`));
      }
    }

    if (confirmedExclusions.length > 0) {
      lines.push('', '3. CONFIRMED EXCLUSIONS');
      for (const ex of confirmedExclusions) {
        lines.push(formatLine(`[EXCLUDED] ${ex.currentValue}${quoteSuffix(ex)}`));
      }
    }

    lines.push('', '4. UNSUPPORTED PROPOSED CHANGES (NOT CONFIRMED)');
    if (pendingChanges.length === 0) {
      lines.push('- None.');
    } else {
      for (const pc of pendingChanges) {
        const tag =
          pc.pendingEdit?.annotationType === 'unsupported_change'
            ? '[UNSUPPORTED PROPOSED CHANGE — NOT CONFIRMED]'
            : '[DRAFT PROPOSAL — TO BE CONFIRMED]';
        lines.push(
          formatLine(
            `${tag} ${pc.title}: Original "${pc.originalValue}" -> Proposed "${pc.currentValue}"`,
          ),
        );
        if (pc.pendingEdit?.deltaSummary) {
          lines.push(`  ${pc.pendingEdit.deltaSummary}`);
        }
      }
    }

    if (conflicts.length > 0) {
      lines.push('', '5. CONFLICTS HELD FOR RESOLUTION');
      for (const c of conflicts) {
        lines.push(
          formatLine(`[CONFLICT — ${c.topic.toUpperCase()}] ${c.summary}`),
        );
      }
    }

    if (unclearItems.length > 0) {
      lines.push('', '6. UNCLEAR / FUTURE / CONDITIONAL ITEMS');
      for (const u of unclearItems) {
        const phaseTag = u.phase === 'future' ? ' [FUTURE PHASE]' : '';
        lines.push(formatLine(`[UNCLEAR — TBD]${phaseTag} ${u.currentValue}${quoteSuffix(u)}`));
      }
    }

    if (missingItems.length > 0) {
      lines.push('', '7. MISSING DECISIONS');
      for (const m of missingItems) {
        lines.push(formatLine(`[MISSING] ${m.title}: ${m.currentValue}`));
      }
    }

    if (mismatchedItems.length > 0) {
      lines.push('', '8. EVIDENCE VERIFICATION WARNINGS');
      for (const mm of mismatchedItems) {
        lines.push(
          formatLine(`[EVIDENCE MISMATCH — WITHHELD] ${mm.title}: source range failed exact check.`),
        );
      }
    }

    return {
      kind,
      title: 'Annotated draft (with proposals)',
      content: lines.join('\n'),
      excludedCount: confirmedExclusions.length,
      withheldProposalCount,
      verifiedEvidenceCount,
      mismatchCount,
    };
  }

  // Default: Complete Project Brief (verified confirmed facts ONLY; unresolved -> "To be confirmed.")
  const lines: string[] = [
    `PROJECT BRIEF — ${projectType.toUpperCase()}`,
    'Generated locally by BriefReady (evidence-verified; unconfirmed items marked "To be confirmed.")',
    '',
    '1. PROJECT OVERVIEW',
    overviewSummary,
    '',
    '2. ORIGINAL CLIENT REQUEST (VERBATIM)',
    originalText,
    '',
    '3. CONFIRMED SCOPE',
  ];

  const scopeItems = confirmedInScope.filter(
    (f) => f.category === 'project_type' || f.category === 'page_count' || f.category === 'pages',
  );
  if (scopeItems.length === 0) {
    lines.push('- To be confirmed.');
  } else {
    scopeItems.forEach((item) => lines.push(formatLine(`${item.currentValue}${quoteSuffix(item)}`)));
  }

  lines.push('', '4. CONFIRMED DELIVERABLES');
  if (confirmedDeliverables.length === 0) {
    lines.push('- To be confirmed.');
  } else {
    confirmedDeliverables.forEach((item) => {
      const doneNote = item.completed ? ' [Completed]' : '';
      lines.push(formatLine(`${item.currentValue}${doneNote}${quoteSuffix(item)}`));
    });
  }

  lines.push('', '5. FEATURES & FUNCTIONAL REQUIREMENTS');
  if (confirmedFeatures.length === 0) {
    lines.push('- To be confirmed.');
  } else {
    confirmedFeatures.forEach((item) => lines.push(formatLine(`${item.currentValue}${quoteSuffix(item)}`)));
  }

  lines.push('', '6. CONSTRAINTS (BUDGET, PLATFORM & NON-FUNCTIONAL)');
  if (confirmedConstraints.length === 0) {
    lines.push('- To be confirmed.');
  } else {
    confirmedConstraints.forEach((item) => lines.push(formatLine(`${item.currentValue}${quoteSuffix(item)}`)));
  }

  lines.push('', '7. CLIENT RESPONSIBILITIES');
  if (confirmedClientResp.length === 0) {
    lines.push('- To be confirmed.');
  } else {
    confirmedClientResp.forEach((item) => lines.push(formatLine(`${item.currentValue}${quoteSuffix(item)}`)));
  }

  lines.push('', '8. EXCLUSIONS (OUT OF SCOPE)');
  if (confirmedExclusions.length === 0) {
    lines.push('- None explicitly stated yet.');
  } else {
    confirmedExclusions.forEach((item) => lines.push(formatLine(`${item.currentValue}${quoteSuffix(item)}`)));
  }

  lines.push('', '9. TIMELINE & DEADLINE');
  if (confirmedTimeline.length === 0) {
    lines.push('- To be confirmed.');
  } else {
    confirmedTimeline.forEach((item) => lines.push(formatLine(`${item.currentValue}${quoteSuffix(item)}`)));
  }

  lines.push('', '10. ACCEPTANCE CRITERIA & APPROVAL');
  if (confirmedAcceptance.length === 0) {
    lines.push('- To be confirmed.');
  } else {
    confirmedAcceptance.forEach((item) => lines.push(formatLine(`${item.currentValue}${quoteSuffix(item)}`)));
  }

  lines.push('', '11. OPEN DECISIONS (TO BE CONFIRMED)');
  const openItems = [
    ...conflicts.map((c) => `Conflict (${c.topic}): ${c.summary} — To be confirmed.`),
    ...pendingChanges.map(
      (pc) =>
        `Pending proposal (not confirmed): ${pc.title} — source states "${pc.originalValue}" (proposed change "${pc.currentValue}" withheld pending confirmation).`,
    ),
    ...unclearItems.map((u) => {
      const cleanVal = u.currentValue.replace(/^Possible future scope:\s*/i, '');
      const prefix = u.phase === 'future' ? 'Future possibility: ' : 'Unclear: ';
      return `${prefix}${cleanVal}${quoteSuffix(u)} — To be confirmed.`;
    }),
    ...missingItems.map((m) => `Missing: ${m.title} — To be confirmed.`),
    ...mismatchedItems.map((mm) => `Source mismatch withheld: ${mm.title} — To be confirmed.`),
  ];

  if (openItems.length === 0) {
    lines.push('- None outstanding.');
  } else {
    openItems.forEach((line) => lines.push(formatLine(line)));
  }

  return {
    kind: 'brief',
    title: 'Complete project brief',
    content: lines.join('\n'),
    excludedCount: confirmedExclusions.length,
    withheldProposalCount,
    verifiedEvidenceCount,
    mismatchCount,
  };
}

function formatQuestions(
  selected: ClientQuestion[],
  projectType: string,
  format: 'chat' | 'email',
): string {
  if (selected.length === 0) {
    return 'No clarification questions are currently selected. Select one or more questions to prepare a reply.';
  }

  if (format === 'email') {
    const lines = [
      `Subject: Quick clarifications before we start your ${projectType.toLowerCase()}`,
      '',
      'Hi,',
      '',
      'Thank you for sharing your project details! To make sure our scope, timeline, and estimate match what you have in mind, could you clarify a few quick points?',
      '',
    ];
    selected.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q.text}`);
    });
    lines.push(
      '',
      'Once we confirm these, I will send back the finalized project brief and delivery plan.',
      '',
      'Best regards,',
    );
    return lines.join('\n');
  }

  const lines = [
    `Thanks for sending over the details for your ${projectType.toLowerCase()}! Before we lock in the scope and timeline, could you confirm:`,
    '',
  ];
  selected.forEach((q, idx) => {
    lines.push(`${idx + 1}) ${q.text}`);
  });
  lines.push('', 'Happy to share the final brief as soon as these are confirmed.');
  return lines.join('\n');
}
