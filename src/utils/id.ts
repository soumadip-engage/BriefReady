let counter = 0;

export function nextDeterministicId(prefix: string, seed?: number): string {
  counter += 1;
  const suffix = seed !== undefined ? `${seed}-${counter}` : `${counter}`;
  return `${prefix}-${suffix}`;
}

export function resetIdCounter(): void {
  counter = 0;
}

export function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function containsPotentialHtmlOrScript(text: string): boolean {
  return /<\s*(script|iframe|object|embed|svg|img|style|link|meta|form)\b|javascript:|onerror\s*=|onload\s*=/i.test(
    text,
  );
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

// A speculative analysis must not reset IDs used by live edits.
export function withPreviewIds<T>(preview:()=>T):T {
 const previous=counter
 try{return preview()}finally{counter=previous}
}
