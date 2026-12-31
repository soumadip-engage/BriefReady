export interface ClipboardWriteResult {
  ok: boolean;
  reason?: string;
}

export async function writeTextToClipboard(text: string): Promise<ClipboardWriteResult> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    return {
      ok: false,
      reason: 'Clipboard access is unavailable in this browser context. Please copy manually below.',
    };
  }
  try {
    await navigator.clipboard.writeText(text);
    return { ok: true };
  } catch {
    return {
      ok: false,
      reason:
        'Clipboard permission was denied or blocked. Select the text in the preview box and press Ctrl+C (or Cmd+C).',
    };
  }
}

export interface ClipboardReadResult {
  ok: boolean;
  text?: string;
  reason?: string;
}

export async function readTextFromClipboard(): Promise<ClipboardReadResult> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.readText) {
    return {
      ok: false,
      reason:
        'Direct clipboard reading is unavailable here. Click inside the text box and press Ctrl+V (or Cmd+V).',
    };
  }
  try {
    const text = await navigator.clipboard.readText();
    return { ok: true, text };
  } catch {
    return {
      ok: false,
      reason:
        'Clipboard permission was denied. Click inside the text box and paste manually with Ctrl+V (or Cmd+V).',
    };
  }
}
