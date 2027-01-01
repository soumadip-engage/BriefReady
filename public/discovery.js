// One isolated, consent-triggered search per frame. No application state is read.
window.addEventListener(
  'message',
  async (event) => {
    if (event.source !== parent || event.origin !== location.origin || parent === window) return;
    const { query, provider } = event.data || {};
    if (
      typeof query !== 'string' ||
      !/^[a-zA-Z][a-zA-Z -]{2,69}$/.test(query) ||
      !['GitHub', 'Wikipedia'].includes(provider)
    )
      return;
    const github = provider === 'GitHub';
    const term = encodeURIComponent(query);
    const url = github
      ? 'https://api.github.com/search/repositories?q=' + term + '&per_page=5'
      : 'https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
        term +
        '&gsrlimit=5&prop=extracts&exintro=1&explaintext=1&exchars=260&format=json&origin=*';
    try {
      const response = await fetch(url, {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(14000),
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (data.error) throw Error();
      const sources = github
        ? data.items.map((r) => ({
            title: r.full_name,
            url: r.html_url,
            description: r.description || '',
          }))
        : Object.values(data.query?.pages || {})
            .sort((a, b) => a.index - b.index)
            .filter((p) =>
              query
                .toLowerCase()
                .split(/\s+/)
                .every((word) => (p.title + ' ' + p.extract).toLowerCase().includes(word)),
            )
            .map((p) => ({
              title: p.title,
              url: 'https://en.wikipedia.org/?curid=' + p.pageid,
              description: p.extract || '',
            }));
      parent.postMessage({ sources }, location.origin);
    } catch {
      parent.postMessage({ error: true }, location.origin);
    }
  },
  { once: true },
);
