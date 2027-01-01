import { createClient } from '@supabase/supabase-js';
import { endpoint, publishable } from './config';
// Email links can open in another tab. Share only temporary PKCE verifiers.
const verifier = (key: string) => key.startsWith('br-auth-') && key.endsWith('-code-verifier');
const storage = {
  getItem(key: string) {
    if (!verifier(key)) return sessionStorage.getItem(key);
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const entry = JSON.parse(raw);
        if (entry.until > Date.now() && typeof entry.value === 'string') return entry.value;
        localStorage.removeItem(key);
      }
    } catch {
      /* Restricted storage falls back to the initiating tab. */
    }
    return sessionStorage.getItem(key);
  },
  setItem(key: string, value: string) {
    if (verifier(key)) {
      try {
        localStorage.setItem(key, JSON.stringify({ value, until: Date.now() + 3600000 }));
        sessionStorage.removeItem(key);
        return;
      } catch {
        /* Same-tab fallback */
      }
    }
    sessionStorage.setItem(key, value);
  },
  removeItem(key: string) {
    if (verifier(key)) {
      try {
        localStorage.removeItem(key);
      } catch {
        /* Storage disabled */
      }
    }
    sessionStorage.removeItem(key);
  },
};
export const db = createClient(endpoint, publishable, {
  auth: {
    flowType: 'pkce',
    storage,
    storageKey: 'br-auth',
    detectSessionInUrl: false,
  },
});
const url = new URL(location.href);
export const callback = url.origin + url.pathname;
const code = url.searchParams.get('code');
const token = url.searchParams.get('token_hash');
export const recovery =
  sessionStorage.getItem('br-recover') === 'yes' || url.searchParams.get('type') === 'recovery';
if (code || token || url.searchParams.has('error'))
  history.replaceState(null, '', url.pathname + '#/account');
export const ready = (async () => {
  if (url.searchParams.has('error')) return 'The sign-in link was declined or expired.';
  if (!code && !token) return '';
  const flowId = url.searchParams.get('sb_flow_id');
  const { data, error } = code
    ? await db.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined)
    : await db.auth.verifyOtp({ token_hash: token!, type: recovery ? 'recovery' : 'email' });
  if (
    !error &&
    (('redirectType' in data && data.redirectType === 'recovery') ||
      url.searchParams.get('type') === 'recovery')
  )
    sessionStorage.setItem('br-recover', 'yes');
  return error ? 'Link expired. Request another in this tab.' : '';
})();
