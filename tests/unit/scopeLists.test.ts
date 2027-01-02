import { expect, it } from 'vitest';
import { analyzeRequest } from '../../src/engine/analyze';
import { buildExportPayload } from '../../src/engine/exporter';
import { verifyFindingEvidence } from '../../src/engine/evidenceVerifier';

function outputs(message: string) {
  const response = analyzeRequest(message, 1);
  if (!response.ok) throw Error('Request rejected');
  const { result } = response;
  const excluded = result.findings.filter((f) => f.inclusion === 'excluded');
  for (const f of excluded) expect(verifyFindingEvidence(message, f)).toBe('verified');
  return {
    exclusions: excluded.map((f) => f.currentValue).sort(),
    brief: buildExportPayload(result, 'brief').content,
    checklist: buildExportPayload(result, 'checklist').content,
  };
}

it('keeps all three bakery exclusions separate and does not infer checkout', () => {
  const out = outputs(
    'Build a three-page website for our bakery. No online ordering, user accounts or delivery. We will send the photos. We need it in 10 days.',
  );
  expect(out.exclusions).toEqual([
    'Excluded: Online ordering',
    'Excluded: User accounts / login',
    'Excluded: delivery',
  ]);
  expect(out.brief).not.toMatch(/online payments|checkout/i);
  expect(out.checklist).not.toMatch(/online ordering|user accounts|delivery|checkout/i);
  expect(out.brief).toContain('in 10 days');
});

it('allows online orders while excluding payments', () => {
  const out = outputs('Build a website with online ordering but no online payments.');
  expect(out.exclusions).toEqual(['Excluded: Online payments / checkout']);
  expect(out.checklist).toMatch(/online ordering/i);
  expect(out.checklist).not.toMatch(/payments|checkout/i);
});

it('does not infer ordering from a payment link or fulfilment from a delivery date', () => {
  const out = outputs('Build a website with a payment link. Delivery date is Friday.');
  expect(out.checklist).not.toMatch(/ordering|delivery/i);
  expect(out.checklist).toMatch(/payments/i);
});

it('retains unfamiliar exclusions on either side of a known item and stops at a contrast', () => {
  const out = outputs(
    'Build a website without gift wrapping, login or curbside pickup but add a contact form.',
  );
  expect(out.exclusions).toEqual([
    'Excluded: User accounts / login',
    'Excluded: curbside pickup',
    'Excluded: gift wrapping',
  ]);
  expect(out.checklist).toMatch(/contact form/i);
});

it('does not convert a new instruction into an exclusion', () => {
  const out = outputs(
    "Build a website. We don't need a blog, home delivery or loyalty points, please add a gallery.",
  );
  expect(out.exclusions).toEqual([
    'Excluded: Blog / news section',
    'Excluded: home delivery',
    'Excluded: loyalty points',
  ]);
  expect(out.checklist).toMatch(/gallery/i);
});

it('does not treat dates, a new sentence or an idiom as excluded work', () => {
  const out = outputs(
    'Build a website. No login, delivery in 10 days. No problem, we will send photos. Add a contact form without delay.',
  );
  expect(out.exclusions).toEqual(['Excluded: User accounts / login']);
});
it('separates two uncatalogued exclusions with the same cue', () => {
  const out = outputs('Build a bakery website. No home delivery or gift wrapping.');
  expect(out.exclusions).toEqual(['Excluded: gift wrapping', 'Excluded: home delivery']);
});

it('keeps a short generic exclusion with trailing needed', () => {
  const out = outputs('Build a bakery website. No gift wrapping needed.');
  expect(out.exclusions).toEqual(['Excluded: gift wrapping']);
});
it('stops before a statement about the client after an exclusion', () => {
  const out = outputs('Build a website. No blog, the client supplies photos.');
  expect(out.exclusions).toEqual(['Excluded: Blog / news section']);
});
