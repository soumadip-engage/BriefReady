import type { ReactNode } from 'react';

interface BorderBeamFrameProps {
  children: ReactNode;
  className?: string;
}

/**
 * Subtle indigo → violet → mint travelling border frame for the landing hero showcase.
 * Adapted concept from Magic UI BorderBeam (MIT Licence); automatically pauses under
 * prefers-reduced-motion: reduce.
 */
export function BorderBeamFrame({ children, className = '' }: BorderBeamFrameProps) {
  return (
    <div
      className={`relative rounded-[1.35rem] p-[1.5px] overflow-hidden ${className}`}
      style={{ backgroundColor: 'var(--border-subtle)', boxShadow: 'var(--shadow-elevated)' }}
    >
      <div className="br-border-beam-ring pointer-events-none" aria-hidden="true" />
      <div
        className="relative z-10 rounded-[1.25rem] overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        {children}
      </div>
    </div>
  );
}
