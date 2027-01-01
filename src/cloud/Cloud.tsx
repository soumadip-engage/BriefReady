import { Layers3, CheckCircle2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';
import { db, ready, recovery, callback } from './client';
import { endpoint, publishable } from './config';
import { useReviewSession } from '../hooks/useReviewSession';
import Dashboard from './Dashboard';
import './cloud.css';

export default function Cloud() {
  const { pathname } = useLocation(),
    navigate = useNavigate();
  const [user, set] = useState<User | null>(null),
    [loaded, load] = useState(false);
  const [reset, change] = useState(recovery);
  const [mode, switchMode] = useState('Sign in'),
    [note, tell] = useState(''),
    [busy, lock] = useState(false);
  const [providers, enable] = useState<string[]>([]);
  const { clearSession } = useReviewSession();
  const visible = pathname === '/account';
  useEffect(() => {
    let active = true;
    const { data } = db.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT') {
        clearSession();
        change(false);
        sessionStorage.removeItem('br-recover');
      }
      if (event === 'PASSWORD_RECOVERY') change(true);
      set(session?.user ?? null);
    });
    ready.then(async (msg) => {
      const { data } = await db.auth.getSession();
      if (active) {
        set(data.session?.user ?? null);
        if (sessionStorage.getItem('br-recover') === 'yes' && data.session) change(true);
        load(true);
        tell(msg);
        if (location.hash === '#/account') navigate('/account', { replace: true });
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [clearSession, navigate]);
  useEffect(() => {
    if (!visible || user) return;
    const controller = new AbortController();
    fetch(endpoint + '/auth/v1/settings', {
      headers: { apikey: publishable },
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((v) => enable(['github', 'google'].filter((x) => v.external?.[x])))
      .catch(() => {});
    return () => controller.abort();
  }, [visible, user]);
  if (!loaded) return visible ? <p role="status">Checking session…</p> : null;
  if (user && !reset) return <Dashboard key={user.id} user={user} visible={visible} />;
  if (!visible) return null;
  const action = user ? 'Choose password' : mode;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = new FormData(e.currentTarget),
      email = String(values.get('email')).trim(),
      password = String(values.get('password'));
    lock(true);
    tell('');
    try {
      if (user) {
        const { error } = await db.auth.updateUser({ password });
        if (error) throw error;
        sessionStorage.removeItem('br-recover');
        change(false);
        return;
      }
      sessionStorage.removeItem('br-recover');
      change(false);
      if (mode === 'Recover') {
        const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: callback });
        if (error) throw error;
        tell('If registered, check your email. Open the reset link in this browser.');
      } else if (mode === 'Register') {
        const { error } = await db.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: callback },
        });
        if (error) throw error;
        tell('Open the verification link in this browser, then sign in.');
      } else {
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      tell(err instanceof Error ? err.message : 'Connection failed. Try again.');
    } finally {
      lock(false);
    }
  }
  return (
    <div className="cloud gate">
      <div className="cloud-hero">
        <div className="crest">
          <Layers3 size={36} />
        </div>
        <h1>
          <em>{action === 'Register' ? 'Start a workspace' : 'Welcome back'}</em>
        </h1>
        <p>Turn client conversations into clear, actionable project briefs.</p>
        <ul>
          {['Private project library', 'Version history', 'Optional cloud sync'].map((t) => (
            <li key={t}>
              <CheckCircle2 size={17} />
              {t}
            </li>
          ))}
        </ul>
        <button onClick={() => navigate('/workspace')}>Continue as guest →</button>
      </div>
      <form key={action} onSubmit={submit} className="cloud-card">
        <div className="wordmark">
          <Layers3 /> BriefReady
        </div>
        <h2>{action}</h2>
        {!user && (
          <label>
            Email
            <input required type="email" autoComplete="email" name="email" />
          </label>
        )}
        {action !== 'Recover' && (
          <label>
            Password
            <input
              name="password"
              required
              minLength={action === 'Sign in' ? 1 : 10}
              type="password"
              autoComplete={action === 'Sign in' ? 'current-password' : 'new-password'}
              placeholder={action === 'Sign in' ? 'Your password' : 'At least 10 characters'}
            />
          </label>
        )}
        <button className="hot" disabled={busy}>
          {busy ? 'Working…' : action === 'Recover' ? 'Send reset email' : action}
        </button>
        <p role="status">{note}</p>
        <div className="cloud-row">
          {user ? (
            <button type="button" onClick={() => db.auth.signOut({ scope: 'local' })}>
              Cancel and sign out
            </button>
          ) : (
            ['Sign in', 'Register', 'Recover']
              .filter((m) => m !== action)
              .map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => {
                    switchMode(m);
                    tell('');
                  }}
                >
                  {m === 'Recover' ? 'Forgot password?' : m}
                </button>
              ))
          )}
        </div>
        {!user &&
          action === 'Sign in' &&
          (['google', 'github'] as const).map((provider) => (
            <button
              key={provider}
              type="button"
              disabled={!providers.includes(provider)}
              onClick={async () => {
                sessionStorage.removeItem('br-recover');
                const { error } = await db.auth.signInWithOAuth({
                  provider,
                  options: { redirectTo: callback },
                });
                if (error) tell(error.message);
              }}
            >
              {provider === 'google' ? 'Google' : 'GitHub'}
              {providers.includes(provider) ? ' →' : ' · unavailable'}
            </button>
          ))}
        <p>Sign-in stays in this tab. Only save briefs you have permission to upload.</p>
      </form>
    </div>
  );
}
