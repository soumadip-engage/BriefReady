import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ReviewSessionProvider, useReviewSession } from '../../src/hooks/useReviewSession';
import { buildExportPayload } from '../../src/engine/exporter';
import { DEFAULT_EXAMPLE_REQUEST } from '../../src/utils/constants';

function session() {
  const { result } = renderHook(useReviewSession, { wrapper: ReviewSessionProvider });
  act(() => {
    result.current.runAnalysis(DEFAULT_EXAMPLE_REQUEST);
  });
  return result;
}

it('withdraws a proposed question on restore without losing custom questions', () => {
  const s = session();
  const id = s.current.analysis!.findings.find((f) => f.category === 'page_count')!.id;
  act(() => {
    s.current.addQuestion('Who reviews the mockup?', 'high');
  });
  act(() => s.current.editFinding(id, 'Build a five-page website'));
  act(() => {
    s.current.askClientAboutFinding(id);
  });
  const reply = () => buildExportPayload(s.current.analysis!, 'questions').content;
  expect(reply()).toContain('5 pages');
  act(() => s.current.restoreFinding(id));
  expect(reply()).not.toContain('5 pages');
  expect(reply()).toContain('Who reviews the mockup?');
});

it('hides dismissed follow-ups and brings back the reviewer text on undo', () => {
  const s = session();
  const q = s.current.analysis!.questions.find(
    (q) => q.selected && q.relatedFindingIds.length === 1,
  )!;
  const id = q.relatedFindingIds[0];
  act(() => s.current.updateQuestion(q.id, { text: 'Edited clarification?' }));
  const reply = () => buildExportPayload(s.current.analysis!, 'questions').content;
  act(() => s.current.dismissFinding(id));
  expect(reply()).not.toContain('Edited clarification?');
  act(() => s.current.undismissFinding(id));
  expect(reply()).toContain('Edited clarification?');
});

it('puts style questions behind launch inputs and acceptance', () => {
  const s = session();
  const { findings, questions } = s.current.analysis!;
  const style = findings.find(f => f.category === 'vague_term')!;
  const idx = questions.findIndex(q => q.relatedFindingIds.includes(style.id));
  expect(idx).toBeGreaterThan(questions.findIndex(q => q.category === 'approval'));
  expect(idx).toBeGreaterThan(questions.findIndex(q => q.category === 'content'));
});
