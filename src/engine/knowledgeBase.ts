import type { InterpretationOption } from '../types/brief';

export const NUMBER_WORDS: Record<string, number> = {
  one: 1,
  single: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
};

export interface FeatureDefinition {
  key: string;
  label: string;
  category: 'feature' | 'functional' | 'non_functional' | 'technical_constraint';
  pattern: RegExp;
  defaultDeliverable: boolean;
  interpretations?: InterpretationOption[];
  interpretationQuestion?: string;
  acceptanceSuggestions: string[];
  /** Suppress missing-decision question when this feature is already mentioned */
  coversDecision?: string;
}

export const FEATURE_CATALOG: FeatureDefinition[] = [
  {
    key: 'booking',
    label: 'Booking / reservation functionality',
    category: 'feature',
    pattern:
      /\b(?:online\s+|table\s+|appointment\s+|class\s+|room\s+|event\s+)?(?:booking|bookings|reservation|reservations|schedule\s+appointments?|book\s+online|book\s+a\s+table)\b/i,
    defaultDeliverable: true,
    interpretations: [
      {
        id: 'booking-request-form',
        label: 'Simple booking request form',
        description:
          'Visitors submit preferred date, time, and party size; staff follow up manually by email or phone.',
        decisionsRequired: ['Required fields', 'Destination email/inbox', 'Confirmation message'],
      },
      {
        id: 'booking-approval',
        label: 'Request with staff approval workflow',
        description:
          'Requests enter a pending queue and guests receive a confirmation only after staff approve or decline.',
        decisionsRequired: ['Who approves requests', 'Approval tool/dashboard', 'Decline/reschedule flow'],
      },
      {
        id: 'booking-instant',
        label: 'Instant real-time availability booking',
        description:
          'Live calendar/slot inventory checks capacity and confirms bookings immediately (may need third-party tool or database).',
        decisionsRequired: ['Calendar/provider integration', 'Time-slot rules', 'Double-booking protection'],
      },
      {
        id: 'booking-other',
        label: 'Third-party embed or custom flow',
        description:
          'Embed an existing booking widget (e.g., Calendly, OpenTable) or follow another workflow specified by the client.',
        decisionsRequired: ['Existing account/tool name', 'Branding needs', 'Embed vs external link'],
      },
    ],
    interpretationQuestion:
      'Should guests submit a booking request, receive instant confirmation, or wait for staff approval?',
    acceptanceSuggestions: [
      'A test booking submission completes end-to-end and arrives at the agreed destination.',
      'Invalid dates, empty required fields, and phone/email formats show clear validation.',
      'Mobile users can complete the booking flow without horizontal scrolling.',
    ],
  },
  {
    key: 'online_ordering',
    label: 'Online ordering',
    category: 'feature',
    pattern: /\b(?:online[-\s]+order(?:ing|s)?|(?:place|take|accept)\s+orders?\s+online)\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [],
  },
  {
    key: 'payments',
    label: 'Online payments / checkout',
    category: 'feature',
    pattern:
      /\b(?:online\s+payments?|payments?|payment\s+gateway|checkout|accept\s+cards?|credit\s+cards?|stripe|razorpay|paypal|paid\s+orders?|e-?commerce|shopping\s+cart)\b/i,
    defaultDeliverable: true,
    interpretations: [
      {
        id: 'pay-redirect',
        label: 'Hosted payment link / redirect checkout',
        description: 'Customers pay on an external provider-hosted checkout page without custom cart logic.',
        decisionsRequired: ['Payment provider account', 'Tax/currency rules', 'Receipt ownership'],
      },
      {
        id: 'pay-cart',
        label: 'Full cart and on-site checkout',
        description: 'Multi-item cart, inventory/quantities, payment processing, and order confirmation emails.',
        decisionsRequired: ['Product catalog count', 'Shipping/tax logic', 'Refund/cancellation flow'],
      },
      {
        id: 'pay-deposit',
        label: 'Deposit or invoice-only flow',
        description: 'Partial deposit collected upfront or invoices sent offline after inquiry.',
        decisionsRequired: ['Deposit amount', 'Final balance workflow', 'Provider fees'],
      },
    ],
    interpretationQuestion:
      'Do you need a full shopping cart and checkout, a single hosted payment link, or deposit-only payments?',
    acceptanceSuggestions: [
      'Test/sandbox transaction completes and triggers the expected receipt or confirmation.',
      'Declined or cancelled payments show a clear error state without charging twice.',
      'Refund, tax, and currency settings match the client’s business requirements.',
    ],
  },
  {
    key: 'menu',
    label: 'Menu display',
    category: 'feature',
    pattern: /\b(?:interactive\s+|digital\s+|food\s+|drink\s+|caf[eé]\s+)?menu\b/i,
    defaultDeliverable: true,
    interpretations: [
      {
        id: 'menu-static',
        label: 'Static styled web menu',
        description: 'Menu items and prices formatted directly in HTML/CSS on the page.',
        decisionsRequired: ['Final item list & prices', 'Dietary labels', 'Who updates future price changes'],
      },
      {
        id: 'menu-editable',
        label: 'Client-editable menu (CMS)',
        description: 'Staff can add, edit, or hide items and prices without developer help.',
        decisionsRequired: ['Editing tool/CMS preference', 'Number of categories', 'Item photos needed'],
      },
      {
        id: 'menu-pdf',
        label: 'Downloadable PDF menu link',
        description: 'A styled summary linking to a printable PDF supplied by the client.',
        decisionsRequired: ['Client-provided PDF', 'Mobile readability expectations'],
      },
    ],
    interpretationQuestion:
      'Should the menu be a static page updated by the developer, an editable CMS section, or a downloadable PDF?',
    acceptanceSuggestions: [
      'All agreed menu categories, items, prices, and dietary tags match the client’s approved list.',
      'Menu reads clearly on mobile (375px) without tiny text or pinched PDFs.',
    ],
  },
  {
    key: 'contact_form',
    label: 'Contact form',
    category: 'feature',
    pattern: /\b(?:contact|inquiry|enquiry|quote|callback|get-in-touch)\s+form\b|\bform\s+for\s+contact(?:ing)?\b/i,
    defaultDeliverable: true,
    interpretations: [
      {
        id: 'form-email',
        label: 'Email notification form',
        description: 'Submissions are forwarded to one or more email addresses with basic spam protection.',
        decisionsRequired: ['Destination email(s)', 'Required form fields', 'Post-submit message'],
      },
      {
        id: 'form-crm',
        label: 'CRM / sheet / ticketing integration',
        description: 'Submissions push directly into a CRM, Google Sheet, or support desk.',
        decisionsRequired: ['Target tool & credentials', 'Field mapping', 'Failure fallback'],
      },
    ],
    interpretationQuestion:
      'Where should contact form submissions arrive, which fields are required, and what should visitors see after submitting?',
    acceptanceSuggestions: [
      'A test submission arrives at the agreed destination inbox or tool.',
      'Required fields validate clearly and prevent blank/invalid submissions.',
      'Visitors see an explicit confirmation message after submitting.',
    ],
  },
  {
    key: 'blog',
    label: 'Blog / news section',
    category: 'feature',
    pattern: /\b(?:blog|news\s+section|articles?\s+section|journal)\b/i,
    defaultDeliverable: true,
    interpretations: [
      {
        id: 'blog-cms',
        label: 'CMS-backed blog',
        description: 'Client can draft, publish, tag, and edit articles independently.',
        decisionsRequired: ['CMS choice', 'Author/category structure', 'Number of initial posts'],
      },
      {
        id: 'blog-static',
        label: 'Developer-maintained static posts',
        description: 'Fixed article pages styled from markdown or documents supplied by the client.',
        decisionsRequired: ['Who publishes new posts', 'Archive/pagination needs'],
      },
    ],
    interpretationQuestion:
      'Should the blog let your team publish posts independently via a CMS, or will the developer add static posts?',
    acceptanceSuggestions: [
      'Sample post renders properly on listing and detail views on mobile and desktop.',
      'Meta titles, publish dates, and images display cleanly.',
    ],
  },
  {
    key: 'gallery',
    label: 'Photo gallery / portfolio showcase',
    category: 'feature',
    pattern: /\b(?:photo\s+)?(?:gallery|portfolio\s+(?:grid|showcase|section)|image\s+slider|carousel)\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'All supplied images are optimized for web loading with descriptive alt text.',
      'Layout stays sharp across mobile, tablet, and desktop breakpoints.',
    ],
  },
  {
    key: 'newsletter',
    label: 'Newsletter / email signup',
    category: 'feature',
    pattern: /\b(?:newsletter|email\s+(?:signup|subscription|list)|mailing\s+list|subscribe\s+form)\b/i,
    defaultDeliverable: true,
    interpretations: [
      {
        id: 'nl-provider',
        label: 'Email marketing tool integration',
        description: 'Connects directly to Mailchimp, Brevo, ConvertKit, or similar.',
        decisionsRequired: ['Email platform & account', 'Double opt-in requirement', 'Privacy notice link'],
      },
      {
        id: 'nl-capture',
        label: 'Simple email capture only',
        description: 'Collects addresses in a spreadsheet/notification for manual export.',
        decisionsRequired: ['Export destination', 'Consent wording'],
      },
    ],
    acceptanceSuggestions: [
      'A test email signup stores or forwards to the chosen list with a confirmation state.',
    ],
  },
  {
    key: 'user_accounts',
    label: 'User accounts / login',
    category: 'feature',
    pattern: /\b(?:user\s+accounts?|login|sign\s*in|sign\s*up|authentication|member(?:ship)?\s+portal|customer\s+portal|admin\s+(?:panel|dashboard|login))\b/i,
    defaultDeliverable: true,
    interpretations: [
      {
        id: 'auth-basic',
        label: 'Basic email/password accounts',
        description: 'Registration, login, password reset, and single user role.',
        decisionsRequired: ['Auth provider/hosting', 'Password reset emails', 'Account data stored'],
      },
      {
        id: 'auth-roles',
        label: 'Multi-role access control',
        description: 'Separate permissions for members, staff, and administrators.',
        decisionsRequired: ['Exact role permissions', 'Who manages user accounts', 'Audit/security rules'],
      },
    ],
    interpretationQuestion:
      'Which user roles need login access, what can each role do, and should social login or password reset be included?',
    acceptanceSuggestions: [
      'Login, logout, invalid-password error, and protected route checks behave as agreed.',
      'Users cannot access another role’s restricted views or data.',
    ],
  },
  {
    key: 'search',
    label: 'Site search / filtering',
    category: 'feature',
    pattern: /\b(?:site\s+search|search\s+bar|search\s+feature|filter(?:ing)?\s+(?:by|options?)|smart\s+search)\b/i,
    defaultDeliverable: true,
    interpretations: [
      {
        id: 'search-client',
        label: 'Simple keyword filtering',
        description: 'Filters existing items on the loaded page by text or category.',
        decisionsRequired: ['Searchable fields', 'Empty-results message'],
      },
      {
        id: 'search-full',
        label: 'Indexed / multi-page search',
        description: 'Searches across pages, posts, or catalog with ranking and filters.',
        decisionsRequired: ['Data volume', 'Filter facets', 'Backend/index tool'],
      },
    ],
    acceptanceSuggestions: [
      'Matching queries return expected results and unmatched queries show a helpful empty state.',
    ],
  },
  {
    key: 'analytics',
    label: 'Analytics tracking',
    category: 'functional',
    pattern: /\b(?:google\s+analytics|ga4|analytics|visitor\s+tracking|conversion\s+tracking|plausible|posthog)\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'Pageview events fire in the agreed analytics property without errors.',
      'Cookie/consent requirements are confirmed before enabling tracking.',
    ],
  },
  {
    key: 'seo',
    label: 'SEO setup',
    category: 'non_functional',
    pattern: /\b(?:basic\s+|on-?page\s+)?(?:seo|search\s+engine\s+optim(?:ization|isation))\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'Each page has a unique title, meta description, heading hierarchy, and sitemap/robots check.',
      'Exact keywords or Search Console handoff expectations are agreed.',
    ],
  },
  {
    key: 'map',
    label: 'Map / location embed',
    category: 'feature',
    pattern: /\b(?:google\s+maps?|interactive\s+map|embedded?\s+map|map\s+embed|location\s+map|directions?\s+embed)\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'Map pin points to the verified business address and opens directions on mobile.',
    ],
  },
  {
    key: 'reviews',
    label: 'Reviews / testimonials',
    category: 'feature',
    pattern: /\b(?:customer\s+)?(?:reviews?|testimonials?)\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'Only client-approved quotes and attributions are published.',
    ],
  },
  {
    key: 'faq',
    label: 'FAQ section',
    category: 'feature',
    pattern: /\b(?:faq|frequently\s+asked\s+questions?)\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'Accordion/FAQ answers are keyboard-accessible and match approved client copy.',
    ],
  },
  {
    key: 'social_links',
    label: 'Social media links / integration',
    category: 'feature',
    pattern:
      /\b(?:social\s+(?:media\s+)?(?:links?|icons?|integration|feed)|(?:instagram|facebook|linkedin|youtube|twitter|x)\s+(?:links?|icons?|feed|integration))\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'Each social link points to the client’s verified profile URL.',
    ],
  },
  {
    key: 'live_chat',
    label: 'Live chat / WhatsApp widget',
    category: 'feature',
    pattern: /\b(?:live\s+chat|chatbot|whatsapp\s+(?:button|widget|chat)|intercom|crisp)\b/i,
    defaultDeliverable: true,
    interpretations: [
      {
        id: 'chat-link',
        label: 'Direct chat / WhatsApp deep link',
        description: 'Opens WhatsApp or messenger with a pre-filled message.',
        decisionsRequired: ['Target phone/account', 'Operating hours note'],
      },
      {
        id: 'chat-widget',
        label: 'Third-party live chat widget',
        description: 'Embedded inbox widget requiring a provider account and staffing.',
        decisionsRequired: ['Widget provider', 'Offline message handling', 'Free vs paid tier'],
      },
    ],
    acceptanceSuggestions: [
      'Chat button/widget opens cleanly without blocking mobile navigation or CTAs.',
    ],
  },
  {
    key: 'multilingual',
    label: 'Multilingual support',
    category: 'functional',
    pattern: /\b(?:multi-?lingual|multiple\s+languages?|bilingual|translation\s+toggle|spanish\s+and\s+english|hindi\s+and\s+english)\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'Language switcher translates every agreed page using approved copy (who provides translations must be confirmed).',
    ],
  },
  {
    key: 'responsive',
    label: 'Mobile-responsive layout',
    category: 'non_functional',
    pattern: /\b(?:mobile[- ]?responsive|mobile[- ]?friendly|responsive\s+(?:design|layout|website)|works?\s+on\s+(?:mobile|phones?))\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'Pages render without horizontal overflow at 320px, 375px, 768px, 1024px, and 1440px.',
    ],
  },
  {
    key: 'accessibility',
    label: 'Accessibility compliance',
    category: 'non_functional',
    pattern: /\b(?:wcag(?:\s+2\.[012]\s*aa?)?|accessibility|accessible|a11y|screen[- ]reader)\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'Keyboard navigation, focus states, labels, and contrast checks pass with zero critical violations.',
    ],
  },
  {
    key: 'performance',
    label: 'Page speed / performance',
    category: 'non_functional',
    pattern: /\b(?:fast[- ]loading|page\s+speed|lighthouse(?:\s+\d+)?|core\s+web\s+vitals|performance\s+optim(?:ization|isation)|load(?:s)?\s+(?:fast|quickly|in\s+under\s+\d+))\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'Target metric (e.g., Lighthouse score or load time on mobile throttling) is agreed and measured before handoff.',
    ],
  },
  {
    key: 'security',
    label: 'Security / SSL / GDPR',
    category: 'non_functional',
    pattern: /\b(?:ssl|https|gdpr|cookie\s+banner|privacy\s+policy\s+page|security\s+headers?|captcha|spam\s+protection)\b/i,
    defaultDeliverable: true,
    acceptanceSuggestions: [
      'HTTPS, spam controls, or legal wording are verified using client-approved text.',
    ],
  },
  {
    key: 'cms_wordpress',
    label: 'WordPress platform',
    category: 'technical_constraint',
    pattern: /\bwordpress\b/i,
    defaultDeliverable: false,
    acceptanceSuggestions: ['Hosting compatibility, theme/plugin licensing, and admin credentials are confirmed.'],
  },
  {
    key: 'cms_shopify',
    label: 'Shopify platform',
    category: 'technical_constraint',
    pattern: /\bshopify\b/i,
    defaultDeliverable: false,
    acceptanceSuggestions: ['Store owner account, theme choice, and plan limits are confirmed.'],
  },
  {
    key: 'cms_webflow',
    label: 'Webflow platform',
    category: 'technical_constraint',
    pattern: /\bwebflow\b/i,
    defaultDeliverable: false,
    acceptanceSuggestions: ['Webflow workspace/hosting ownership and transfer process are confirmed.'],
  },
  {
    key: 'tech_react',
    label: 'React / Next.js stack',
    category: 'technical_constraint',
    pattern: /\b(?:react(?:\.js)?|next\.?js|typescript|vue(?:\.js)?|tailwind(?:\s+css)?)\b/i,
    defaultDeliverable: false,
    acceptanceSuggestions: ['Repository ownership, build pipeline, and hosting platform are agreed.'],
  },
  {
    key: 'hosting_domain',
    label: 'Hosting / domain setup',
    category: 'technical_constraint',
    pattern: /\b(?:existing\s+(?:domain|hosting)|custom\s+domain|deploy(?:ment)?\s+to\s+\w+|vercel|netlify|github\s+pages|cpanel|godaddy|namecheap)\b/i,
    defaultDeliverable: false,
    acceptanceSuggestions: ['Who owns the domain/hosting account and DNS cutover window are confirmed.'],
  },
];

