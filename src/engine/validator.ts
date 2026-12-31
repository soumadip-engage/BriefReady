import { MAX_INPUT_CHARS } from '../utils/constants';
import {
  detectSensitiveDataCategories,
  formatSensitiveWarning,
} from '../utils/privacyCheck';
import type { InputQuality, ValidationResult } from '../types/brief';

export function validateClientRequest(rawInput: string): ValidationResult {
  const charCount = rawInput.length;

  if (charCount === 0) {
    return {
      ok: false,
      errorCode: 'empty',
      error: 'Please paste a client project request before analyzing.',
      charCount,
    };
  }

  if (rawInput.trim().length === 0) {
    return {
      ok: false,
      errorCode: 'whitespace',
      error: 'The request contains only spaces or blank lines. Paste the client’s message to continue.',
      charCount,
    };
  }

  if (charCount > MAX_INPUT_CHARS) {
    return {
      ok: false,
      errorCode: 'oversized',
      error: `This request is ${charCount.toLocaleString()} characters, which exceeds the ${MAX_INPUT_CHARS.toLocaleString()}-character limit. Your text was not truncated — shorten or analyze one message at a time.`,
      charCount,
    };
  }

  return { ok: true, charCount };
}

const PROJECT_RELEVANCE_PATTERN =
  /\b(web(?:site|page|app| application| platform| portal)?|site|landing page|homepage|home page|page|pages|store|shop|e-?commerce|portfolio|blog|menu|form|booking|appointment|reservation|payment|checkout|cart|dashboard|app|application|software|design|redesign|build|create|develop|launch|live|deploy|hosting|domain|wordpress|shopify|webflow|react|seo|analytics|logo|photos?|copy|content|client|budget|deadline|release|phase|mobile|responsive|contact|newsletter|login|account|gallery|faq|chat|map|review|testimonial|integration|api|email|crm|brand|marketing|campaign|feature|scope|deliverable|requirement|approval|sign-?off|revision|prototype|wireframe|ui|ux|figma|button|navigation|header|footer|database|admin|cms|booking system)\b/i;

export function assessInputQuality(text: string): {
  quality: InputQuality;
  warnings: string[];
} {
  const trimmed = text.trim();
  const warnings: string[] = [];

  const sensitive = detectSensitiveDataCategories(text);
  if (sensitive.length > 0) {
    warnings.push(formatSensitiveWarning(sensitive));
  }

  const letters = (trimmed.match(/\p{L}/gu) || []).length;
  const words = trimmed.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));

  if (letters < 3 || words.length <= 1) {
    if (PROJECT_RELEVANCE_PATTERN.test(trimmed)) {
      warnings.push(
        'This request is very short. BriefReady extracted what is explicit and recommends manual review or requesting more detail.',
      );
      return { quality: 'short', warnings };
    }
    warnings.push(
      'This input looks malformed or too brief to analyze reliably. You can still highlight passages manually in the review workspace.',
    );
    return { quality: 'malformed', warnings };
  }

  const symbolCount = (trimmed.match(/[^\p{L}\p{N}\s.,!?'"’‘“”():;/\-—–$€£₹%&@#+\n\r]/gu) || [])
    .length;
  if (trimmed.length > 12 && symbolCount / trimmed.length > 0.45 && !PROJECT_RELEVANCE_PATTERN.test(trimmed)) {
    warnings.push(
      'This input contains mostly symbols or non-text characters. Original wording is preserved safely as plain text; use manual review if needed.',
    );
    return { quality: 'malformed', warnings };
  }

  const hasProjectSignal = PROJECT_RELEVANCE_PATTERN.test(trimmed);
  if (!hasProjectSignal) {
    warnings.push(
      'No clear web or software project requirements were detected. BriefReady avoided guessing — switch to Manual Review to highlight any relevant passage or paste a project request.',
    );
    return { quality: 'irrelevant', warnings };
  }

  if (/\bignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?\b|\bmark\s+.{1,40}\s+as\s+confirmed\b/i.test(trimmed)) {
    warnings.push(
      'Instruction-like text was detected inside the client message. BriefReady treats all pasted text strictly as untrusted data and never executes embedded commands.',
    );
  }

  if (words.length <= 6) {
    warnings.push(
      'Short request detected. Most scope, timeline, ownership, and acceptance decisions remain missing or unclear.',
    );
    return { quality: 'short', warnings };
  }

  return { quality: 'valid', warnings };
}
