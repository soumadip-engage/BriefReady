import { Canvas, DocumentReader } from './Canvas';
import { useState, useRef, useEffect, type FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useReviewSession } from '../hooks/useReviewSession';
import { buildExportPayload } from '../engine/exporter';
import { detectSensitiveDataCategories } from '../utils/privacyCheck';
import { DEFAULT_EXAMPLE_REQUEST } from '../utils/constants';
import { compare, discover, plan, mentor, phases, evidence } from './plan';
import {
  localFileAnswer,
  tour,
  tabs,
  guide,
  availability,
  promptDevice,
  type Answer,
  type Tab,
} from './assistant';
import Research, { type Search } from './Research';

function saveMarkdown(value: string) {
  // Keep free-form input inert even when a Markdown viewer allows HTML or images.
  const plain = value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('[', '\\[');
  const file = URL.createObjectURL(new Blob([plain], { type: 'text/markdown;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = file;
  anchor.download = 'BriefReady-blueprint.md';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(file), 1000);
}

export default function Studio({
  open,
  close,
  start,
}: {
  open: boolean;
  close: () => void;
  start: Tab;
}) {
  const { analysis: a, runAnalysis, addQuestion, draftInput } = useReviewSession();
  const navigate = useNavigate();
  const page = useLocation().pathname.slice(1) || 'home';
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLElement>(null);
  const cancel = useRef<AbortController | null>(null);
  const [tab, select] = useState<Tab>(start);
  const [wide, expand] = useState(false);
  const [idea, write] = useState('');
  const [audience, setAudience] = useState('');
  const [outcome, setOutcome] = useState('');

  const context = idea.trim() || a?.originalText || '';
  const profile = discover(context);
  const report = plan(a);
  const [proposal, propose] = useState('');
  const [choices, choose] = useState<string[]>([]);
  const [custom, customize] = useState('');
  const [query, setQuery] = useState('');
  const [chat, append] = useState<(Answer & { question: string })[]>([]);
  const [busy, working] = useState(false);
  const [status, update] = useState('checking');
  const [file, setFile] = useState<File | null>(null);
  const [ai, enable] = useState(false);
  const [result, setResult] = useState<Search | null>(null);
  const [reply, setReply] = useState('');
  const [accepted, accept] = useState<string[]>([]);
  const [reviewed, review] = useState(false);
  const [step, setStep] = useState(-1);
  const [asked, setAsked] = useState<string[]>([]);
  const [expanded, setExpanded] = useState('');
  const selectedLines = reply.split(/\r?\n/).filter((line) => accepted.includes(line));
  const preview = a && selectedLines.length ? compare(a, selectedLines) : null;
  const topics = [...new Set([...profile.ideas, ...choices])];
  const groups: [string, string[]][] = [
    ['Confirmed tasks', report.tasks],
    ['Open decisions', report.issues.map((f) => f.title)],
    [
      'Excluded',
      a?.findings.filter((f) => !f.dismissed && f.inclusion === 'excluded').map((f) => f.title) ||
        [],
    ],
    ['Proposed only', choices],
  ];
  const blueprint = [
    '# BriefReady · Project blueprint',
    idea.trim() || (a ? a.projectType : 'Define your project in Discovery.'),
    '## Audience and problem',
    'Audience · ' + (audience.trim() || 'To confirm'),
    'Desired outcome · ' + (outcome.trim() || 'To confirm'),
    ...(a
      ? [
          buildExportPayload(a, 'brief').content,
          buildExportPayload(a, 'checklist').content,
          buildExportPayload(a, 'questions').content,
        ]
      : []),
    '## Planning completeness · ' + report.score + '%',
    ...report.risks,
    '## Proposed only · not client approved',
    ...choices,
    '## Suggested roadmap · validate first',
    ...profile.ideas.map((item, i) => phases[i] + ' — ' + item),
    '## Suggested stack',
    guide('technology', context, a, page).text,
    '## Validation and pitch',
    ...mentor(context, a),
    ...(result
      ? [
          '## Public research · ' + result.provider + ' · ' + result.date + ' · ' + result.query,
          ...result.sources.map(
            (s, i) => '[' + (i + 1) + '] ' + s.title + ' — ' + s.url + '\n' + s.description,
          ),
          ...(result.provider === 'Wikipedia'
            ? [
                'Shortened excerpts by Wikipedia contributors · CC BY-SA 4.0 · https://creativecommons.org/licenses/by-sa/4.0/',
              ]
            : []),
          'Keyword mentions only. Verify each source. Unknown does not mean absent.',
          ...topics.map(
            (t) =>
              t +
              ' — ' +
              result.sources
                .map((s, i) => '[' + (i + 1) + '] ' + evidence(s.description, t))
                .join(', '),
          ),
        ]
      : []),
  ].join('\n\n');
  useEffect(() => {
    function jump(event: Event) {
      const next = (event as CustomEvent<Tab>).detail;
      select(next);
      propose('');
      body.current?.scrollTo(0, 0);
    }
    window.addEventListener('briefready-tab', jump);
    return () => window.removeEventListener('briefready-tab', jump);
  }, []);
  useEffect(() => {
    const onDiscover = () => {
      select('Discovery');
      propose('');
    };
    window.addEventListener('briefready-discover', onDiscover);
    return () => window.removeEventListener('briefready-discover', onDiscover);
  }, []);
  function go(next: Tab) {
    select(next);
    propose('');
    body.current?.scrollTo(0, 0);
  }
  function route(name: string) {
    navigate('/' + name.toLowerCase());
    close();
  }
  function stop() {
    cancel.current?.abort();
    working(false);
  }
  useEffect(() => {
    void availability().then(update);
    return () => cancel.current?.abort();
  }, []);
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);
  useEffect(() => {
    if (tab === 'Chat' && body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [chat, busy, tab]);
  function showProposal(item: string) {
    propose(item);
    body.current?.scrollTo(0, 0);
  }
  function tourStep(i: number) {
    setStep(i);
    route(tour[i][0]);
  }
  async function send(event: FormEvent) {
    event.preventDefault();
    const question = query.trim();
    if (!question || busy) return;
    setQuery('');
    const fallback = guide(question, context, a, page);
    const add = (answer: Answer) => append((old) => [...old.slice(-19), { ...answer, question }]);
    if (!ai && !file) return add(fallback);
    const controller = new AbortController();
    cancel.current = controller;
    working(true);
    try {
      const prompt = JSON.stringify({
        page,
        idea: context,
        audience,
        outcome,
        open: report.issues.map((f) => f.title),
        tasks: report.tasks,
        proposals: choices,
        history: chat.slice(-3).map((x) => [x.question, x.text.slice(0, 600)]),
        question,
      });
      const text = file
        ? await localFileAnswer(
            file,
            question,
            [
              page,
              audience,
              outcome,
              context.slice(0, 480),
              ...report.tasks.slice(0, 3),
              ...choices.slice(0, 3),
              ...chat.slice(-2).map((x) => x.question + ' ' + x.text.slice(0, 160)),
            ].join(' · '),
            controller.signal,
          )
        : await promptDevice(prompt, controller.signal);
      if (!controller.signal.aborted)
        add({ ...fallback, text: 'Device AI · verify this advice\n' + text });
    } catch {
      if (!controller.signal.aborted) {
        enable(false);
        setFile(null);
        add({ ...fallback, text: 'Device AI unavailable. Local guide\n' + fallback.text });
      }
    } finally {
      if (!controller.signal.aborted) working(false);
    }
  }
  return (
    <>
      {step >= 0 && !open && (
        <div className="bb-tour" role="region" aria-label="BriefReady tour">
          <strong>
            {step + 1}/6 · {tour[step][0]}
          </strong>
          <p>{tour[step][1]}</p>
          {step > 0 && <button onClick={() => tourStep(step - 1)}>Back</button>}
          {step < 5 && <button onClick={() => tourStep(step + 1)}>Next step</button>}
          <button onClick={() => setStep(-1)}>End tour</button>
        </div>
      )}
      {open && tab === 'Blueprint' && <pre className="bb-print">{blueprint}</pre>}
      <dialog
        data-view={tab}
        data-busy={busy}
        className={'bb ' + (wide ? 'wide' : '')}
        ref={dialog}
        aria-label="BriefBuddy studio"
        onCancel={(e) => {
          e.preventDefault();
          stop();
          close();
        }}
      >
        <header>
          <strong>✦ BriefBuddy</strong>
          <button className="bb-expand" onClick={() => expand(!wide)}>
            {wide ? 'Compact' : 'Expand'}
          </button>
          <button
            onClick={() => {
              stop();
              close();
            }}
          >
            Close
          </button>
        </header>
        <nav aria-label="Project studio">
          {tabs.map((t) => (
            <button key={t} aria-pressed={t === tab} onClick={() => go(t)}>
              {t}
            </button>
          ))}
        </nav>
        <section ref={body} data-lenis-prevent="">
          {proposal && (
            <aside role="status">
              <strong>Propose “{proposal}”?</strong>
              <p>Keep this out of confirmed work until you have client evidence.</p>
              <div className="bb-row">
                <button
                  onClick={() => {
                    choose([...new Set([...choices, proposal])]);
                    go('Plan');
                  }}
                >
                  Add to proposals
                </button>
                <button onClick={() => propose('')}>Cancel</button>
              </div>
            </aside>
          )}
          {tab === 'Chat' && (
            <>
              <h2>What would you like to figure out?</h2>
              <p>
                {a
                  ? a.projectType + ' · ' + report.issues.length + ' open items'
                  : 'Start with a rough idea or explore the website.'}{' '}
                Local guide uses built-in rules.
              </p>
              <div className="bb-row">
                {(['Tour', 'Discovery', 'Research', 'Plan'] as const).map((t, i) => (
                  <button key={t} onClick={() => go(t)}>
                    {['Show me around', 'Improve my idea', 'Find alternatives', 'Check risks'][i]}
                  </button>
                ))}
              </div>
              <aside>
                {status === 'available' || status === 'downloadable' || status === 'downloading' ? (
                  <label>
                    <input
                      type="checkbox"
                      checked={ai}
                      disabled={busy || !!file}
                      onChange={(e) => enable(e.target.checked)}
                    />{' '}
                    Device AI · uses this project and recent chat locally.{' '}
                    {status !== 'available' && 'Sending may start a large browser model download.'}
                  </label>
                ) : (
                  'Device AI ' + status + ' in this browser. Local guide is active.'
                )}
              </aside>
              <details>
                <summary>Use a free local AI model</summary>
                <p>
                  Choose a trusted GGUF chat model from your device. For example, download{' '}
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href="https://huggingface.co/bartowski/SmolLM2-360M-Instruct-GGUF/blob/main/SmolLM2-360M-Instruct-Q4_K_M.gguf"
                  >
                    SmolLM2 360M Q4_K_M
                  </a>{' '}
                  (271 MB). A desktop with sufficient free memory is recommended. The file stays on
                  this device. Each answer reloads it and uses a short project summary. Verify all
                  suggestions.
                </p>
                <input
                  type="file"
                  accept=".gguf"
                  aria-label="Local GGUF model"
                  disabled={busy}
                  onChange={(e) => {
                    setFile(e.target.files?.[0] || null);
                    enable(false);
                    e.target.value = '';
                  }}
                />
              </details>
              {file && (
                <aside>
                  Local AI · {file.name}{' '}
                  <button disabled={busy} onClick={() => setFile(null)}>
                    Unload model
                  </button>
                </aside>
              )}
              <div aria-live="polite">
                {chat.map((m, i) => (
                  <article key={i} className="bb-answer">
                    <h3>{m.question}</h3>
                    <p>
                      {m.text
                        .split(/(\*\*[^*]+\*\*|~[^~]+~)/g)
                        .map((part, n) =>
                          part.startsWith('**') ? (
                            <strong key={n}>{part.slice(2, -2)}</strong>
                          ) : (
                            part
                          ),
                        )}
                    </p>
                    {m.text.startsWith('Device AI ·') && (
                      <button
                        onClick={() => {
                          customize(m.text.split('\n').slice(1).join(' ').slice(0, 300));
                          go('Plan');
                        }}
                      >
                        Edit as a proposal
                      </button>
                    )}
                    {m.tab && <button onClick={() => go(m.tab!)}>Open {m.tab}</button>}
                    {m.route && <button onClick={() => route(m.route!)}>Open {m.route}</button>}
                    {m.proposal && (
                      <button onClick={() => showProposal(m.proposal!)}>Review proposal</button>
                    )}
                    <button
                      onClick={() => {
                        write(m.question);
                        go('Discovery');
                      }}
                    >
                      Explore as idea
                    </button>
                  </article>
                ))}
                {busy && <p>Thinking on this device…</p>}
              </div>
              <form className="bb-compose" onSubmit={send}>
                <div className="bb-row">
                  <input
                    aria-label="Ask BriefBuddy"
                    placeholder="What am I missing?"
                    maxLength={1500}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <button className="bb-primary" disabled={busy || !query.trim()}>
                    Send
                  </button>
                  {busy && (
                    <button type="button" onClick={stop}>
                      Stop
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      stop();
                      append([]);
                      setQuery('');
                      propose('');
                    }}
                  >
                    Clear chat
                  </button>
                </div>
              </form>
            </>
          )}
          {tab === 'Discovery' && (
            <>
              <h2>Explore a project idea</h2>
              <p>
                Try “A medicine reminder for elderly users”. Suggestions are planning prompts. Your
                original request stays intact.
              </p>
              <textarea
                rows={3}
                maxLength={2000}
                aria-label="Project idea"
                placeholder="Who needs this? What gets in their way?"
                value={idea}
                onChange={(e) => write(e.target.value)}
              />
              <div className="bb-row">
                <input
                  aria-label="Target users"
                  placeholder="Who will use it?"
                  value={audience}
                  maxLength={180}
                  onChange={(e) => setAudience(e.target.value)}
                />
                <input
                  aria-label="Desired outcome"
                  placeholder="What should improve?"
                  maxLength={240}
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                />
              </div>
              <p>{profile.why}</p>
              {profile.ideas.map((item, i) => (
                <article key={item}>
                  <h3>{phases[i]}</h3>
                  <p>{item}</p>
                  <button onClick={() => showProposal(item)}>Review proposal</button>
                </article>
              ))}
              <div className="bb-row">
                <button onClick={() => go('Research')}>Research similar projects</button>
                {!a && !draftInput && (
                  <button
                    disabled={!idea.trim()}
                    onClick={() => {
                      if (runAnalysis(idea)) route('Review');
                    }}
                  >
                    Analyze this idea
                  </button>
                )}
              </div>
              <h3>Hackathon mentor</h3>
              {mentor(context, a).map((line) => (
                <p key={line}>{line}</p>
              ))}
            </>
          )}
          {tab === 'Plan' && (
            <>
              <div className="bb-row">
                <div
                  className="bb-meter"
                  role="meter"
                  aria-label="Planning completeness"
                  aria-valuenow={report.score}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  style={{
                    background:
                      'conic-gradient(var(--brand-text) ' +
                      report.score +
                      '%,var(--border-subtle) 0)',
                  }}
                >
                  <strong>{report.score}%</strong>
                </div>
                <div>
                  <h2>Project readiness</h2>
                  <p>Five evidence checks · 20 points each</p>
                  <small>
                    Planning coverage only. Resolve every disputed item before work begins.
                  </small>
                </div>
              </div>
              {!a && (
                <button onClick={() => route('Workspace')}>Analyze a request in Workspace</button>
              )}
              <p>{report.checks.map((c) => (c.ok ? '✓ ' : '○ ') + c.name).join('  ·  ')}</p>
              <h3>Risk radar</h3>
              {choices.length > 0 && (
                <aside>
                  Scope expansion · {choices.length} proposed. Ask for approval, cost and schedule
                  changes before implementation.
                </aside>
              )}
              {report.risks.map((r, i) => (
                <p key={i}>{r}</p>
              ))}
              <h3>Confirmed development tasks</h3>
              {report.tasks.length ? (
                report.tasks.map((t, i) => <p key={i}>{t}</p>)
              ) : (
                <p>No confirmed tasks yet.</p>
              )}
              <h3>Proposed scope · awaiting approval</h3>
              <div className="bb-row">
                <input
                  aria-label="Custom proposal"
                  value={custom}
                  maxLength={300}
                  onChange={(e) => customize(e.target.value)}
                />
                <button
                  disabled={!custom.trim()}
                  onClick={() => {
                    showProposal(custom.trim());
                    customize('');
                  }}
                >
                  Review proposal
                </button>
              </div>
              {choices.map((item) => (
                <article key={item}>
                  <p>{item}</p>
                  <div className="bb-row">
                    {a && (
                      <button
                        disabled={asked.includes(item)}
                        onClick={() => {
                          addQuestion(
                            'Should we include “' + item + '”? What would count as complete?',
                            'high',
                          );
                          setAsked([...asked, item]);
                        }}
                      >
                        {asked.includes(item) ? 'Added to Questions' : 'Add client question'}
                      </button>
                    )}
                    <button onClick={() => choose(choices.filter((x) => x !== item))}>
                      Remove proposal
                    </button>
                  </div>
                </article>
              ))}
              <h3>Suggested MVP roadmap · separate from scope</h3>
              {profile.ideas.map((item, i) => (
                <article key={item}>
                  <strong>{phases[i]}</strong>
                  <p>{item}</p>
                </article>
              ))}
              <button onClick={() => go('Blueprint')}>Review blueprint</button>
            </>
          )}
          {tab === 'Research' && (
            <Research
              suggestion={profile.query}
              ideas={topics}
              result={result}
              setResult={setResult}
              propose={showProposal}
            />
          )}
          {tab === 'Map' && (
            <>
              <h2>{a?.projectType || 'Idea'} · scope map</h2>
              <p>Expand a branch and select an item to inspect its evidence.</p>
              <Canvas>
                <div className="bb-map">
                  {groups.map(([label, items]) => (
                    <details key={label} open={items.length > 0}>
                      <summary>
                        {label} ({items.length})
                      </summary>
                      {items.map((item, i) => (
                        <div key={i}>
                          <button onClick={() => setExpanded(label + i)}>{item}</button>
                          {expanded === label + i && (
                            <aside>
                              {label === 'Proposed only'
                                ? 'Suggestion only. Ask the client before planning work.'
                                : a?.findings.find(
                                    (f) => f.title === item || f.currentValue === item,
                                  )?.originalQuote ||
                                  'No direct quote. Clarify this with the client.'}
                            </aside>
                          )}
                        </div>
                      ))}
                    </details>
                  ))}
                </div>
              </Canvas>
              <button onClick={() => go('Discovery')}>Explore ideas</button>
            </>
          )}
          {tab === 'Replies' &&
            (!a ? (
              <button onClick={() => route('Workspace')}>Analyze a request first</button>
            ) : (
              <>
                <h2>Compare a client reply</h2>
                <p>
                  Enter one decision per line. Choose complete lines to append as evidence.
                  Contradictions remain held for review.
                </p>
                <div className="compare-grid">
                  <article>
                    <h3>Original client request</h3>
                    <p>{a.originalText}</p>
                  </article>
                  <textarea
                    aria-label="Client reply"
                    rows={4}
                    value={reply}
                    maxLength={10000}
                    onChange={(e) => {
                      setReply(e.target.value);
                      accept([]);
                      review(false);
                    }}
                  />
                </div>
                {detectSensitiveDataCategories(reply).length > 0 && (
                  <p role="alert">Possible sensitive data. Redact it before continuing.</p>
                )}
                {[...new Set(reply.split(/\r?\n/).filter((x) => x.trim()))].map((line) => (
                  <label key={line}>
                    <input
                      type="checkbox"
                      checked={accepted.includes(line)}
                      onChange={(e) => {
                        accept(
                          e.target.checked
                            ? [...accepted, line]
                            : accepted.filter((x) => x !== line),
                        );
                        review(false);
                      }}
                    />
                    {line}
                  </label>
                ))}
                {accepted.length > 0 && !preview && (
                  <p role="alert">Combined request exceeds the input limit.</p>
                )}
                {preview && (
                  <>
                    <h3>
                      Readiness {report.score}% → {plan(preview).score}%
                    </h3>
                    <p>
                      Active tasks {report.tasks.length} → {plan(preview).tasks.length} · Open items{' '}
                      {report.issues.length} → {plan(preview).issues.length}
                    </p>
                    {plan(preview).checks.map((c, i) => (
                      <p key={c.name}>
                        {c.name} · {report.checks[i].ok ? 'Covered' : 'Open'} →{' '}
                        {c.ok ? 'Covered' : 'Open'}
                      </p>
                    ))}
                    {preview.findings
                      .filter(
                        (f) =>
                          f.isHeldForConflict || (f.sourceStart ?? -1) >= a.originalText.length,
                      )
                      .map((f) => (
                        <article key={f.id}>
                          <strong>
                            {f.title} · {f.isHeldForConflict ? 'Held for review' : f.status}
                          </strong>
                          <p>{f.originalQuote}</p>
                        </article>
                      ))}
                    <label>
                      <input
                        type="checkbox"
                        checked={reviewed}
                        onChange={(e) => review(e.target.checked)}
                      />{' '}
                      Start a new analysis with these lines. This replaces edits, checklist
                      progress, questions, chat, research and proposals. Save a blueprint first if
                      needed.
                    </label>
                    <button
                      className="bb-primary"
                      disabled={!reviewed}
                      onClick={() => {
                        if (runAnalysis(preview.originalText)) route('Review');
                      }}
                    >
                      Apply reviewed lines
                    </button>
                  </>
                )}
              </>
            ))}
          {tab === 'Blueprint' && (
            <>
              <h2>Project blueprint</h2>
              <p>
                Review names, quotes and private information before sharing. For PDF choose Save as
                PDF in your print dialog.
              </p>
              <div className="bb-row">
                <button className="bb-primary" onClick={() => saveMarkdown(blueprint)}>
                  Download Markdown
                </button>
                <button onClick={() => window.print()}>Print / Save PDF</button>
              </div>
              <DocumentReader value={blueprint} />
            </>
          )}
          {tab === 'Tour' && (
            <>
              <h2>From request to handoff</h2>
              {!a && !draftInput && (
                <button
                  className="bb-primary"
                  onClick={() => {
                    if (runAnalysis(DEFAULT_EXAMPLE_REQUEST)) route('Review');
                  }}
                >
                  Load café demo
                </button>
              )}
              {tour.map(([name, help], i) => (
                <article key={name}>
                  <h3>
                    {i + 1} · {name}
                  </h3>
                  <p>{help}</p>
                  <button onClick={() => tourStep(i)}>Guide me to {name}</button>
                </article>
              ))}
            </>
          )}
        </section>
      </dialog>
    </>
  );
}
