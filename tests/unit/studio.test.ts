import { it, expect } from 'vitest';
import { analyzeRequest } from '../../src/engine/analyze';
import { plan, safeQuery, compare, discover, evidence } from '../../src/studio/plan';
function analyze(text: string) {
  const result = analyzeRequest(text);
  if (!result.ok) throw Error('invalid fixture');
  return result.result;
}
it('does not count excluded or disputed features as ready', () => {
  for (const input of [
    'No blog, gallery or login.',
    'Add a blog. Actually, no blog is required.',
  ]) {
    const report = plan(analyze(input));
    expect(report.tasks).toEqual([]);
    expect(report.score).toBeLessThan(100);
  }
});
it('compares accepted lines without editing the original', () => {
  const a = analyze('Build a website with 2 pages.');
  const old = JSON.stringify(a);
  const preview = compare(a, ['Make it 5 pages.']);
  expect(preview?.findings.some((f) => f.isHeldForConflict)).toBe(true);
  expect(JSON.stringify(a)).toBe(old);
  expect(compare(a, [])).toBeNull();
});
it('blocks sensitive search terms and query directives', () => {
  for (const input of [
    'demo@example.com',
    'password: test1234',
    '+91 9876543210',
    'api key ABCDEFGHIJKLMN',
    'repo:secret/test',
    'abc12345678',
    '',
  ])
    expect(safeQuery(input)).toBe(false);
  expect(safeQuery('medicine reminder')).toBe(true);
});
it('suggests relevant ideas and does not infer unsupported gaps', () => {
  expect(discover('restaurant table booking').ideas.join(' ')).toMatch(/waitlist/i);
  expect(evidence('A booking tool', 'Offline access')).toBe('Unknown');
  expect(evidence('Works offline', 'Offline access')).toBe('Mentioned');
});
