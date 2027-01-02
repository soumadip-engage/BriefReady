import type {
  AnalysisSegment,
  DatePrecision,
  Finding,
  InclusionState,
  ProjectPhase,
  ResponsibilityOwner,
} from '../types/brief';
import {
  analyzeClauseContext,
  isMatchInsideQuotedExample,
  isTermLocallyNegated,
  isTermLocallyUncertainOrFuture,
} from './contextAnalyzer';
import { parsePageCount, verifyFindingEvidence } from './evidenceVerifier';
import {
  FEATURE_CATALOG,
  PAGE_NAME_KEYWORDS,
  VAGUE_TERMS,
} from './knowledgeBase';
import { locateMatchSpan } from './segmenter';
import { nextDeterministicId } from '../utils/id';

export interface ExtractionOutput {
  projectType: string;
  isWebProject: boolean;
  findings: Finding[];
  mentionedPageNames: string[];
  hasAgreedOverallAcceptance: boolean;
  hasApprovalProcess: boolean;
  hasClientContentNote: boolean;
  hasAnyTimeline: boolean;
  hasAnyBudget: boolean;
  hasContactForm: boolean;
  hasFormDestination: boolean;
  excludedFeatureKeys: Set<string>;
}

const PROJECT_TYPE_PATTERNS: ReadonlyArray<{ label: string; isWeb: boolean; pattern: RegExp }> = [
  {
    label: 'Café website',
    isWeb: true,
    pattern: /\b(?:caf[eé]|coffee\s+shop|bakery|restaurant|bistro)\s+(?:website|site|web\s*page)\b/i,
  },
  {
    label: 'Dental / clinic website',
    isWeb: true,
    pattern: /\b(?:dental|clinic|medical|healthcare|doctor)\s+(?:website|site)\b/i,
  },
  {
    label: 'E-commerce website',
    isWeb: true,
    pattern: /\b(?:e-?commerce\s+(?:website|site|store|platform)|online\s+(?:store|shop))\b/i,
  },
  {
    label: 'Landing page',
    isWeb: true,
    pattern: /\blanding\s+page\b/i,
  },
  {
    label: 'Portfolio website',
    isWeb: true,
    pattern: /\bportfolio(?:\s+(?:website|site))?\b/i,
  },
  {
    label: 'Marketing website',
    isWeb: true,
    pattern: /\bmarketing\s+(?:website|site)\b/i,
  },
  {
    label: 'Website redesign',
    isWeb: true,
    pattern: /\bwebsite\s+redesign|redesign\s+(?:our|the|my)?\s*(?:website|site)\b/i,
  },
  {
    label: 'Web application',
    isWeb: true,
    pattern: /\b(?:web\s+app(?:lication)?|saas\s+(?:app|platform|website)|portal)\b/i,
  },
  {
    label: 'Brochure / business website',
    isWeb: true,
    pattern: /\b(?:business|company|corporate|brochure|agency|small\s+business)\s+(?:website|site)\b/i,
  },
  {
    label: 'Mobile application',
    isWeb: false,
    pattern: /\b(?:mobile|ios|android)(?:[ \t]+(?!website\b|site\b|and\b|or\b|web\b)[a-z-]+){0,3}[ \t]+app(?:lication)?\b/i,
  },
  {
    label: 'Desktop application',
    isWeb: false,
    pattern: /\b(?:desktop\s+(?:app(?:lication)?|software|tool|program)|windows\s+app|mac\s+app)\b/i,
  },
  {
    label: 'Website',
    isWeb: true,
    pattern: /\b(?:website|web\s+site|site)\b/i,
  },
];

const PAGE_COUNT_MATCH =
  /\b(\d{1,3}|one|single|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)[\s-]+(?:web\s*)?(?:pages?|pgs?)\b/i;

const BUDGET_PATTERN =
  /(?:\b(?:budget(?:\s+is|\s+of|\s+around|\s+under|\s+up\s+to)?|cost|price|cap|spend|max(?:imum)?)\b[^.;]{0,28}(?:[$€£₹]\s?\d[\d,]*(?:\.\d{1,2})?(?:\s?k)?|\b(?:USD|EUR|GBP|INR|rs\.?)\s?\d[\d,]*(?:\s?k)?)|(?:[$€£₹]\s?\d[\d,]*(?:\.\d{1,2})?(?:\s?k)?|\b(?:USD|EUR|GBP|INR)\s?\d[\d,]*(?:\s?k)?)\s*(?:budget|max|cap|total)?)/i;

