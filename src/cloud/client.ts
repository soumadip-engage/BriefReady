import { createClient } from '@supabase/supabase-js';
import { endpoint, publishable } from './config';
export const db = createClient(endpoint, publishable, {
  auth: {
    flowType: 'pkce',
    storage: window.sessionStorage,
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
  const { error } = code
    ? await db.auth.exchangeCodeForSession(code)
    : await db.auth.verifyOtp({ token_hash: token!, type: recovery ? 'recovery' : 'email' });
  return error ? 'Link expired. Request another in this tab.' : '';
})();
