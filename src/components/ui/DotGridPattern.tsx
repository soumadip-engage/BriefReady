import { useId } from 'react';

interface DotGridPatternProps {
  className?: string;
}

/**
 * Local architectural SVG dot pattern with radial fade.
 * Adapted concept from Magic UI DotPattern (MIT Licence).
 */
export function DotGridPattern({ className = '' }: DotGridPatternProps) {
  const patternId = useId();
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{
        maskImage: 'radial-gradient(ellipse 75% 65% at 50% 40%, #000 35%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 50% 40%, #000 35%, transparent 100%)',
      }}
    >
      <defs>
        <pattern id={patternId} width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.25" fill="currentColor" opacity="0.22" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}