export interface VagueTermDefinition {
  term: string;
  pattern: RegExp;
  question: string;
  reason: string;
}

export const VAGUE_TERMS: VagueTermDefinition[] = [
  {
    term: 'modern',
    pattern: /\bmodern\b/i,
    question:
      'What does "modern" look like to you — can you share 1–2 reference websites, color preferences, or typography style?',
    reason: '“Modern” is subjective and can mean minimal editorial, bold visual, or SaaS-style layouts.',
  },
  {
    term: 'simple',
    pattern: /\bsimple\b/i,
    question:
      'Which parts should stay minimal vs. full-featured so "simple" stays aligned with your goals?',
    reason: '“Simple” does not define exact page density, feature limits, or editing needs.',
  },
  {
    term: 'professional',
    pattern: /\bprofessional\b/i,
    question:
      'Are there existing brand guidelines or competitor websites that capture the "professional" tone you want?',
    reason: '“Professional” depends on audience, industry, colors, and photography quality.',
  },
  {
    term: 'premium',
    pattern: /\bpremium\b/i,
    question:
      'What specific visual or functional elements signal "premium" for your brand (animations, photography, typography, speed)?',
    reason: '“Premium” is subjective and directly impacts design effort and timeline.',
  },
  {
    term: 'user-friendly',
    pattern: /\buser[- ]friendly\b/i,
    question:
      'Which primary visitor actions must feel effortless on desktop and mobile (e.g., finding the menu, submitting a form)?',
    reason: '“User-friendly” needs concrete user journeys or usability checks to verify.',
  },
  {
    term: 'quickly',
    pattern: /\bquickly\b/i,
    question:
      'What specific target launch date or turnaround window do you mean by "quickly"?',
    reason: '“Quickly” does not specify an agreed calendar deadline or milestone schedule.',
  },
  {
    term: 'asap',
    pattern: /\basap\b|as\s+soon\s+as\s+possible/i,
    question:
      'Is there a hard calendar deadline driving "ASAP" (such as an event, campaign, or opening date)?',
    reason: '“ASAP” is urgent but ambiguous without a calendar date or launch driver.',
  },
  {
    term: 'soon',
    pattern: /\b(?:real\s+)?soon\b/i,
    question: 'What exact calendar date or week would you like to target instead of "soon"?',
    reason: '“Soon” is an unverified timeframe and cannot be scheduled reliably.',
  },
  {
    term: 'clean',
    pattern: /\bclean\s+(?:design|look|ui|layout|site|website)\b/i,
    question: 'Do you have 1–2 examples of the "clean" layout style you prefer?',
    reason: '“Clean” is open to different visual interpretations.',
  },
  {
    term: 'sleek',
    pattern: /\bsleek\b/i,
    question: 'Which visual traits or reference sites match the "sleek" style you envision?',
    reason: '“Sleek” is subjective without reference designs.',
  },
  {
    term: 'stunning',
    pattern: /\bstunning|amazing|awesome\s+(?:design|site|website)\b/i,
    question: 'What examples or brand references best represent the look you want to achieve?',
    reason: 'Subjective praise words cannot serve as objective acceptance criteria.',
  },
  {
    term: 'affordable',
    pattern: /\b(?:affordable|cheap|reasonable\s+budget|low\s+cost)\b/i,
    question: 'What numeric budget range do you have in mind for the initial release?',
    reason: 'Qualitative cost descriptions do not specify an agreed budget cap.',
  },
];

