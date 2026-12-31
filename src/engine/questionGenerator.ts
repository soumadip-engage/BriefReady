import type { ClientQuestion, ConflictGroup, Finding, QuestionPriority } from '../types/brief';
import { FEATURE_CATALOG, VAGUE_TERMS } from './knowledgeBase';
import { nextDeterministicId } from '../utils/id';

export function generateClientQuestions(
  findings: Finding[],
  conflicts: ConflictGroup[],
  sourceRevision: number,
  excludedFeatureKeys: Set<string>,
): ClientQuestion[] {
  const questions: ClientQuestion[] = [];
  const seenNormalized = new Set<string>();

  const addQuestion = (
    text: string,
    context: string,
    priority: QuestionPriority,
    category: ClientQuestion['category'],
    relatedFindingIds: string[],
  ): string | null => {
    const key = text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (seenNormalized.has(key)) return null;
    seenNormalized.add(key);

    const id = nextDeterministicId('q', sourceRevision);
    questions.push({
      id,
      sourceRevision,
      text,
      context,
      priority,
      order: questions.length,
      selected: false, // will auto-select top 5 prioritized after sorting
      relatedFindingIds,
      category,
    });
    return id;
  };

  // 1. Conflict resolution questions (highest priority)
  for (const conflict of conflicts) {
    let text = `We noticed conflicting instructions regarding ${conflict.topic}: ${conflict.spans.map((s) => `"${s.quote}"`).join(' vs. ')}. Which instruction should apply for the initial release?`;
    if (conflict.topic === 'page count') {
      text = `Your message mentions conflicting page counts (${conflict.spans.map((s) => `"${s.quote}"`).join(' vs. ')}). How many pages should we confirm for the initial release?`;
    } else if (conflict.topic === 'delivery date') {
      text = `Your message mentions multiple delivery dates (${conflict.spans.map((s) => `"${s.quote}"`).join(' vs. ')}). Which target launch date is accurate?`;
    }
    addQuestion(
      text,
      conflict.summary,
      'high',
      'conflict',
      conflict.findingIds,
    );
  }

  // 2. Contact form destination & fields (High priority if requested & missing)
  const missingFormDest = findings.find(
    (f) => f.status === 'missing' && f.title === 'Contact form destination & fields',
  );
  if (missingFormDest && !excludedFeatureKeys.has('contact_form')) {
    const formFinding = findings.find(
      (f) => f.featureKey === 'contact_form' && f.inclusion !== 'excluded',
    );
    const qId = addQuestion(
      'Where should contact form submissions arrive, which fields are required, and what message should visitors see after submitting?',
      formFinding?.hasAgreedAcceptance
        ? 'Clarifies form routing and fields.'
        : 'Also defines the acceptance test for the contact form.',
      'high',
      'acceptance',
      [missingFormDest.id, ...(formFinding ? [formFinding.id] : [])],
    );
    if (qId) missingFormDest.relatedQuestionId = qId;
  }

  // 3. Page names and allocation (High priority)
  const missingPages = findings.find(
    (f) =>
      f.status === 'missing' &&
      (f.category === 'pages' || f.category === 'page_count'),
  );
  if (missingPages) {
    const pageCountFinding = findings.find((f) => f.category === 'page_count' && f.extractedPageCount);
    const text = pageCountFinding?.extractedPageCount
      ? `Which ${pageCountFinding.extractedPageCount} pages do you need, and which sections or features should appear on each page?`
      : 'How many pages should the website include, and what are the names of each page?';
    const qId = addQuestion(
      text,
      'Prevents scope drift on layout and page structure.',
      'high',
      'scope',
      [missingPages.id, ...(pageCountFinding ? [pageCountFinding.id] : [])],
    );
    if (qId) missingPages.relatedQuestionId = qId;
  }

  // 3b. General non-website missing core features & target users
  const missingCoreFeatures = findings.find(
    (f) => f.status === 'missing' && f.title === 'Core features and scope',
  );
  if (missingCoreFeatures) {
    const qId = addQuestion(
      'Which core features, screens, and workflows must be included in the first release?',
      'Clarifies scope for non-website projects alongside manual review.',
      'high',
      'scope',
      [missingCoreFeatures.id],
    );
    if (qId) missingCoreFeatures.relatedQuestionId = qId;
  }

  const missingUsers = findings.find(
    (f) => f.status === 'missing' && f.title === 'Target users and roles',
  );
  if (missingUsers) {
    const qId = addQuestion(
      'Who are the target users or roles, and what should each role be able to do?',
      'Defines user flows, access control, and offline/platform requirements.',
      'high',
      'scope',
      [missingUsers.id],
    );
    if (qId) missingUsers.relatedQuestionId = qId;
  }

  // 4. Multiple interpretation questions (Innovation 1) for active/unclear features
  // Strictly skip explicitly excluded features and items held in conflict (already asked above).
  for (const f of findings) {
    if (f.inclusion === 'excluded' || f.dismissed || f.isHeldForConflict) continue;
    if (!f.featureKey) continue;
    if (excludedFeatureKeys.has(f.featureKey) && f.phase !== 'future') continue;

    // Skip contact_form if missingFormDest already generated the combined question
    if (f.featureKey === 'contact_form' && missingFormDest) continue;

    // Skip menu/booking interpretation duplication only if already answered
    const def = FEATURE_CATALOG.find((d) => d.key === f.featureKey);
    if (def?.interpretationQuestion && !f.hasAgreedAcceptance) {
      const isFutureBooking = f.phase === 'future' && f.featureKey === 'booking';
      const priority: QuestionPriority =
        f.featureKey === 'booking' || f.featureKey === 'payments' || f.featureKey === 'user_accounts'
          ? 'high'
          : 'medium';
      const questionText = isFutureBooking
        ? `For the possible future booking feature (“${f.originalQuote ?? 'booking'}”), should we keep it out of phase 1? And if planned later, should guests submit a booking request, receive instant confirmation, or wait for staff approval?`
        : def.interpretationQuestion;
      const qId = addQuestion(
        questionText,
        `Multiple interpretations exist for ${f.title.toLowerCase()}.`,
        priority,
        'interpretation',
        [f.id],
      );
      if (qId && !f.relatedQuestionId) f.relatedQuestionId = qId;
    } else if (f.status === 'unclear' && !f.relatedQuestionId) {
      const qId = addQuestion(
        `Should "${f.title}" be included in the initial release, deferred to a future phase, or excluded?`,
        f.reason,
        f.phase === 'future' ? 'medium' : 'high',
        'scope',
        [f.id],
      );
      if (qId) f.relatedQuestionId = qId;
    }
  }

  // 5. Timeline & deadline clarifications
  const timelineFindings = findings.filter(
    (f) => f.category === 'timeline' && !f.isHeldForConflict && !f.dismissed,
  );
  for (const tf of timelineFindings) {
    if (tf.status === 'confirmed' && tf.datePrecision === 'firm') continue;
    if (tf.status === 'missing') {
      const qId = addQuestion(
        'What is your target launch date, and is it a flexible preference or a firm deadline?',
        'Helps plan milestones, reviews, and delivery capacity.',
        'high',
        'timeline',
        [tf.id],
      );
      if (qId) tf.relatedQuestionId = qId;
    } else if (tf.datePrecision === 'preferred') {
      const qId = addQuestion(
        `For "${tf.originalQuote}", which exact calendar date (and timezone) do you mean, and is it a flexible target or a firm deadline?`,
        'Distinguishes preferred timing from a contractual deadline.',
        'high',
        'timeline',
        [tf.id],
      );
      if (qId) tf.relatedQuestionId = qId;
    } else if (
      tf.datePrecision === 'ambiguous' &&
      /\b(?:in|within)\s+(?:\d{1,3}|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|couple\s+of|few)\s+(?:business\s+|working\s+)?(?:days?|weeks?|months?)\b/i.test(
        tf.originalQuote ?? '',
      )
    ) {
      const qId = addQuestion(
        `For "${tf.originalQuote}", what is the start date this duration counts from, does it mean calendar or business days, and is it a firm deadline or a flexible target?`,
        'Turns a relative duration into a verifiable schedule without inventing a calendar date.',
        'high',
        'timeline',
        [tf.id],
      );
      if (qId) tf.relatedQuestionId = qId;
    } else {
      const vt = VAGUE_TERMS.find((v) => v.pattern.test(tf.originalQuote ?? ''));
      const qId = addQuestion(
        vt?.question ?? `What exact target launch date do you mean by "${tf.originalQuote}"?`,
        tf.reason,
        'high',
        'timeline',
        [tf.id],
      );
      if (qId) tf.relatedQuestionId = qId;
    }
  }

  // 7. Content ownership & timing
  const missingContent = findings.find(
    (f) => f.status === 'missing' && f.category === 'content',
  );
  if (missingContent) {
    const hasClientNote = findings.some(
      (f) => f.category === 'content' && f.status === 'confirmed' && f.owner === 'client',
    );
    const qId = addQuestion(
      hasClientNote
        ? 'When can you send your confirmed assets, and who will provide the remaining written copy, logo, and brand assets?'
        : 'Who will supply the written copy, photos, logo, and brand assets — and when will they be ready?',
      'Launch dates depend on timely client asset delivery.',
      'medium',
      'content',
      [missingContent.id],
    );
    if (qId) missingContent.relatedQuestionId = qId;
  }

  // 8. Final acceptance & approval process
  const missingAcceptance = findings.find(
    (f) => f.status === 'missing' && f.category === 'acceptance',
  );
  if (missingAcceptance) {
    const qId = addQuestion(
      'Who will sign off on the finished work, how many revision rounds should be included, and what checks must pass before launch?',
      'Defines completion and prevents open-ended revision cycles.',
      'medium',
      'approval',
      [missingAcceptance.id],
    );
    if (qId) missingAcceptance.relatedQuestionId = qId;
  }

  // 9. Budget & constraints (Lower priority unless missing everything else)
  const missingBudget = findings.find(
    (f) => f.status === 'missing' && f.category === 'budget',
  );
  if (missingBudget) {
    const qId = addQuestion(
      'Do you have a target budget range (and should hosting, domain, or third-party tool costs be separate)?',
      'Ensures proposed solutions fit financial constraints.',
      'low',
      'budget',
      [missingBudget.id],
    );
    if (qId) missingBudget.relatedQuestionId = qId;
  }

  // 10. Technical / hosting constraints
  const missingTech = findings.find(
    (f) => f.status === 'missing' && f.category === 'technical_constraint',
  );
  if (missingTech) {
    const qId = addQuestion(
      'Do you have an existing domain, hosting account, or preferred platform/CMS (or should we recommend a free/low-cost setup)?',
      'Avoids rework if client already uses specific tools.',
      'low',
      'constraints',
      [missingTech.id],
    );
    if (qId) missingTech.relatedQuestionId = qId;
  }

  // 11. Vague qualifier questions
  for (const vf of findings) {
    if (vf.category !== 'vague_term' || vf.dismissed) continue;
    const vt = VAGUE_TERMS.find((v) => v.pattern.test(vf.originalQuote ?? ''));
    const qId = addQuestion(
      vt?.question ?? `Could you share concrete examples or criteria for "${vf.originalQuote}"?`,
      vf.reason,
      'low',
      'scope',
      [vf.id],
    );
    if (qId) vf.relatedQuestionId = qId;
  }

  // Sort deterministically by priority (high -> medium -> low), keeping logical order inside each tier
  const rank: Record<QuestionPriority, number> = { high: 0, medium: 1, low: 2 };
  // Within a tier settle scope before dates, then proof of completion.
  function topicOrder(q: ClientQuestion) {
    switch (q.category) {
      case 'conflict': return 0;
      case 'scope':
      case 'interpretation': return q.priority === 'low' ? 5 : 1;
      case 'timeline':
      case 'content': return 2;
      case 'acceptance':
      case 'approval': return 3;
      default: return 4;
    }
  }
  questions.sort((a, b) => rank[a.priority] - rank[b.priority] || topicOrder(a) - topicOrder(b) || a.order - b.order);

  // Assign clean sequential order and pre-select top 5 prioritized questions by default
  questions.forEach((q, idx) => {
    q.order = idx;
    q.selected = idx < 5;
  });

  return questions;
}
