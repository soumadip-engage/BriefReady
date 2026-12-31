export type SensitiveDataCategory = 'password' | 'api_key' | 'card_number' | 'email' | 'phone';

const SENSITIVE_LABELS: Record<SensitiveDataCategory, string> = {
  password: 'possible password',
  api_key: 'possible API key or token',
  card_number: 'possible payment card number',
  email: 'email address',
  phone: 'phone number',
};

const PASSWORD_PATTERN =
  /\b(?:password|passwd|pwd|passcode|admin\s+pass(?:word)?)\s*(?:is|=|:)\s*\S{4,}/i;

const API_KEY_PATTERN =
  /\b(?:sk-(?:proj-)?[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{16,})\b|\b(?:api[_ -]?key|secret[_ -]?key|access[_ -]?token|bearer\s+token)\s*(?:is|=|:|\s+)\s*[A-Za-z0-9._-]{12,}/i;

const EMAIL_PATTERN = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;

const CARD_CANDIDATE_PATTERN = /(?<!\d)(?:\d[ -]?){13,19}(?!\d)/g;

const PHONE_CANDIDATE_PATTERN =
  /(?:^|[^\w])(\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,5}[\s.-]?)\d{3,5}[\s.-]?\d{3,5}(?=$|[^\w])/g;

function passesLuhn(digits: string): boolean {
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = digits.charCodeAt(i) - 48;
    if (digit < 0 || digit > 9) return false;
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function hasCardNumber(text: string): Set<string> {
  const matchedDigitStrings = new Set<string>();
  CARD_CANDIDATE_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = CARD_CANDIDATE_PATTERN.exec(text)) !== null) {
    const digits = match[0].replace(/\D/g, '');
    if (digits.length >= 13 && digits.length <= 19 && passesLuhn(digits)) {
      matchedDigitStrings.add(digits);
    }
  }
  return matchedDigitStrings;
}

function hasPhoneNumber(text: string, cardDigitStrings: Set<string>): boolean {
  PHONE_CANDIDATE_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PHONE_CANDIDATE_PATTERN.exec(text)) !== null) {
    const raw = match[0].replace(/^[^\w+]/, '');
    // Ignore ISO dates or hyphenated numeric dates like 2027-01-15
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) continue;
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) continue;
    if (cardDigitStrings.has(digits)) continue;
    // Skip sequences composed solely of a repeated single digit like 0000000000
    if (/^(\d)\1+$/.test(digits)) continue;
    return true;
  }
  return false;
}

/**
 * Locally detects categories of potentially sensitive data inside client text.
 * Never logs, stores, transmits, or returns the matched secret values themselves.
 */
export function detectSensitiveDataCategories(text: string): SensitiveDataCategory[] {
  if (!text) return [];
  const found: SensitiveDataCategory[] = [];

  if (PASSWORD_PATTERN.test(text)) found.push('password');
  if (API_KEY_PATTERN.test(text)) found.push('api_key');

  const cardDigits = hasCardNumber(text);
  if (cardDigits.size > 0) found.push('card_number');

  if (EMAIL_PATTERN.test(text)) found.push('email');
  if (hasPhoneNumber(text, cardDigits)) found.push('phone');

  return found;
}

export function formatSensitiveWarning(categories: SensitiveDataCategory[]): string {
  const labels = categories.map((c) => SENSITIVE_LABELS[c]);
  return `Possible sensitive information detected locally: ${labels.join(', ')}. BriefReady never logs, stores, or transmits your text — please consider redacting or editing sensitive details before sharing or analyzing.`;
}