export const PAGE_NAME_KEYWORDS: ReadonlyArray<{ key: string; label: string; pattern: RegExp }> = [
  { key: 'home', label: 'Home', pattern: /\b(?:home(?:\s*page)?|homepage|landing\s+page)\b/i },
  { key: 'about', label: 'About', pattern: /\babout(?:\s+us)?(?:\s+page)?\b/i },
  { key: 'services', label: 'Services', pattern: /\bservices?(?:\s+page)?\b/i },
  { key: 'menu', label: 'Menu', pattern: /\bmenu\s+page\b/i },
  { key: 'contact', label: 'Contact', pattern: /\bcontact(?:\s+us)?\s+page\b/i },
  { key: 'pricing', label: 'Pricing', pattern: /\bpricing(?:\s+page)?\b/i },
  { key: 'blog', label: 'Blog', pattern: /\bblog\s+page\b/i },
  { key: 'faq', label: 'FAQ', pattern: /\bfaq\s+page\b/i },
  { key: 'gallery', label: 'Gallery', pattern: /\bgallery\s+page\b/i },
  { key: 'portfolio', label: 'Portfolio', pattern: /\bportfolio\s+page\b/i },
  { key: 'team', label: 'Team', pattern: /\bteam\s+page\b/i },
  { key: 'careers', label: 'Careers', pattern: /\bcareers?\s+page\b/i },
  { key: 'privacy', label: 'Privacy Policy', pattern: /\bprivacy(?:\s+policy)?\s+page\b/i },
  { key: 'terms', label: 'Terms', pattern: /\bterms(?:\s+of\s+service|\s+and\s+conditions)?\s+page\b/i },
];
