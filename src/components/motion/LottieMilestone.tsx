// src/components/motion/LottieMilestone.tsx
// dotLottie is reserved for semantic async milestones only (seal / scan / empty).
// Decorative: hidden from assistive tech; respects prefers-reduced-motion.
import type React from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

type MilestoneVariant = 'seal' | 'scan' | 'empty';

const LOTTIE_SOURCES: Record<MilestoneVariant, { src: string; loop: boolean; size: number }> = {
  seal: { src: '/lottie/verification-seal.lottie', loop: false, size: 44 },
  scan: { src: '/lottie/document-scan.lottie', loop: true, size: 56 },
  empty: { src: '/lottie/empty-radar.lottie', loop: true, size: 96 },
};

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const LottieMilestone: React.FC<{ variant: MilestoneVariant }> = ({ variant }) => {
  const config = LOTTIE_SOURCES[variant];
  return (
    <div style={{ width: config.size, height: config.size }} className="shrink-0" aria-hidden="true">
      <DotLottieReact
        src={config.src}
        autoplay={!prefersReducedMotion}
        loop={config.loop && !prefersReducedMotion}
      />
    </div>
  );
};