const MONTH_DATE_PATTERN =
  /\b(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{4})?|(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|\d{4}-\d{2}-\d{2})\b/i;

const WEEKDAY_OR_RELATIVE_DATE_PATTERN =
  /\b(?:by|before|on|live\s+by|launch\s+by|ready\s+by|due)\s+(?:next\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|tonight|this\s+week|next\s+week|end\s+of\s+(?:the\s+)?(?:week|month)|eow|eom|\d+\s+(?:days?|weeks?|months?))\b/i;

const DURATION_DEADLINE_PATTERN =
  /\b(?:in|within)\s+(?:\d{1,3}|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|couple\s+of|few)\s+(?:business\s+|working\s+)?(?:days?|weeks?|months?)\b/i;

const FIRM_TIMELINE_CUE =
  /\b(?:must\s+(?:launch|be\s+live|go\s+live|be\s+ready|finish|deliver)|hard\s+deadline|strict\s+deadline|deadline\s+(?:is|:)|required\s+by|needed\s+by|due\s+by|due\s+on|mandatory\s+launch|no\s+later\s+than)\b/i;

const PREFERRED_TIMELINE_CUE =
  /\b(?:ideally|hoping\s+(?:for|to)|prefer(?:ably|red)?|target(?:ing)?|aiming\s+for|would\s+like|roughly|around|approx(?:imately)?|tentative(?:ly)?|if\s+possible)\b/i;

const CLIENT_ASSET_PATTERN =
  /\b(?:photos?|photography|images?|pictures?|logo|brand\s+(?:assets?|guidelines?|kit|colors?)|copy|copywriting|text|content|videos?|menu\s+items?|prices?|translations?|product\s+list)\b/i;

const APPROVAL_PATTERN =
  /\b(?:approv(?:es?|al|ing)|sign[- ]?off|signs?\s+off|final\s+review|staging\s+link|revisions?\s+rounds?|rounds?\s+of\s+revisions?)\b/i;

const ACCEPTANCE_PATTERN =
  /\b(?:before\s+sign[- ]?off|acceptance\s+criteri(?:a|on)|definition\s+of\s+done|considered\s+(?:done|complete)|passes?\s+(?:lighthouse|accessibility|qa|test)|test\s+(?:email|submission|booking|order)\s+must|must\s+(?:arrive\s+at|pass|work\s+on|be\s+verified)|zero\s+critical\s+bugs?)\b/i;

const FORM_DESTINATION_PATTERN =
  /\b(?:arrive\s+at|sent\s+to|send\s+(?:submissions?|messages?|emails?|forms?)\s+to|forwarded?\s+to|goes?\s+to|email\s+address|inbox)\b[^\n.;]{0,50}(?:[\w.+-]+@[\w-]+\.[\w.-]+|slack|crm|google\s+sheet|hubspot|airtable|inbox)/i;

