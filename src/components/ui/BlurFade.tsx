import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface BlurFadeProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Gentle entrance reveal wrapper using Motion.
 * Adapted concept from Magic UI BlurFade (MIT Licence); intentionally avoids
 * keeping off-screen sections blurred or hidden so full-page captures, printing,
 * and keyboard jumps always display crisp, immediately readable content.
 * Respects prefers-reduced-motion.
 */
export function BlurFade({ children, delay = 0, className = '' }: BlurFadeProps) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0.96, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
