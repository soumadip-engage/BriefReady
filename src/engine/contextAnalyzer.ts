import type { ProjectPhase, ResponsibilityOwner } from '../types/brief';

export interface ClauseContext {
  isNegated: boolean;
  isUncertain: boolean;
  isConditional: boolean;
  isFuture: boolean;
  phase: ProjectPhase;
  owner: ResponsibilityOwner;
  isQuotedExample: boolean;
}

const UNCERTAINTY_PATTERN =
  /\b(?:maybe|perhaps|possibly|might|may\s+(?:add|need|want|include)|could\s+(?:add|include|also)|not\s+sure|undecided|tbd|to\s+be\s+decided|if\s+needed|probably|potentially|nice[- ]to[- ]have|optional(?:ly)?|bonus|stretch\s+goal|would\s+be\s+nice|we['’]?ll\s+see|considering|thinking\s+about|open\s+to)\b/i;

const CONDITIONAL_PATTERN =
  /\b(?:if\s+(?:budget|time|needed|possible|we\s+have|required|approved|feasible|available)|depending\s+on|subject\s+to|unless\s+|provided\s+that|assuming\s+(?:we|the|you)|once\s+we\s+decide)\b/i;

const FUTURE_PHASE_PATTERN =
  /\b(?:later|phase\s*(?:2|two|ii|3|three)|v2|version\s*2|second\s+(?:phase|release|version)|future(?:\s+phase|\s+release|\s+update)?|after\s+launch|post[- ]launch|next\s+(?:phase|release|quarter|year|month|iteration)|down\s+the\s+(?:road|line)|eventually|follow[- ]up\s+phase|in\s+the\s+future)\b/i;

const INITIAL_PHASE_PATTERN =
  /\b(?:first\s+release|initial\s+(?:release|launch|scope|version|build)|for\s+(?:launch|v1)|version\s*1|v1|mvp|phase\s*(?:1|one|i)|right\s+now|at\s+launch|initial\s+site)\b/i;

const STRONG_NEGATION_PATTERN =
  /\b(?:no|not|without|exclude|excluding|excluded|skip|omit|omitting|don['’]t\s+(?:include|add|build|need|want|put)|do\s+not\s+(?:include|add|build|need|want|put)|never\s+(?:include|add|allow)|out\s+of\s+scope|not\s+in\s+scope|won['’]t\s+(?:need|include|have)|will\s+not\s+(?:need|include|have)|doesn['’]t\s+need|does\s+not\s+need|hold\s+off\s+on|leave\s+out|drop)\b/i;

const FALSE_POSITIVE_NEGATION_PATTERN =
  /\b(?:not\s+only|don['’]t\s+hesitate|do\s+not\s+hesitate|no\s+problem|no\s+worries|not\s+a\s+problem|can['’]t\s+wait|without\s+(?:fail|delay|issue|errors?|overflow|scrolling|bugs?))\b/i;

const CLIENT_OWNERSHIP_PATTERN =
  /\b(?:we['’]ll|we\s+will|i['’]ll|i\s+will|our\s+team\s+(?:will|can|is\s+going\s+to)|my\s+team\s+(?:will|can)|the\s+client\s+will|client\s+will|we\s+already\s+have|i\s+already\s+have|we\s+have|i\s+have|we\s+can\s+provide|i\s+can\s+provide|provided\s+by\s+(?:us|our|me|the\s+client)|supplied\s+by\s+(?:us|our|me|the\s+client)|we\s+supply|we\s+provide)\b/i;

const BUILDER_OWNERSHIP_PATTERN =
  /\b(?:build|create|develop|design|implement|set\s+up|setup|configure|add|include|make|deliver|launch|deploy|code|integrate|you\s+(?:handle|build|design|create|write|source|provide))\b/i;

const QUOTED_EXAMPLE_PATTERN = /\b(?:for\s+example|e\.g\.|such\s+as|like\s+["“])/i;

export function analyzeClauseContext(clauseText: string): ClauseContext {
  const normalized = clauseText.replace(/[’‘]/g, "'");
  const isUncertain = UNCERTAINTY_PATTERN.test(normalized);
  const isConditional = CONDITIONAL_PATTERN.test(normalized);
  const isFuture = FUTURE_PHASE_PATTERN.test(normalized);
  const isInitial = INITIAL_PHASE_PATTERN.test(normalized);

  const phase: ProjectPhase = isFuture && !isInitial
    ? 'future'
    : isInitial
      ? 'initial'
      : 'unspecified';

  const hasFalseNeg = FALSE_POSITIVE_NEGATION_PATTERN.test(normalized);
  const isNegated =
    STRONG_NEGATION_PATTERN.test(normalized) &&
    !(hasFalseNeg && normalized.replace(FALSE_POSITIVE_NEGATION_PATTERN, '').match(STRONG_NEGATION_PATTERN) === null);

  let owner: ResponsibilityOwner = 'tbd';
  const clientMatch = CLIENT_OWNERSHIP_PATTERN.test(normalized);
  const builderMatch = BUILDER_OWNERSHIP_PATTERN.test(normalized);
  if (clientMatch && !/\byou\s+(?:will|should|can)\s+(?:send|provide|build|write)/i.test(normalized)) {
    owner = builderMatch && /\band\s+(?:you|build|create|design|set\s+up)/i.test(normalized) ? 'shared' : 'client';
  } else if (builderMatch) {
    owner = 'builder';
  }

  const isQuotedExample =
    QUOTED_EXAMPLE_PATTERN.test(normalized) && /["“'‘][^"”'’]{4,}["”'’]/.test(clauseText);

  return {
    isNegated,
    isUncertain,
    isConditional,
    isFuture,
    phase,
    owner,
    isQuotedExample,
  };
}

/**
 * Checks whether a specific match position inside a clause is locally negated,
 * preventing "include a menu, no online payments" from negating "menu"!
 */
export function isTermLocallyNegated(clauseText: string, matchStart: number): boolean {
  const normalizedBefore = clauseText
    .slice(0, matchStart)
    .replace(/[’‘]/g, "'");
  // Examine the most recent ~55 characters before the match, resetting after "but", "and", ",", ";"
  const splitParts = normalizedBefore.split(/(?:,|;|\bbut\b|\bhowever\b|\balthough\b|\bexcept\b)/i);
  const localWindow = (splitParts[splitParts.length - 1] ?? '').slice(-65);

  if (/\b(?:not\s+only|without\s+fail|no\s+problem|no\s+worries)\b/i.test(localWindow)) {
    const cleaned = localWindow.replace(FALSE_POSITIVE_NEGATION_PATTERN, '');
    if (!STRONG_NEGATION_PATTERN.test(cleaned)) return false;
  }

  // Handle "no X or Y" / "exclude X and Y" / "don't include X or Y"
  if (
    /\b(?:no|not|without|exclude|excluding|skip|omit|don't\s+(?:include|add|need|want|build)|do\s+not\s+(?:include|add|need|want|build)|never\s+(?:include|add)|won't\s+(?:need|include|have)|will\s+not\s+(?:need|include|have)|leave\s+out|hold\s+off\s+on|out\s+of\s+scope)\b/i.test(
      localWindow,
    )
  ) {
    return true;
  }

  // Handle trailing negation: "online payments are not needed" / "booking is excluded" / "payments out of scope"
  const after = clauseText.slice(matchStart, matchStart + 55).replace(/[’‘]/g, "'");
  const firstClauseAfter = after.split(/[,;.]/)[0] ?? '';
  if (
    /^\s*[\w\s/-]{0,28}\b(?:not\s+(?:needed|required|included|in\s+scope|necessary)|excluded|out\s+of\s+scope|omitted|skipped)\b/i.test(
      firstClauseAfter,
    )
  ) {
    return true;
  }

  return false;
}

/**
 * Checks whether a term appears inside a locally future/optional/conditional window.
 */
export function isTermLocallyUncertainOrFuture(
  clauseText: string,
  matchStart: number,
  matchEnd: number,
): { uncertain: boolean; future: boolean; conditional: boolean; phase: ProjectPhase } {
  const before = clauseText.slice(0, matchStart).replace(/[’‘]/g, "'");
  const after = clauseText.slice(matchEnd, matchEnd + 55).replace(/[’‘]/g, "'");
  const prevSplit = before.split(/(?:,|;|\band\b|\bbut\b|\bhowever\b)/i);
  const localBefore = (prevSplit[prevSplit.length - 1] ?? '').slice(-70);
  const localAfter = (after.split(/(?:,|;|\bbut\b|\bhowever\b)/i)[0] ?? '');
  const localPhrase = `${localBefore} ${localAfter}`;

  const uncertain = UNCERTAINTY_PATTERN.test(localPhrase);
  const conditional = CONDITIONAL_PATTERN.test(localPhrase);
  const future = FUTURE_PHASE_PATTERN.test(localPhrase);
  const initial = INITIAL_PHASE_PATTERN.test(localPhrase);

  const wholeFuture = FUTURE_PHASE_PATTERN.test(clauseText);
  const wholeInitial = INITIAL_PHASE_PATTERN.test(clauseText);
  const wholeConditional = CONDITIONAL_PATTERN.test(clauseText);

  const effectiveFuture = future || (wholeFuture && !initial && !wholeInitial);
  const effectiveConditional = conditional || (wholeConditional && !initial);
  const phase: ProjectPhase =
    effectiveFuture && !initial ? 'future' : initial || wholeInitial ? 'initial' : 'unspecified';

  return {
    uncertain: uncertain || effectiveConditional,
    future: effectiveFuture,
    conditional: effectiveConditional,
    phase,
  };
}

/**
 * Checks if a term falls directly inside double quotes following an example marker
 * like `For example, "add booking"` or `e.g., 'include payments'`.
 */
export function isMatchInsideQuotedExample(
  clauseText: string,
  matchStart: number,
  matchEnd: number,
): boolean {
  const before = clauseText.slice(0, matchStart);
  const after = clauseText.slice(matchEnd);
  const hasOpeningQuote = /["“][^"”]*$/.test(before);
  const hasClosingQuote = /^[^"”]*["”]/.test(after);
  if (hasOpeningQuote && hasClosingQuote) {
    return /\b(?:for\s+example|e\.g\.|such\s+as|like|say|imagine|sample|quoted|wrote)\b/i.test(before);
  }
  return false;
}
