import type { AnalysisSegment } from '../types/brief';

const ABBREVIATIONS = new Set([
  'mr',
  'mrs',
  'ms',
  'dr',
  'prof',
  'st',
  'vs',
  'etc',
  'approx',
  'eg',
  'ie',
  'no',
  'vol',
  'inc',
  'ltd',
  'co',
  'jr',
  'sr',
  'fig',
  'jan',
  'feb',
  'mar',
  'apr',
  'jun',
  'jul',
  'aug',
  'sep',
  'sept',
  'oct',
  'nov',
  'dec',
]);

function isAbbreviationBeforeDot(text: string, dotIndex: number): boolean {
  let start = dotIndex - 1;
  while (start >= 0 && /[A-Za-z.]/.test(text[start])) {
    start -= 1;
  }
  const token = text.slice(start + 1, dotIndex).toLowerCase().replace(/\./g, '');
  if (token.length === 1 && /[a-z]/.test(token)) {
    return true;
  }
  if (ABBREVIATIONS.has(token)) return true;
  // e.g. or i.e.
  if (text.slice(Math.max(0, dotIndex - 3), dotIndex + 1).toLowerCase() === 'e.g.' ||
      text.slice(Math.max(0, dotIndex - 3), dotIndex + 1).toLowerCase() === 'i.e.') {
    return true;
  }
  return false;
}

function isPartOfNumberOrUrlOrEmail(text: string, dotIndex: number): boolean {
  const prev = text[dotIndex - 1] ?? '';
  const next = text[dotIndex + 1] ?? '';
  if (/\d/.test(prev) && /\d/.test(next)) return true;
  // Domain / email dot followed directly by letter/digit without space
  if (/[A-Za-z0-9]/.test(prev) && /[A-Za-z0-9]/.test(next)) return true;
  return false;
}

function pushTrimmedSegment(
  originalText: string,
  rawStart: number,
  rawEnd: number,
  sentenceIndex: number,
  out: AnalysisSegment[],
): void {
  let start = rawStart;
  let end = rawEnd;

  while (start < end && /[\s•\-*–—]+/.test(originalText[start]) && !isSignificantBulletContent(originalText, start)) {
    // Only strip leading whitespace and bullet markers (like "- " or "• ")
    if (/\s/.test(originalText[start])) {
      start += 1;
    } else if (
      (originalText[start] === '-' ||
        originalText[start] === '*' ||
        originalText[start] === '•') &&
      start + 1 < end &&
      /\s/.test(originalText[start + 1])
    ) {
      start += 2;
    } else {
      break;
    }
  }

  while (end > start && /\s/.test(originalText[end - 1])) {
    end -= 1;
  }

  if (end <= start) return;

  // Strip numbered list marker at very start like "1. " or "2) "
  const slice = originalText.slice(start, end);
  const numberedPrefix = slice.match(/^(\d{1,2}[.)]\s+)/);
  if (numberedPrefix) {
    start += numberedPrefix[1].length;
  }

  while (end > start && /\s/.test(originalText[end - 1])) {
    end -= 1;
  }

  if (end <= start) return;

  const finalSlice = originalText.slice(start, end);
  out.push({
    id: `seg-${out.length + 1}`,
    text: finalSlice,
    start,
    end,
    sentenceIndex,
  });
}

function isSignificantBulletContent(text: string, idx: number): boolean {
  const ch = text[idx];
  if (ch === '-' || ch === '*' || ch === '•') {
    const next = text[idx + 1] ?? '';
    return !/\s/.test(next);
  }
  return !/\s/.test(ch);
}

/**
 * Segments exact original client text into sentence/clause units while keeping
 * exact UTF-16 code unit [start, end) offsets into originalText.
 * Never modifies, normalizes, or re-indexes characters (safe for emoji surrogate pairs,
 * CRLF newlines, curly quotes, and punctuation).
 */
