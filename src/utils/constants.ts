export const MAX_INPUT_CHARS = 10_000;

export const DEFAULT_EXAMPLE_REQUEST =
  'Build a modern two-page café website with a menu and a contact form. We’ll send photos. No online payments. Maybe add booking later. Ideally live by Friday.';

export const DEFAULT_VISIBLE_QUESTIONS = 5;

export const APP_INFO = {
  name: 'BriefReady',
  tagline: 'From unclear requests to actionable project briefs.',
  team: 'QuantumMinds',
  event: 'BuildX MeetAndHack Final Round',
  deadlineLabel: '2 January 2027, 10:00 AM IST',
  repoUrl: 'https://github.com/soumadip-engage/BriefReady',
  members: [
    {
      name: 'Soumadip Das',
      role: 'Team Leader',
      focus: 'Project architecture, analysis engine, research & system integration',
    },
    {
      name: 'Shubham Mukharjee',
      role: 'Frontend & UI/UX',
      focus: 'Frontend development, interface design, responsive layout & interactions',
    },
    {
      name: 'Tridip Debroy',
      role: 'Research & QA',
      focus: 'Research, documentation, GitHub management, code review & QA',
    },
  ],
} as const;

export const QUICK_SAMPLES: ReadonlyArray<{
  label: string;
  description: string;
  text: string;
}> = [
  {
    label: 'Café website (Default)',
    description: 'Mixed scope, exclusion, future idea, vague term, preferred date',
    text: DEFAULT_EXAMPLE_REQUEST,
  },
  {
    label: 'Booking & conflicts',
    description: 'Conflicting page counts, conflicting booking instructions, budget',
    text: 'Create a 3-page dental clinic website with online booking and a contact form. Actually, make it a 5-page website. Do not include online booking in the first release. We will provide logo and text. Budget is $1,200. Must launch by 15 January 2027. A booking test email must arrive at reception@clinic.example before sign-off.',
  },
  {
    label: 'Ultra-vague request',
    description: 'Minimal message demonstrating ambiguity and missing decisions',
    text: 'Build a modern website quickly.',
  },
  {
    label: 'Agency landing page',
    description: 'WordPress constraint, analytics, approval flow, conditional blog',
    text: 'We need a professional 4-page marketing website built in WordPress: Home, Services, About, and Contact. Include Google Analytics and SEO setup. If budget allows, add a blog later. No e-commerce or online payments. Our marketing lead approves the staging link before launch. Copy will be provided by our team.',
  },
];
