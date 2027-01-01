import type { AnalysisResult, Finding } from '../types/brief';
import { analyzeRequest } from '../engine/analyze';
import { isEligibleChecklistTask, isEligibleForConfirmedExport } from '../engine/evidenceVerifier';
import { detectSensitiveDataCategories } from '../utils/privacyCheck';
import { withPreviewIds } from '../utils/id';

export function safeQuery(query: string) {
  return (
    /^[a-zA-Z][a-zA-Z -]{2,69}$/.test(query) &&
    !detectSensitiveDataCategories(query).length &&
    !/\b(password|secret|token|api key|passcode|bearer)\b/i.test(query)
  );
}
export function compare(a: AnalysisResult, lines: string[]) {
  if (!lines.length) return null;
  const next = withPreviewIds(() =>
    analyzeRequest([a.originalText, ...lines].join('\n'), a.sourceRevision + 1),
  );
  return next.ok ? next.result : null;
}
export function plan(a: AnalysisResult | null) {
  const active = a?.findings.filter((f) => !f.dismissed) || [];
  const tasks = active
    .filter((f) => a && isEligibleChecklistTask(f, a.originalText))
    .map((f) => f.currentValue);
  const issues = active.filter(
    (f) => f.pendingEdit || f.isHeldForConflict || f.status !== 'confirmed',
  );
  const confirmed = (f: Finding) =>
    !!a &&
    isEligibleForConfirmedExport(f, a.originalText) &&
    f.phase !== 'future' &&
    f.inclusion !== 'excluded';
  const checks = [
    { name: 'Deliverables', ok: tasks.length > 0, action: 'Agree on one concrete deliverable.' },
    {
      name: 'Timing',
      ok: active.some(
        (f) => confirmed(f) && f.category === 'timeline' && f.datePrecision === 'firm',
      ),
      action: 'Agree on a firm launch date.',
    },
    {
      name: 'Budget',
      ok: active.some((f) => confirmed(f) && f.category === 'budget'),
      action: 'Confirm a spending limit and currency.',
    },
    {
      name: 'Ownership',
      ok: active.some((f) => confirmed(f) && f.owner === 'client'),
      action: 'Name the client inputs and their owner.',
    },
    {
      name: 'Acceptance',
      ok: active.some(
        (f) =>
          confirmed(f) &&
          (f.hasAgreedAcceptance || f.category === 'acceptance' || f.category === 'approval'),
      ),
      action: 'Agree on a test and sign-off owner.',
    },
  ];
  const held = issues.filter((f) => f.pendingEdit || f.isHeldForConflict);
  const risks = [
    ...held.map((f) => 'High · Verify ' + f.title + ' against the source before scheduling.'),
    ...checks.filter((c) => !c.ok).map((c) => 'Open · ' + c.action),
  ];
  return { tasks, issues, checks, risks, score: 20 * checks.filter((c) => c.ok).length };
}

const profiles = [
  {
    match: /medicin|medicat|pill|pharmacy/i,
    query: 'medicine reminder',
    ideas: [
      'Reminder schedule with accessible alerts',
      'Refill reminders with user-set thresholds',
      'Opt-in caregiver notifications',
    ],
    why: 'Test whether users can recover from a missed reminder.',
  },
  {
    match: /restaurant|café|cafe|bookin|reservat/i,
    query: 'restaurant booking',
    ideas: [
      'Reservation request with clear status',
      'Waitlist for cancelled tables',
      'Accessible seating preferences',
    ],
    why: 'Ask staff how they handle cancellations and duplicate requests.',
  },
  {
    match: /attendance|school|student|college/i,
    query: 'student attendance',
    ideas: [
      'Class roster and attendance records',
      'Offline attendance sync',
      'Correction requests with an audit trail',
    ],
    why: 'Measure how quickly a teacher can correct an error.',
  },
  {
    match: /store|shop|commerce|cart/i,
    query: 'online store',
    ideas: ['Searchable product catalogue', 'Low stock alerts', 'Accessible product comparison'],
    why: 'Watch a shopper compare two products and find availability.',
  },
  {
    match: /deliver|fleet|logistic/i,
    query: 'delivery tracking',
    ideas: ['Shipment status history', 'Delayed delivery alerts', 'Consolidated delivery windows'],
    why: 'Check which delays trigger support requests.',
  },
  {
    match: /portfolio|website|site/i,
    query: 'portfolio website',
    ideas: ['Accessible project showcase', 'Search by project type', 'Low bandwidth image mode'],
    why: 'Test whether visitors can find an example relevant to them.',
  },
  {
    match: /.*/,
    query: 'project planner',
    ideas: ['Guided first task', 'Progress reminders', 'Offline access'],
    why: 'Observe one user finishing their main task and record where they stop.',
  },
];
export function discover(text: string) {
  return profiles.find((profile) => profile.match.test(text))!;
}
export function evidence(description: string, idea: string) {
  const words = idea.toLowerCase().match(/[a-z]{5,}/g) || [];
  return words.some(
    (word) =>
      !['their', 'about', 'using', 'clear', 'users'].includes(word) &&
      description
        .toLowerCase()
        .split(/[^a-z]+/)
        .includes(word),
  )
    ? 'Mentioned'
    : 'Unknown';
}
export type Source = { title: string; url: string; description: string };
export const phases = [
  'MVP · small · validate the core workflow',
  'Next · medium · needs MVP feedback',
  'Later · larger · validate demand first',
];
export function mentor(text: string, a: AnalysisResult | null) {
  const profile = discover(text);
  return [
    'Problem — Who struggles with this task, and how often?',
    'Value — ' + profile.why,
    'Demo — Show one real input, the resulting decision and a recovery from an error.',
    'Feasibility — ' +
      (a
        ? plan(a).risks[0] || 'Verify the work with the client.'
        : 'Confirm resources and a delivery window.'),
    'Evidence — Compare task time and errors with a manual attempt. Report actual results.',
    'Judge question — What does your solution do differently from the closest alternative?',
  ];
}
