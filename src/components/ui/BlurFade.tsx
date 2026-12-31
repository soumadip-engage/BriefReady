import type { ReactNode } from 'react';

interface BlurFadeProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Gentle entrance reveal wrapper using a compositor transform.
 * Adapted concept from Magic UI BlurFade (MIT Licence); intentionally avoids
 * keeping off-screen sections blurred or hidden so full-page captures, printing,
 * and keyboard jumps always display crisp, immediately readable content.
 * Respects prefers-reduced-motion.
 */
export function BlurFade({ children, delay = 0, className = '' }: BlurFadeProps) {
  return (
    <div className={`br-panel-enter ${className}`} style={{ animationDelay: `${delay}s` }}>
      {children}
    </div>
  );
}