// Keep short, explicit exclusions in the client's words. A catalogue hit only
// covers its own list item. Stop at a contrast, a new instruction or a date.
function* uncataloguedExclusions(clause: string) {
  const cues = /\b(?:no|without|exclude|excluding|skip|omit|(?:don['’]t|do\s+not)\s+(?:include|need|want|add))\s+/gi;
  const seen = new Set<string>();
  for (const cue of clause.matchAll(cues)) {
    const start = cue.index + cue[0].length;
    // Match the same 140-character scope window as isTermLocallyNegated.
    const window = clause.slice(start, start + 141);
    const list = window.split(
      /[.;!?]|\b(?:but|however|except|instead|although|whereas|for now|at launch|in the|yet)\b/i, 1,
    )[0];
    let offset = start;
    for (const part of list.split(/,|\b(?:and|or)\b/i)) {
      const item = part.trim().replace(/\s+(?:needed|required)$/i, '');
      if (!item) continue;
      const pos = clause.indexOf(item, offset);
      offset = pos + item.length;
      if (offset - start > 140) break;
      if (/^(?:the client|client|no|without|please|add|include|build|create|design|make|we|i|they|our|it|must|need|want|also|maybe|problem|worries|rush|delay|hurry|budget|deadline|idea|clue|doubt|fail|overflow|more than)\b/i.test(item)) break;
      if (/\b(?:is|are|should|will|by|within|in|on|before|after|needed|required|due)\b/i.test(item)) break;
      if (!isTermLocallyNegated(clause, pos)) break;
      if (!/^[a-z][a-z0-9 /-]{2,36}$/i.test(item) || FEATURE_CATALOG.some(def => def.pattern.test(item))) continue;
      if (seen.has(item.toLowerCase())) continue;
      seen.add(item.toLowerCase());
      // Include the governing negation in every quote, even for later items.
      yield { item, start: cue.index, length: offset - cue.index };
    }
  }
}

function finalizeFinding(originalText: string, draft: Omit<Finding, 'evidenceCheck'>): Finding {
  const withCheck: Finding = {
    ...draft,
    evidenceCheck: 'not_applicable',
  };
  withCheck.evidenceCheck = verifyFindingEvidence(originalText, withCheck);
  return withCheck;
}

function titleFromClause(clause: string): string {
  const cleaned = clause.trim().replace(/[.?!]+$/, '');
  return cleaned.length > 72 ? `${cleaned.slice(0, 69)}...` : cleaned;
}

export function extractRequirements(
  originalText: string,
  segments: AnalysisSegment[],
  sourceRevision: number,
): ExtractionOutput {
  const findings: Finding[] = [];
  const excludedFeatureKeys = new Set<string>();
  const mentionedPageNamesSet = new Set<string>();
  const seenFeatureKeyPhase = new Map<string, Finding>();
  const seenVagueTerms = new Set<string>();

  let projectType = 'Unspecified project';
  let isWebProject = false;
  let projectTypeExtracted = false;
  let hasAgreedOverallAcceptance = false;
  let hasApprovalProcess = false;
  let hasClientContentNote = false;
  let hasAnyTimeline = false;
  let hasAnyBudget = false;
  let hasContactForm = false;
  let hasFormDestination = false;

  // Detect any explicit form destination across full text (e.g., reception@clinic.example)
  if (FORM_DESTINATION_PATTERN.test(originalText)) {
    hasFormDestination = true;
  }

  for (const seg of segments) {
    const clause = seg.text;
    const ctx = analyzeClauseContext(clause);

    // Skip purely irrelevant/empty punctuation segments
    if (!/\p{L}/u.test(clause)) continue;

    // 1. Project type (first strong match)
    if (!projectTypeExtracted) {
      for (const pt of PROJECT_TYPE_PATTERNS) {
        const m = clause.match(pt.pattern);
        if (m && m.index !== undefined) {
          const span = locateMatchSpan(originalText, seg, m.index, m[0].length);
          projectType = pt.label;
          isWebProject = pt.isWeb;
          projectTypeExtracted = true;
          const status = ctx.isQuotedExample || ctx.isUncertain ? 'unclear' : 'confirmed';
          findings.push(
            finalizeFinding(originalText, {
              id: nextDeterministicId('proj', sourceRevision),
              sourceRevision,
              category: 'project_type',
              title: 'Project type',
              originalQuote: span.quote,
              originalValue: pt.label,
              currentValue: pt.label,
              status,
              sourceStart: span.start,
              sourceEnd: span.end,
              reason:
                status === 'confirmed'
                  ? `Explicitly identifies the project as a ${pt.label.toLowerCase()}.`
                  : 'Project type appears inside an example or uncertain clause.',
              owner: ctx.owner === 'client' ? 'shared' : 'builder',
              phase: ctx.phase === 'future' ? 'future' : 'initial',
              inclusion: status === 'confirmed' ? 'included' : 'optional',
              isDeliverable: false,
              relatedQuestionId: null,
              completed: false,
              pendingEdit: null,
            }),
          );
          break;
        }
      }
    }

    // 2. Page count extraction (captures EVERY mention so conflicts are detected!)
    const pageMatch = clause.match(PAGE_COUNT_MATCH);
    if (pageMatch && pageMatch.index !== undefined) {
      const count = parsePageCount(pageMatch[0]);
      if (count !== null) {
        const negated = isTermLocallyNegated(clause, pageMatch.index);
        const span = locateMatchSpan(originalText, seg, pageMatch.index, pageMatch[0].length);
        const label = `${count}-page website`;
        const localUnc = isTermLocallyUncertainOrFuture(
          clause,
          pageMatch.index,
          pageMatch.index + pageMatch[0].length,
        );
        const status = negated
          ? 'confirmed'
          : localUnc.uncertain || ctx.isQuotedExample
            ? 'unclear'
            : 'confirmed';

        findings.push(
          finalizeFinding(originalText, {
            id: nextDeterministicId('pages-count', sourceRevision),
            sourceRevision,
            category: negated ? 'exclusion' : 'page_count',
            title: negated ? `Excluded page scope (${count} pages)` : 'Page count & website build',
            originalQuote: span.quote,
            originalValue: `${count} ${count === 1 ? 'page' : 'pages'}`,
            currentValue: `${count} ${count === 1 ? 'page' : 'pages'}`,
            status,
            sourceStart: span.start,
            sourceEnd: span.end,
            reason: negated
              ? `Explicitly excludes a ${count}-page scope.`
              : status === 'confirmed'
                ? `Client explicitly requested a ${label}.`
                : `Page count is mentioned with uncertainty or condition ("${clause}").`,
            owner: 'builder',
            phase: localUnc.phase === 'future' ? 'future' : localUnc.phase === 'initial' ? 'initial' : 'initial',
            inclusion: negated ? 'excluded' : localUnc.conditional ? 'conditional' : localUnc.uncertain ? 'optional' : 'included',
            isDeliverable: !negated && status === 'confirmed' && localUnc.phase !== 'future',
            relatedQuestionId: null,
            completed: false,
            pendingEdit: null,
            extractedPageCount: count,
            acceptanceSuggestions: [
              `All ${count} agreed pages load cleanly on desktop and mobile with approved copy and assets.`,
              'Navigation links connect every page without broken routes.',
            ],
          }),
        );
      }
    }

    // 3. Explicit named pages list (e.g., "Home, Services, About, and Contact")
    const namedListMatch = clause.match(/:\s*([A-Za-z][A-Za-z\s,&/]+)(?:[.?!]|$)/);
    if (namedListMatch && /\bpages?\b/i.test(clause.slice(0, namedListMatch.index ?? 0))) {
      const items = namedListMatch[1]
        .split(/,|\band\b/i)
        .map((s) => s.trim())
        .filter((s) => s.length >= 2 && s.length <= 24 && /^[A-Za-z][A-Za-z\s]+$/.test(s));
      if (items.length >= 2 && namedListMatch.index !== undefined) {
        items.forEach((p) => mentionedPageNamesSet.add(p));
        const span = locateMatchSpan(
          originalText,
          seg,
          namedListMatch.index + 1,
          namedListMatch[1].length,
        );
        findings.push(
          finalizeFinding(originalText, {
            id: nextDeterministicId('pages-names', sourceRevision),
            sourceRevision,
            category: 'pages',
            title: 'Named pages',
            originalQuote: span.quote.trim(),
            originalValue: items.join(', '),
            currentValue: items.join(', '),
            status: ctx.isUncertain ? 'unclear' : 'confirmed',
            sourceStart: originalText.indexOf(span.quote.trim(), span.start),
            sourceEnd:
              originalText.indexOf(span.quote.trim(), span.start) + span.quote.trim().length,
            reason: `Client explicitly listed ${items.length} page names.`,
            owner: 'builder',
            phase: ctx.phase === 'future' ? 'future' : 'initial',
            inclusion: ctx.isUncertain ? 'optional' : 'included',
            isDeliverable: false,
            relatedQuestionId: null,
            completed: false,
            pendingEdit: null,
          }),
        );
      }
    } else {
      for (const kw of PAGE_NAME_KEYWORDS) {
        if (kw.pattern.test(clause)) {
          mentionedPageNamesSet.add(kw.label);
        }
      }
    }

    // 4. Feature & technical/NFR catalog matching
    for (const def of FEATURE_CATALOG) {
      const match = clause.match(def.pattern);
      if (!match || match.index === undefined) continue;

      const matchStart = match.index;
      const matchEnd = matchStart + match[0].length;
      const localNegated = isTermLocallyNegated(clause, matchStart);
      const localUnc = isTermLocallyUncertainOrFuture(clause, matchStart, matchEnd);
      const quotedExample = isMatchInsideQuotedExample(clause, matchStart, matchEnd);

      // Determine owner specifically for this feature
      const isClientOwned =
        ctx.owner === 'client' &&
        !/\b(?:build|create|add|include|set\s+up|design|implement)\b/i.test(
          clause.slice(0, matchStart),
        );

      // Handle e.g. "No online payments." using the whole clause quote for clarity when concise
      const useWholeClause =
        (localNegated || localUnc.uncertain || localUnc.future || quotedExample) &&
        clause.length <= 95;
      const span = useWholeClause
        ? locateMatchSpan(originalText, seg, 0, clause.length)
        : locateMatchSpan(originalText, seg, matchStart, match[0].length);

      let inclusion: InclusionState = 'included';
      let status: 'confirmed' | 'unclear' = 'confirmed';
      let phase: ProjectPhase = localUnc.phase;
      let owner: ResponsibilityOwner = isClientOwned ? 'client' : 'builder';
      let isDeliverable = def.defaultDeliverable;
      let reason: string;

      if (quotedExample) {
        status = 'unclear';
        inclusion = 'optional';
        isDeliverable = false;
        reason = 'Mentioned inside a quoted example rather than as a direct requirement.';
      } else if (localNegated) {
        // Explicit exclusion (e.g., "No online payments" or "Do not include online booking in the first release")
        status = 'confirmed';
        inclusion = 'excluded';
        isDeliverable = false;
        owner = 'tbd';
        if (phase !== 'future') {
          excludedFeatureKeys.add(def.key);
        }
        reason =
          phase === 'initial'
            ? `Explicitly excluded from the initial release ("${clause}").`
            : `Explicitly excluded by the client ("${clause}"). Must not become a deliverable task.`;
      } else if (localUnc.future || localUnc.conditional || localUnc.uncertain) {
        status = 'unclear';
        inclusion = localUnc.conditional ? 'conditional' : 'optional';
        isDeliverable = false;
        phase = localUnc.future ? 'future' : phase;
        reason = localUnc.future
          ? 'Described as a possible future-phase item; excluded from the initial delivery checklist.'
          : localUnc.conditional
            ? 'Conditional requirement depending on external factors (e.g., budget or time).'
            : 'Worded as optional or uncertain; requires explicit confirmation before scoping.';
      } else {
        if (phase === 'unspecified') phase = 'initial';
        if (isClientOwned) {
          isDeliverable = false;
          reason = 'Client indicated ownership/provision of this item.';
        } else {
          reason =
            def.category === 'technical_constraint'
              ? `Explicit technical/platform requirement stated by the client.`
              : `Explicitly requested in the client’s message.`;
        }
      }

      if (def.key === 'contact_form' && !localNegated) {
        hasContactForm = true;
      }

      // Deduplicate identical (featureKey + same inclusion + same phase) unless conflicting/different clauses
      const dedupeKey = `${def.key}|${inclusion}|${phase}`;
      const existingSame = seenFeatureKeyPhase.get(dedupeKey);
      if (existingSame && !localNegated && existingSame.status === status) {
        continue;
      }

      // Check if acceptance criterion is already explicitly mentioned for this feature
      const hasAgreedAcceptanceForItem =
        ACCEPTANCE_PATTERN.test(originalText) &&
        originalText
          .toLowerCase()
          .includes(def.key === 'contact_form' ? 'form' : def.key.replace('_', ' '));

      const finding = finalizeFinding(originalText, {
        id: nextDeterministicId(localNegated ? 'excl' : def.category, sourceRevision),
        sourceRevision,
        category: localNegated ? 'exclusion' : def.category,
        title: localNegated
          ? `${def.label} (excluded)`
          : localUnc.future
            ? `${def.label} (future possibility)`
            : localUnc.conditional
              ? `${def.label} (conditional)`
              : def.label,
        featureKey: def.key,
        originalQuote: span.quote,
        originalValue: localNegated
          ? `Excluded: ${def.label}`
          : localUnc.future
            ? `Possible future scope: ${def.label}`
            : def.label,
        currentValue: localNegated
          ? `Excluded: ${def.label}`
          : localUnc.future
            ? `Possible future scope: ${def.label}`
            : def.label,
        status,
        sourceStart: span.start,
        sourceEnd: span.end,
        reason,
        owner,
        phase,
        inclusion,
        isDeliverable,
        relatedQuestionId: null,
        completed: false,
        pendingEdit: null,
        interpretations: localNegated ? undefined : def.interpretations,
        acceptanceSuggestions: localNegated ? undefined : def.acceptanceSuggestions,
        hasAgreedAcceptance: hasAgreedAcceptanceForItem,
      });

      seenFeatureKeyPhase.set(dedupeKey, finding);
      findings.push(finding);
    }

    // 5. Generic exclusion phrases not covered by catalog (e.g., "No stock photos", "No animations")
    if (!ctx.isQuotedExample) {
      for (const { item: excludedObj, start, length } of uncataloguedExclusions(clause)) {
        const span = locateMatchSpan(originalText, seg, start, length);
        findings.push(
          finalizeFinding(originalText, {
            id: nextDeterministicId('excl-gen', sourceRevision),
            sourceRevision,
            category: 'exclusion',
            title: `Excluded: ${excludedObj}`,
            originalQuote: span.quote,
            originalValue: `Excluded: ${excludedObj}`,
            currentValue: `Excluded: ${excludedObj}`,
            status: 'confirmed',
            sourceStart: span.start,
            sourceEnd: span.end,
            reason: 'Client explicitly excluded this item from scope.',
            owner: 'tbd',
            phase: ctx.phase === 'future' ? 'future' : 'initial',
            inclusion: 'excluded',
            isDeliverable: false,
            relatedQuestionId: null,
            completed: false,
            pendingEdit: null,
          }),
        );
      }
    }

    // 6. Client-provided content & ownership ("We'll send photos.", "Copy will be provided by our team.")
    if (ctx.owner === 'client' && CLIENT_ASSET_PATTERN.test(clause) && !ctx.isNegated) {
      const assets = clause.match(
        /\b(?:photos?|photography|images?|pictures?|logo|brand\s+(?:assets?|guidelines?|kit|colors?)|copy(?:writing)?|text|content|videos?|menu\s+items?|prices?|translations?|product\s+list)\b/gi,
      );
      if (assets && assets.length > 0) {
        hasClientContentNote = true;
        const uniqueAssets = [...new Set(assets.map((a) => a.toLowerCase()))];
        const assetLabel = uniqueAssets.join(', ');
        const displayLabel = assetLabel.charAt(0).toUpperCase() + assetLabel.slice(1);
        const span = locateMatchSpan(originalText, seg, 0, clause.length);
        findings.push(
          finalizeFinding(originalText, {
            id: nextDeterministicId('content', sourceRevision),
            sourceRevision,
            category: 'content',
            title: `Client responsibility: ${displayLabel}`,
            originalQuote: span.quote,
            originalValue: `Client provides ${assetLabel}`,
            currentValue: `Client provides ${assetLabel}`,
            status: ctx.isUncertain || ctx.isConditional ? 'unclear' : 'confirmed',
            sourceStart: span.start,
            sourceEnd: span.end,
            reason:
              'Client explicitly stated they will supply these assets; they must not be assigned as builder deliverables.',
            owner: 'client',
            phase: 'initial',
            inclusion: 'included',
            isDeliverable: false,
            relatedQuestionId: null,
            completed: false,
            pendingEdit: null,
          }),
        );
      }
    }

    // 7. Budget constraints
    const budgetMatch = clause.match(BUDGET_PATTERN);
    if (budgetMatch && budgetMatch.index !== undefined && !ctx.isQuotedExample) {
      const useClause = clause.length <= 80;
      const span = useClause
        ? locateMatchSpan(originalText, seg, 0, clause.length)
        : locateMatchSpan(originalText, seg, budgetMatch.index, budgetMatch[0].length);
      hasAnyBudget = true;
      const isApprox = /\b(?:around|approx|roughly|estimate|maybe|tbd|flexible|tight|about)\b/i.test(
        clause,
      );
      findings.push(
        finalizeFinding(originalText, {
          id: nextDeterministicId('budget', sourceRevision),
          sourceRevision,
          category: 'budget',
          title: isApprox ? 'Approximate budget constraint' : 'Budget constraint',
          originalQuote: span.quote,
          originalValue: span.quote.replace(/[.?!]+$/, ''),
          currentValue: span.quote.replace(/[.?!]+$/, ''),
          status: isApprox || ctx.isUncertain ? 'unclear' : 'confirmed',
          sourceStart: span.start,
          sourceEnd: span.end,
          reason: isApprox
            ? 'Budget figure is approximate; confirm exact cap and what it includes (hosting, domain, revisions).'
            : 'Client explicitly stated a budget constraint.',
          owner: 'shared',
          phase: 'initial',
          inclusion: 'included',
          isDeliverable: false,
          relatedQuestionId: null,
          completed: false,
          pendingEdit: null,
        }),
      );
    }

    // 8. Timeline & deadlines (firm vs preferred vs duration vs ambiguous — never invent calendar dates!)
    const monthDateMatch = clause.match(MONTH_DATE_PATTERN);
    const weekdayMatch = clause.match(WEEKDAY_OR_RELATIVE_DATE_PATTERN);
    const durationMatch = !monthDateMatch && !weekdayMatch ? clause.match(DURATION_DEADLINE_PATTERN) : null;
    if ((monthDateMatch || weekdayMatch || durationMatch) && !ctx.isQuotedExample) {
      hasAnyTimeline = true;
      if (durationMatch && durationMatch.index !== undefined) {
        const span = locateMatchSpan(originalText, seg, durationMatch.index, durationMatch[0].length);
        const durationText = span.quote;
        findings.push(
          finalizeFinding(originalText, {
            id: nextDeterministicId('timeline', sourceRevision),
            sourceRevision,
            category: 'timeline',
            title: `Duration deadline: “${durationText}”`,
            originalQuote: durationText,
            originalValue: `Duration stated: "${durationText}" — start date and exact calendar deadline to be confirmed`,
            currentValue: `Duration stated: "${durationText}" — start date and exact calendar deadline to be confirmed`,
            status: 'unclear',
            sourceStart: span.start,
            sourceEnd: span.end,
            reason:
              'Client stated a relative duration without specifying the start date, calendar vs. business days, or an exact calendar deadline.',
            owner: 'shared',
            phase: 'initial',
            inclusion: 'included',
            isDeliverable: false,
            relatedQuestionId: null,
            completed: false,
            pendingEdit: null,
            datePrecision: 'ambiguous',
          }),
        );
      } else {
        const rawMatch = monthDateMatch ?? weekdayMatch!;
        const isFirm = FIRM_TIMELINE_CUE.test(clause) && !PREFERRED_TIMELINE_CUE.test(clause);
        const isPreferred = PREFERRED_TIMELINE_CUE.test(clause) || (!isFirm && !monthDateMatch);
        const precision: DatePrecision = isFirm
          ? 'firm'
          : monthDateMatch && !PREFERRED_TIMELINE_CUE.test(clause)
            ? 'preferred'
            : isPreferred
              ? 'preferred'
              : 'ambiguous';

        const status = isFirm && monthDateMatch ? 'confirmed' : 'unclear';
        const span = locateMatchSpan(originalText, seg, 0, clause.length);
        const dateText = rawMatch[0];

        findings.push(
          finalizeFinding(originalText, {
            id: nextDeterministicId('timeline', sourceRevision),
            sourceRevision,
            category: 'timeline',
            title:
              precision === 'firm'
                ? `Firm deadline: ${dateText}`
                : precision === 'preferred'
                  ? `Preferred target date: ${dateText}`
                  : `Ambiguous timing: ${dateText}`,
            originalQuote: span.quote,
            originalValue:
              precision === 'firm'
                ? `Firm launch deadline: ${dateText}`
                : `Preferred launch target: ${dateText} (exact calendar date to be confirmed)`,
            currentValue:
              precision === 'firm'
                ? `Firm launch deadline: ${dateText}`
                : `Preferred launch target: ${dateText} (exact calendar date to be confirmed)`,
            status,
            sourceStart: span.start,
            sourceEnd: span.end,
            reason:
              precision === 'firm'
                ? 'Client expressed a firm launch deadline.'
                : 'Expressed as a preferred or relative date without a confirmed calendar date, timezone, or milestone schedule.',
            owner: 'shared',
            phase: 'initial',
            inclusion: 'included',
            isDeliverable: false,
            relatedQuestionId: null,
            completed: false,
            pendingEdit: null,
            datePrecision: precision,
          }),
        );
      }
    }

    // 9. Approval process
    if (APPROVAL_PATTERN.test(clause) && !ACCEPTANCE_PATTERN.test(clause)) {
      hasApprovalProcess = true;
      const span = locateMatchSpan(originalText, seg, 0, clause.length);
      findings.push(
        finalizeFinding(originalText, {
          id: nextDeterministicId('approval', sourceRevision),
          sourceRevision,
          category: 'approval',
          title: 'Approval & review process',
          originalQuote: span.quote,
          originalValue: titleFromClause(clause),
          currentValue: titleFromClause(clause),
          status: ctx.isUncertain ? 'unclear' : 'confirmed',
          sourceStart: span.start,
          sourceEnd: span.end,
          reason: 'Client explicitly referenced who approves deliverables or how review works.',
          owner: 'client',
          phase: 'initial',
          inclusion: 'included',
          isDeliverable: false,
          relatedQuestionId: null,
          completed: false,
          pendingEdit: null,
        }),
      );
    }

    // 10. Explicit acceptance / completion criteria
    if (ACCEPTANCE_PATTERN.test(clause)) {
      hasAgreedOverallAcceptance = true;
      const span = locateMatchSpan(originalText, seg, 0, clause.length);
      findings.push(
        finalizeFinding(originalText, {
          id: nextDeterministicId('accept', sourceRevision),
          sourceRevision,
          category: 'acceptance',
          title: 'Agreed acceptance criterion',
          originalQuote: span.quote,
          originalValue: titleFromClause(clause),
          currentValue: titleFromClause(clause),
          status: ctx.isUncertain ? 'unclear' : 'confirmed',
          sourceStart: span.start,
          sourceEnd: span.end,
          reason: 'Client explicitly specified a completion or sign-off check. Redundant acceptance questions are suppressed for this item.',
          owner: 'shared',
          phase: 'initial',
          inclusion: 'included',
          isDeliverable: false,
          relatedQuestionId: null,
          completed: false,
          pendingEdit: null,
          hasAgreedAcceptance: true,
        }),
      );
    }

    // 11. Vague / ambiguous adjectives & urgency phrases
    for (const vt of VAGUE_TERMS) {
      if (seenVagueTerms.has(vt.term)) continue;
      const vm = clause.match(vt.pattern);
      if (!vm || vm.index === undefined) continue;
      if (isTermLocallyNegated(clause, vm.index)) continue;

      seenVagueTerms.add(vt.term);
      const isUrgency = vt.term === 'quickly' || vt.term === 'asap' || vt.term === 'soon';
      if (isUrgency) hasAnyTimeline = true;

      const span = locateMatchSpan(originalText, seg, vm.index, vm[0].length);
      findings.push(
        finalizeFinding(originalText, {
          id: nextDeterministicId('vague', sourceRevision),
          sourceRevision,
          category: isUrgency ? 'timeline' : 'vague_term',
          title: isUrgency
            ? `Ambiguous urgency: “${span.quote}”`
            : `Vague qualifier: “${span.quote}”`,
          originalQuote: span.quote,
          originalValue: isUrgency
            ? `Ambiguous timing (“${span.quote}”) — exact date to be confirmed`
            : `Subjective requirement (“${span.quote}”) — needs concrete criteria`,
          currentValue: isUrgency
            ? `Ambiguous timing (“${span.quote}”) — exact date to be confirmed`
            : `Subjective requirement (“${span.quote}”) — needs concrete criteria`,
          status: 'unclear',
          sourceStart: span.start,
          sourceEnd: span.end,
          reason: vt.reason,
          owner: 'tbd',
          phase: 'initial',
          inclusion: 'included',
          isDeliverable: false,
          relatedQuestionId: null,
          completed: false,
          pendingEdit: null,
          datePrecision: isUrgency ? 'ambiguous' : 'none',
        }),
      );
    }
  }

  // Flag any feature findings whose key matched an explicit agreed acceptance criterion
  const acceptanceText = findings
    .filter((f) => f.category === 'acceptance' && f.status === 'confirmed')
    .map((f) => (f.originalQuote ?? '').toLowerCase())
    .join(' ');
  if (acceptanceText) {
    for (const f of findings) {
      if (!f.featureKey) continue;
      const keywords: Record<string, string[]> = {
        booking: ['booking', 'reservation'],
        contact_form: ['contact', 'form'],
        menu: ['menu'],
        payments: ['payment', 'checkout', 'order'],
        responsive: ['mobile', 'responsive'],
        accessibility: ['accessibility', 'wcag'],
        performance: ['lighthouse', 'speed', 'load'],
      };
      const kws = keywords[f.featureKey] ?? [f.featureKey.replace('_', ' ')];
      if (kws.some((kw) => acceptanceText.includes(kw))) {
        f.hasAgreedAcceptance = true;
      }
    }
  }

  // Clear generic "maybe" exclusion conflict when feature wasn't explicitly excluded
  // Ensure any feature that also had a client-provided content note isn't accidentally duplicated
  return {
    projectType,
    isWebProject,
    findings,
    mentionedPageNames: Array.from(mentionedPageNamesSet),
    hasAgreedOverallAcceptance,
    hasApprovalProcess,
    hasClientContentNote,
    hasAnyTimeline,
    hasAnyBudget,
    hasContactForm,
    hasFormDestination,
    excludedFeatureKeys,
  };
}
