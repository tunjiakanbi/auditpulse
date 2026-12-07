// src/components/motion/LottieMilestone.tsx
// dotLottie is reserved for semantic async milestones only (seal / scan / empty).
// Decorative: hidden from assistive tech; respects prefers-reduced-motion.
import { Suspense, lazy } from 'react';
import type React from 'react';

// Lazy-loaded so the player (and its WASM renderer) is only fetched at a real milestone.
// The WASM renderer is self-hosted (copied to /vendor by `npm run copy:wasm`)
// instead of being fetched from the unpkg / jsdelivr CDNs at runtime.
const DotLottieReact = lazy(() =>
  import('@lottiefiles/dotlottie-react').then((m) => {
    m.setWasmUrl('/vendor/dotlottie-player.wasm');
    return { default: m.DotLottieReact };
  })
);

type MilestoneVariant = 'seal' | 'scan' | 'empty';

// `speed` scales playback to the guide's timing. The seal source runs 8.0s
// (192 frames @ 24fps); the guide calls for a ~1.2s non-looping seal → 8 / 1.2.
const LOTTIE_SOURCES: Record<
  MilestoneVariant,
  { src: string; loop: boolean; size: number; speed: number }
> = {
  seal: { src: '/lottie/verification-seal.lottie', loop: false, size: 44, speed: 8 / 1.2 },
  scan: { src: '/lottie/document-scan.lottie', loop: true, size: 56, speed: 1 },
  empty: { src: '/lottie/empty-radar.lottie', loop: true, size: 96, speed: 1 },
};

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const LottieMilestone: React.FC<{ variant: MilestoneVariant }> = ({ variant }) => {
  const config = LOTTIE_SOURCES[variant];
  return (
    <div style={{ width: config.size, height: config.size }} className="shrink-0" aria-hidden="true">
      <Suspense fallback={null}>
        <DotLottieReact
          src={config.src}
          autoplay={!prefersReducedMotion}
          loop={config.loop && !prefersReducedMotion}
          speed={config.speed}
        />
      </Suspense>
    </div>
  );
};
