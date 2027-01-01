import { useRef, useEffect, useState } from 'react';
import { safeQuery, evidence, type Source } from './plan';

export type Search = { query: string; provider: string; sources: Source[]; date: string };

function search(query: string, provider: string, signal: AbortSignal): Promise<Source[]> {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.title = 'Approved search';
    frame.src = './discovery.html';
    const timer = setTimeout(() => finish(), 18000);
    function cancel() {
      finish();
    }
    signal.addEventListener('abort', cancel, { once: true });
    function finish(sources?: Source[]) {
      signal.removeEventListener('abort', cancel);
      clearTimeout(timer);
      channel.port1.close();
      channel.port2.close();
      frame.remove();
      if (sources) resolve(sources);
      else reject(new Error('Unavailable'));
    }
    function receive(e: MessageEvent) {
      const list = e.data?.sources;
      if (!Array.isArray(list)) return finish();
      finish(
        list
          .slice(0, 5)
          .filter(
            (s) =>
              typeof s?.url === 'string' &&
              /^https:\/\/(github\.com|en\.wikipedia\.org)\//.test(s.url) &&
              typeof s.title === 'string' &&
              typeof s.description === 'string',
          )
          .map((s) => ({
            title: s.title.slice(0, 120),
            url: s.url,
            description: s.description.slice(0, 320),
          })),
      );
    }
    channel.port1.onmessage = receive;
    frame.onload = () =>
      frame.contentWindow?.postMessage({ query, provider }, location.origin, [channel.port2]);
    document.body.appendChild(frame);
  });
}

export default function Research({
  suggestion,
  ideas,
  result,
  setResult,
  propose,
}: {
  suggestion: string;
  ideas: string[];
  result: Search | null;
  setResult: (s: Search | null) => void;
  propose: (s: string) => void;
}) {
  const [query, setQuery] = useState(result?.query || suggestion);
  const [provider, setProvider] = useState(result?.provider || 'GitHub');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [approved, approve] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const term = query.trim();
  async function run() {
    if (!approved || busy || !safeQuery(term)) return;
    setBusy(true);
    setError(false);
    setResult(null);
    approve(false);
    try {
      request.current = new AbortController();
      const sources = await search(term, provider, request.current.signal);
      setResult({ query: term, provider, sources, date: new Date().toISOString().slice(0, 10) });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h2>Find similar projects</h2>
      <p>
        Search public repository descriptions or encyclopedia entries. Neither source covers the
        whole market. Only the approved search and ordinary connection details reach the provider.
        Use general topics without names or private information.
      </p>
      <div className="bb-row">
        <select
          aria-label="Public source"
          disabled={busy}
          value={provider}
          onChange={(e) => {
            setProvider(e.target.value);
            approve(false);
          }}
        >
          <option>GitHub</option>
          <option>Wikipedia</option>
        </select>
        <input
          disabled={busy}
          aria-label="Public keywords"
          maxLength={70}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            approve(false);
          }}
        />
      </div>
      {!safeQuery(term) ? (
        <p role="alert">Use 3–70 letters, spaces or hyphens. Remove sensitive information.</p>
      ) : (
        <label>
          <input
            type="checkbox"
            checked={approved}
            disabled={busy}
            onChange={(e) => approve(e.target.checked)}
          />{' '}
          Send “{term}” to {provider} for this search
        </label>
      )}
      <button className="bb-primary" disabled={busy || !approved || !safeQuery(term)} onClick={run}>
        {busy ? 'Searching…' : 'Search public sources'}
      </button>
      {busy && <div className="scan-lines" aria-hidden="true" />}
      {error && (
        <p role="alert">
          Source unavailable or rate limited. Try a different provider or continue with local
          planning.
        </p>
      )}
      {result && (
        <>
          <div className="bb-row">
            <h3>
              {result.provider} · {result.query} · {result.date}
            </h3>
            <button onClick={() => setResult(null)}>Remove results</button>
          </div>
          {!result.sources.length ? (
            <p>No matches. Try broader keywords.</p>
          ) : (
            <>
              {result.sources.map((s, i) => (
                <article key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    [{i + 1}] {s.title} ↗
                  </a>
                  <p>{s.description || 'No public description.'}</p>
                </article>
              ))}
              {result.provider === 'Wikipedia' && (
                <small>
                  Shortened extracts by Wikipedia contributors ·{' '}
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href="https://creativecommons.org/licenses/by-sa/4.0/"
                  >
                    CC BY-SA 4.0
                  </a>
                </small>
              )}
              <h3>Compare potential gaps</h3>
              {ideas.length > 0 && (
                <div
                  className="matrix"
                  role="region"
                  aria-label="Source keyword comparison"
                  tabIndex={0}
                >
                  <table>
                    <thead>
                      <tr>
                        <th>Suggestion</th>
                        {result.sources.map((_, i) => (
                          <th key={i}>[{i + 1}]</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ideas.map((idea) => (
                        <tr key={idea}>
                          <th>{idea}</th>
                          {result.sources.map((s, i) => (
                            <td key={i}>{evidence(s.description, idea)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p>
                Keyword mentions can include negations. Unknown means no keyword match. Check the
                links before drawing conclusions.
              </p>
              {ideas.map((idea) => {
                const mentions = result.sources.filter(
                  (s) => evidence(s.description, idea) === 'Mentioned',
                );
                return (
                  <article key={idea}>
                    <strong>{idea}</strong>
                    <p>
                      {result.sources
                        .map((s, i) => '[' + (i + 1) + '] ' + evidence(s.description, idea))
                        .join(' · ')}
                    </p>
                    <p>
                      {mentions.length
                        ? 'Compare the workflow with the linked examples. Test a simpler version.'
                        : 'Interview users to find out if this would fill a gap.'}
                    </p>
                    <button onClick={() => propose(idea)}>Review proposal</button>
                  </article>
                );
              })}
            </>
          )}
        </>
      )}
    </>
  );
}