export function segmentText(originalText: string): AnalysisSegment[] {
  const sentenceRanges: Array<{ start: number; end: number }> = [];
  let currentStart = 0;

  for (let i = 0; i < originalText.length; i += 1) {
    const ch = originalText[i];

    // Line breaks always create sentence boundaries for list items / paragraphs
    if (ch === '\n' || ch === '\r') {
      if (i > currentStart) {
        sentenceRanges.push({ start: currentStart, end: i });
      }
      if (ch === '\r' && originalText[i + 1] === '\n') {
        i += 1;
      }
      currentStart = i + 1;
      continue;
    }

    // Semicolons split independent requirements cleanly
    if (ch === ';') {
      sentenceRanges.push({ start: currentStart, end: i + 1 });
      currentStart = i + 1;
      continue;
    }

    if (ch === '.' || ch === '!' || ch === '?') {
      if (ch === '.') {
        if (isPartOfNumberOrUrlOrEmail(originalText, i)) continue;
        if (isAbbreviationBeforeDot(originalText, i)) continue;
        // Skip ellipsis dots until the last one
        if (originalText[i + 1] === '.') continue;
      }
      const next = originalText[i + 1];
      // Close trailing quote/paren attached to sentence punctuation
      let endIdx = i + 1;
      while (
        endIdx < originalText.length &&
        (originalText[endIdx] === '"' ||
          originalText[endIdx] === '”' ||
          originalText[endIdx] === ')' ||
          originalText[endIdx] === '’')
      ) {
        endIdx += 1;
      }
      const afterEnd = originalText[endIdx];
      if (!next || /\s/.test(next) || !afterEnd || /\s/.test(afterEnd)) {
        sentenceRanges.push({ start: currentStart, end: endIdx });
        i = endIdx - 1;
        currentStart = endIdx;
      }
    }
  }

  if (currentStart < originalText.length) {
    sentenceRanges.push({ start: currentStart, end: originalText.length });
  }

  const segments: AnalysisSegment[] = [];
  sentenceRanges.forEach((range, sentenceIndex) => {
    const raw = originalText.slice(range.start, range.end);
    // Split on clear clause separators like " — ", " – ", or ", but " / ", however "
    // only when not inside quotation marks.
    const splitPoints: number[] = [];
    let inDoubleQuote = false;

    for (let i = 0; i < raw.length; i += 1) {
      const c = raw[i];
      if (c === '"' || c === '“') inDoubleQuote = !inDoubleQuote || c === '“';
      if (c === '”') inDoubleQuote = false;
      if (inDoubleQuote) continue;

      const rest = raw.slice(i);
      const contrastMatch = rest.match(/^(,\s+(?:but|however|although|except|while|whereas)\s+|\s+[—–]\s+)/i);
      if (contrastMatch && i > 8 && raw.length - i > 8) {
        // Keep leading comma with first part, split before contrast word/dash
        if (contrastMatch[0].startsWith(',')) {
          splitPoints.push(range.start + i + 1);
        } else {
          splitPoints.push(range.start + i);
        }
        i += contrastMatch[0].length - 1;
      }
    }

    if (splitPoints.length === 0) {
      pushTrimmedSegment(originalText, range.start, range.end, sentenceIndex, segments);
    } else {
      let partStart = range.start;
      for (const sp of splitPoints) {
        pushTrimmedSegment(originalText, partStart, sp, sentenceIndex, segments);
        partStart = sp;
      }
      pushTrimmedSegment(originalText, partStart, range.end, sentenceIndex, segments);
    }
  });

  return segments;
}

/**
 * Finds the exact UTF-16 [start, end) range of a regex match inside a segment,
 * returning offsets directly into originalText.
 */
export function locateMatchSpan(
  originalText: string,
  segment: AnalysisSegment,
  matchIndex: number,
  matchLength: number,
): { quote: string; start: number; end: number } {
  const start = segment.start + matchIndex;
  const end = start + matchLength;
  return {
    quote: originalText.slice(start, end),
    start,
    end,
  };
}
