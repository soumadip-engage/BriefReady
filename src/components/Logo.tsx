interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
}

export function Logo({ size = 34, showWordmark = true, subtitle }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="br-logo-bg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4338CA" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="br-logo-chk" x1="29" y1="24" x2="49" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
        <path
          d="M12 10h34a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H24l-11 9.5a1.5 1.5 0 0 1-2.5-1.14V48A8 8 0 0 1 4 40V18a8 8 0 0 1 8-8Z"
          fill="url(#br-logo-bg)"
          transform="translate(2, 0)"
        />
        <path
          d="M19 17h18l7 7v17a2.5 2.5 0 0 1-2.5 2.5h-22.5A2.5 2.5 0 0 1 16.5 41V19.5A2.5 2.5 0 0 1 19 17Z"
          fill="#FFFFFF"
        />
        <path d="M37 17v5.5a1.5 1.5 0 0 0 1.5 1.5H44" fill="#DBEAFE" />
        <rect x="21" y="23.5" width="11" height="2.6" rx="1.3" fill="#CBD5E1" />
        <rect x="21" y="29" width="15" height="2.6" rx="1.3" fill="#CBD5E1" />
        <rect x="21" y="34.5" width="9" height="2.6" rx="1.3" fill="#94A3B8" />
        <circle
          cx="43.5"
          cy="40.5"
          r="10.5"
          fill="url(#br-logo-chk)"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <path
          d="M38.8 40.6l3.2 3.2 6.5-6.6"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span className="flex flex-col leading-tight">
          <span
            className="font-bold tracking-tight text-lg"
            style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}
          >
            Brief<span style={{ color: 'var(--brand-text)' }}>Ready</span>
          </span>
          {subtitle && (
            <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
