import {
  LayoutDashboard,
  FolderKanban,
  Settings2,
  ShieldCheck,
  Layers3,
  Folder,
  LayoutGrid,
  List,
  ChartColumn,
} from 'lucide-react';
import { useState, useEffect, useEffectEvent, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { useNavigate } from 'react-router-dom';
import { db } from './client';
import { useReviewSession } from '../hooks/useReviewSession';
import type { AnalysisResult } from '../types/brief';
import { detectSensitiveDataCategories } from '../utils/privacyCheck';

type Revision = { version: number; title: string; snapshot: AnalysisResult; updated_at: string };
type Project = Revision & { id: string; archived: boolean };
type Stats = {
  users: number;
  projects: number;
  members: { id: string; admin: boolean; locked: boolean; joined: string }[];
};
async function all(table: string) {
  const rows = [];
  for (;;) {
    const { data, error } = await db
      .from(table)
      .select()
      .order(table === 'br_projects' ? 'id' : 'project_id')
      .order('version')
      .range(rows.length, rows.length + 99);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 100) return rows;
  }
}
function Timeline({ dates, label }: { dates: string[]; label: string }) {
  const today = new Date();
  const weeks = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today);
    day.setDate(today.getDate() - 6 + i);
    return {
      label: day.toLocaleDateString(undefined, { weekday: 'short' }),
      value: dates.filter((d) => new Date(d).toDateString() === day.toDateString()).length,
    };
  });
  const max = Math.max(1, ...weeks.map((w) => w.value));
  return (
    <div className="timeline">
      <h3>
        <ChartColumn size={18} />
        {label}
      </h3>
      <div>
        {weeks.map((w) => (
          <span key={w.label}>
            <b>{w.value}</b>
            <i style={{ height: 3 + (58 * w.value) / max }} />
            {w.label}
          </span>
        ))}
      </div>
    </div>
  );
}
function Metrics({ items }: { items: Record<string, number> }) {
  return (
    <div className="metrics">
      {Object.entries(items).map(([k, v]) => (
        <div key={k}>
          {k}
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}
export default function Dashboard({ user, visible }: { user: User; visible: boolean }) {
  const { analysis, sessionId, resume, clearSession, notify } = useReviewSession(),
    go = useNavigate();
  const [section, select] = useState('Dashboard'),
    [grid, layout] = useState(true),
    [member, lookup] = useState('');
  const personal = section === 'Dashboard',
    library = section === 'Library';

  const [rows, list] = useState<Project[]>([]),
    [active, link] = useState<{ row: Project; session: number; saved: AnalysisResult } | null>(
      null,
    );
  const [auto, toggle] = useState(false),
    [title, name] = useState(''),
    [filter, search] = useState(''),
    [archive, show] = useState(false);
  const [versions, history] = useState<Revision[]>([]),
    [stats, manage] = useState<Stats>(),
    [note, say] = useState(''),
    [busy, lock] = useState(false);
  const guard = useRef(false);
  const current = active?.session === sessionId ? active : null;
  const sensitive = analysis && detectSensitiveDataCategories(analysis.originalText).length;
  const profile = user.user_metadata;
  async function run(work: () => Promise<void>) {
    if (guard.current) return;
    guard.current = true;
    lock(true);
    say('');
    try {
      await work();
    } catch {
      toggle(false);
      say(
        'Action failed. Refresh and check your connection and access. For a changed version, save a copy.',
      );
      notify('Cloud action failed. Check My projects.');
    } finally {
      guard.current = false;
      lock(false);
    }
  }
  async function refresh() {
    list((await all('br_projects')) as Project[]);
    history([]);
  }
  const reload = useEffectEvent(() => run(refresh));
  useEffect(() => {
    if (visible) {
      const t = setTimeout(reload, 0);
      return () => clearTimeout(t);
    }
  }, [visible]);
  async function write(
    row: Project | null,
    values: Partial<Revision> & { archived?: boolean },
    save = false,
  ) {
    const table = db.from('br_projects');
    const { data, error } = await (
      row ? table.update(values).eq('id', row.id).eq('version', row.version) : table.insert(values)
    )
      .select()
      .single();
    if (error) throw error;
    const result = data as Project;
    list((old) => [result, ...old.filter((x) => x.id !== result.id)]);
    if (save && analysis) {
      link({ row: result, session: sessionId, saved: analysis });
      name('');
      show(false);
      notify('Cloud version saved.');
    } else if (current && current.row.id === row?.id) {
      if (result.archived) link(null);
      else if (current.row.version === row.version) link({ ...current, row: result });
    }
    history([]);
    say('Saved version ' + result.version);
  }
  const sync = useEffectEvent(() => {
    if (current && analysis && auto && !sensitive)
      void run(() => write(current.row, { snapshot: analysis }, true));
  });
  useEffect(() => {
    if (!busy && current && auto && analysis && current.saved !== analysis && !sensitive) {
      const timer = setTimeout(sync, 1200);
      return () => clearTimeout(timer);
    }
  }, [current, auto, analysis, busy, sensitive]);
  function open(v: Revision, row?: Project) {
    const a = v.snapshot;
    if (
      typeof a.originalText !== 'string' ||
      ![a.findings, a.questions, a.segments, a.conflicts, a.warnings].every(Array.isArray)
    ) {
      say('Invalid project.');
      return;
    }
    if (analysis && analysis !== current?.saved && !confirm('Replace the unsaved draft?')) return;
    resume(a);
    link(row ? { row, session: sessionId + 1, saved: a } : null);
    toggle(false);
    name(row ? '' : v.title);
    go('/review');
  }
  async function admin(target?: string, locked?: boolean) {
    const { data, error } = await db.rpc('br_manage', target ? { target, locked } : {});
    if (error) {
      manage(undefined);
      say('Administrator access required.');
      return;
    }
    manage(data);
  }
  async function logout() {
    const { error } = await db.auth.signOut({ scope: 'local' });
    if (error) throw error;
    go('/');
  }
  const matches = rows
    .filter((r) => r.archived === archive && r.title.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) =>
      profile.sort === 'Title'
        ? a.title.localeCompare(b.title)
        : b.updated_at.localeCompare(a.updated_at),
    );
  if (!visible) return null;
  const live = rows.filter((r) => !r.archived);
  const locked = stats?.members.filter((m) => m.locked).length ?? 0;
  const panels = [
    ['Dashboard', LayoutDashboard],
    ['Library', FolderKanban],
    ['Settings', Settings2],
    ['Administration', ShieldCheck],
  ] as const;
  return (
    <div className="cloud console">
      <aside>
        <div className="wordmark">
          <Layers3 />
          BriefReady
        </div>
        <nav aria-label="Account sections">
          {panels.map(([label, Icon]) => (
            <button
              key={label}
              disabled={busy}
              aria-pressed={section === label}
              onClick={() => {
                select(label);
                say('');
                if (label === 'Administration') void run(() => admin());
              }}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </nav>
      </aside>
      <div className="panel">
        <section className="cloud-hero">
          <small>WORKSPACE  /  {section.toUpperCase()}</small>
          <h1>
            {personal ? (
              <>
                {['✦', '☀', '◆'].includes(profile.icon) ? profile.icon : '✦'}{' '}
                {(typeof profile.display_name === 'string' && profile.display_name) ||
                  'My projects'}
              </>
            ) : library ? (
              'Project library'
            ) : section === 'Administration' ? (
              'Admin dashboard'
            ) : (
              'Account settings'
            )}
          </h1>
          <p>{user.email}</p>
          <div className="cloud-row">
            <button
              onClick={() => {
                select('Dashboard');
                if (!analysis || confirm('Start over and clear the current local draft?')) {
                  clearSession();
                  toggle(false);
                  name('');
                  go('/workspace');
                }
              }}
            >
              New project
            </button>
            <button onClick={() => run(logout)}>Sign out</button>
          </div>
        </section>
        <p role="status">{busy ? 'Connecting…' : note}</p>
        <fieldset disabled={busy}>
          {personal && (
            <>
              <Metrics
                items={{
                  'Active projects': live.length,
                  Archived: rows.length - live.length,
                  Questions: live.reduce(
                    (n, r) =>
                      n + (Array.isArray(r.snapshot.questions) ? r.snapshot.questions.length : 0),
                    0,
                  ),
                }}
              />
              {rows.length > 0 && (
                <Timeline
                  dates={rows.map((r) => r.updated_at)}
                  label="Projects by last edit · 7 days"
                />
              )}
            </>
          )}
          {(personal || library) && (
            <>
              {analysis && (
                <section className="cloud-card">
                  <h2>{current ? current.row.title : 'Current draft'}</h2>
                  <p>
                    Saving uploads the analyzed request, review edits and questions to your account.
                    Only upload authorized material.
                  </p>
                  {sensitive ? (
                    <strong>
                      Possible sensitive information. Remove it in the workspace before saving.
                    </strong>
                  ) : (
                    <>
                      {current && (
                        <div className="cloud-row">
                          <button
                            className="hot"
                            onClick={() =>
                              run(() => write(current.row, { snapshot: analysis }, true))
                            }
                          >
                            Save changes
                          </button>
                          <label>
                            <input
                              type="checkbox"
                              checked={auto}
                              onChange={(e) => toggle(e.target.checked)}
                            />{' '}
                            Autosave this brief while open
                          </label>
                        </div>
                      )}
                      <div className="cloud-row">
                        <input
                          aria-label="Project title"
                          placeholder="Project title"
                          maxLength={100}
                          value={title}
                          onChange={(e) => name(e.target.value)}
                        />
                        <button
                          disabled={!title.trim()}
                          className="hot"
                          onClick={() => {
                            toggle(false);
                            void run(() =>
                              write(null, { title: title.trim(), snapshot: analysis }, true),
                            );
                          }}
                        >
                          {current ? 'Save a copy' : 'Save to cloud'}
                        </button>
                      </div>
                    </>
                  )}
                  <button onClick={() => go('/review')}>Continue review →</button>
                </section>
              )}
              <section className="cloud-card">
                <div className="section-head">
                  <h2>{personal ? 'Project library' : 'All projects'}</h2>
                  <div>
                    <button aria-label="Grid view" aria-pressed={grid} onClick={() => layout(true)}>
                      <LayoutGrid size={16} />
                    </button>
                    <button
                      aria-label="List view"
                      aria-pressed={!grid}
                      onClick={() => layout(false)}
                    >
                      <List size={16} />
                    </button>
                  </div>
                </div>
                <div className="cloud-row">
                  <input
                    type="search"
                    placeholder="Search projects"
                    aria-label="Search projects"
                    value={filter}
                    onChange={(e) => search(e.target.value)}
                  />
                  <button
                    onClick={() => {
                      show(!archive);
                      history([]);
                    }}
                  >
                    {archive ? 'Show active' : 'Show archived'}
                  </button>
                  <button onClick={() => run(refresh)}>Refresh</button>
                </div>
                {!matches.length && (
                  <p>No matching projects. Analyze a request and come back here to save it.</p>
                )}
                <div className={grid ? 'project-grid' : 'project-list'}>
                  {matches.map((r) => (
                    <article key={r.id}>
                      <Folder size={26} />
                      <h3>{r.title}</h3>
                      <p>
                        {Array.isArray(r.snapshot.findings) ? r.snapshot.findings.length : 0}{' '}
                        findings ·{' '}
                        {Array.isArray(r.snapshot.questions) ? r.snapshot.questions.length : 0}{' '}
                        questions
                      </p>
                      <small>
                        Version {r.version} · {new Date(r.updated_at).toLocaleString()}
                      </small>
                      <div className="cloud-row">
                        {!archive && (
                          <button className="hot" onClick={() => open(r, r)}>
                            Open
                          </button>
                        )}
                        <button
                          onClick={() => {
                            const t = prompt('Rename project', r.title)?.trim();
                            if (t) void run(() => write(r, { title: t }));
                          }}
                        >
                          Rename
                        </button>
                        <button
                          onClick={() =>
                            run(() =>
                              write(null, {
                                title: r.title.slice(0, 93) + ' (copy)',
                                snapshot: r.snapshot,
                              }),
                            )
                          }
                        >
                          Duplicate
                        </button>
                        <button onClick={() => run(() => write(r, { archived: !archive }))}>
                          {archive ? 'Unarchive' : 'Archive'}
                        </button>
                        <button
                          onClick={() =>
                            run(async () => {
                              const { data, error } = await db
                                .from('br_history')
                                .select()
                                .eq('project_id', r.id)
                                .order('version', { ascending: false });
                              if (error) throw error;
                              history(data);
                              say(
                                data.length
                                  ? 'Restore a previous version as a separate draft.'
                                  : 'No earlier versions.',
                              );
                            })
                          }
                        >
                          History
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Permanently delete this project and its history?'))
                              void run(async () => {
                                const { error } = await db
                                  .from('br_projects')
                                  .delete()
                                  .eq('id', r.id)
                                  .eq('version', r.version)
                                  .select()
                                  .single();
                                if (error) throw error;
                                if (current?.row.id === r.id) link(null);
                                await refresh();
                              });
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
                {versions.map((v) => (
                  <button key={v.version} onClick={() => open(v)}>
                    Restore {v.title} v{v.version} as draft
                  </button>
                ))}
              </section>
            </>
          )}
          {section === 'Settings' && (
            <>
              <details className="cloud-card">
                <summary>Profile and preferences</summary>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const data = Object.fromEntries(new FormData(e.currentTarget));
                    void run(async () => {
                      const { error } = await db.auth.updateUser({ data });
                      if (error) throw error;
                      say('Profile saved.');
                    });
                  }}
                >
                  <label>
                    Display name
                    <input name="display_name" maxLength={48} defaultValue={profile.display_name} />
                  </label>
                  <label>
                    Avatar
                    <select name="icon" defaultValue={profile.icon}>
                      {['✦', '◆', '☀'].map((i) => (
                        <option key={i}>{i}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Sort projects
                    <select name="sort" defaultValue={profile.sort}>
                      <option>Recent</option>
                      <option>Title</option>
                    </select>
                  </label>
                  <button>Save profile</button>
                </form>
              </details>
              <details className="cloud-card">
                <summary>Privacy and account</summary>
                <p>Account ID {user.id}</p>
                <button
                  onClick={() =>
                    run(async () => {
                      const url = URL.createObjectURL(
                        new Blob(
                          [
                            JSON.stringify({
                              id: user.id,
                              email: user.email,
                              profile,
                              projects: await all('br_projects'),
                              history: await all('br_history'),
                            }),
                          ],
                          { type: 'application/json' },
                        ),
                      );
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'BriefReady.json';
                      a.click();
                      setTimeout(() => URL.revokeObjectURL(url), 5000);
                    })
                  }
                >
                  Download my data
                </button>
                <button
                  onClick={() => {
                    if (
                      prompt(
                        'Sign in within the last ten minutes. Type DELETE to permanently erase your account and projects.',
                      ) === 'DELETE'
                    )
                      void run(async () => {
                        const { error } = await db.rpc('br_erase', { confirmation: user.id });
                        if (error) throw error;
                        sessionStorage.removeItem('br-auth');
                        location.reload();
                      });
                  }}
                >
                  Delete account
                </button>
              </details>
            </>
          )}
          {section === 'Administration' && stats && (
            <>
              <Metrics
                items={{ Accounts: stats.users, Projects: stats.projects, Suspended: locked }}
              />
              <div className="admin-charts">
                <Timeline
                  dates={stats.members.map((m) => m.joined)}
                  label="New accounts · 7 days"
                />
                <div className="access-ring">
                  <div
                    style={{
                      background:
                        'conic-gradient(var(--account-accent, #ff8238) ' +
                        (100 * (stats.users - locked)) / Math.max(1, stats.users) +
                        '%,#454655 0)',
                    }}
                  >
                    <strong>{stats.users - locked}</strong>
                  </div>
                  Storage enabled
                </div>
              </div>
              <section className="cloud-card">
                <h2>Account management</h2>
                <div className="cloud-row">
                  <input
                    type="search"
                    placeholder="Find account ID"
                    aria-label="Find account ID"
                    value={member}
                    onChange={(e) => lookup(e.target.value)}
                  />
                  <button onClick={() => run(() => admin())}>Refresh</button>
                </div>
                {stats.members
                  .filter((m) => m.id.includes(member.trim()))
                  .map((m) => (
                    <div className="member" key={m.id}>
                      <span>
                        {m.id}
                        <br />
                        <small>Joined {new Date(m.joined).toLocaleDateString()}</small>
                      </span>
                      {m.admin ? (
                        'Administrator'
                      ) : (
                        <button
                          onClick={() => {
                            if (
                              confirm(
                                (m.locked ? 'Reactivate' : 'Suspend') +
                                  ' storage for ' +
                                  m.id +
                                  '?',
                              )
                            )
                              void run(() => admin(m.id, !m.locked));
                          }}
                        >
                          {m.locked ? 'Reactivate' : 'Suspend storage'}
                        </button>
                      )}
                    </div>
                  ))}
              </section>
            </>
          )}
        </fieldset>
      </div>
    </div>
  );
}
