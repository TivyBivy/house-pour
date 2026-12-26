import { useEffect, useRef, useState } from 'react';

export type LoaderPhase = 'shaking' | 'pouring' | 'parting' | 'done';

const MIN_SHAKE_MS = 650;
const POUR_DURATION_MS = 1050;
const PART_DURATION_MS = 820;
const REDUCED_MOTION_EXIT_MS = 280;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Minimal single-stroke drapery outline for one half of the stage curtains. */
function CurtainHalfOutline({ side }: { side: 'left' | 'right' }) {
  const isLeft = side === 'left';
  return (
    <svg
      viewBox="0 0 100 200"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.15}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        color: 'var(--border-strong)',
        transform: isLeft ? undefined : 'scaleX(-1)',
      }}
    >
      {/* Top pleat header scallops hanging from the rod */}
      <path
        d="M 0 9 Q 8 13 16 9 Q 25 13 34 9 Q 43 13 52 9 Q 61 13 70 9 Q 79 13 88 9 Q 94 12 99.6 9"
        vectorEffect="non-scaling-stroke"
        strokeOpacity={0.75}
      />

      {/* Graceful vertical drapery fold outlines */}
      <path d="M 16 9 C 14 64, 18 130, 14 194" vectorEffect="non-scaling-stroke" strokeOpacity={0.45} />
      <path d="M 34 9 C 31 68, 36 132, 32 195" vectorEffect="non-scaling-stroke" strokeOpacity={0.55} />
      <path d="M 52 9 C 49 70, 54 134, 50 194" vectorEffect="non-scaling-stroke" strokeOpacity={0.5} />
      <path d="M 70 9 C 68 70, 72 134, 68 195" vectorEffect="non-scaling-stroke" strokeOpacity={0.55} />
      <path d="M 88 9 C 86 72, 89 134, 86 194" vectorEffect="non-scaling-stroke" strokeOpacity={0.6} />

      {/* Fine inner meeting edge */}
      <path
        d="M 99.6 9 V 195"
        vectorEffect="non-scaling-stroke"
        strokeOpacity={0.65}
      />

      {/* Delicate scalloped bottom hem outline */}
      <path
        d="M 0 194 Q 7 197 14 194 Q 23 191 32 195 Q 41 198 50 194 Q 59 191 68 195 Q 77 198 86 194 Q 93 192 99.6 195"
        vectorEffect="non-scaling-stroke"
        strokeOpacity={0.7}
      />
    </svg>
  );
}

/** Compact inline outline Boston shaker for any secondary loading state after opening curtains finish. */
export function InlineShakerLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 text-center"
    >
      <svg
        viewBox="0 0 80 80"
        className="h-16 w-16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.35}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        style={{ color: 'var(--accent)' }}
      >
        <g transform="translate(40 40)">
          <g className="hp-inline-shaker">
            {/* Large bottom tin */}
            <path d="M -11.5 -1 L -7.8 25 C -7.6 25.8, -7 26.5, -6 26.5 H 6 C 7 26.5, 7.6 25.8, 7.8 25 L 11.5 -1 Z" />
            {/* Nested small top tin (classic Boston seal) */}
            <g transform="rotate(3 0 -1)">
              <path d="M -9.8 -1 L -6.8 -21.5 C -6.6 -22.3, -6 -23, -5.2 -23 H 5.2 C 6 -23, 6.6 -22.3, 6.8 -21.5 L 9.8 -1" />
            </g>
          </g>
        </g>
      </svg>
      <p className="font-display text-xl" style={{ color: 'var(--text-secondary)' }}>
        Setting the bar…
      </p>
    </div>
  );
}

interface BarCurtainLoaderProps {
  loading: boolean;
}

/**
 * Full-screen theatrical outline curtain reveal:
 * 1. Closed outline curtains with a shaking two-piece Boston shaker outline ("Setting the bar…").
 * 2. Once app data finishes loading, the Boston tins separate: the large tin tilts to pour into
 *    a coupe glass while the smaller tin sets upright beside it.
 * 3. After the pour finishes, both curtains pull apart to left and right to reveal the live app, then unmount.
 */
export function BarCurtainLoader({ loading }: BarCurtainLoaderProps) {
  const [phase, setPhase] = useState<LoaderPhase>('shaking');
  const mountTimeRef = useRef<number>(typeof performance !== 'undefined' ? performance.now() : Date.now());

  useEffect(() => {
    if (phase !== 'shaking' || loading) return;

    if (prefersReducedMotion()) {
      const id = window.setTimeout(() => setPhase('parting'), 0);
      return () => window.clearTimeout(id);
    }

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const remaining = Math.max(0, MIN_SHAKE_MS - (now - mountTimeRef.current));
    const id = window.setTimeout(() => setPhase('pouring'), remaining);
    return () => window.clearTimeout(id);
  }, [loading, phase]);

  useEffect(() => {
    if (phase !== 'pouring') return;
    const id = window.setTimeout(() => setPhase('parting'), POUR_DURATION_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'parting') return;
    const duration = prefersReducedMotion() ? REDUCED_MOTION_EXIT_MS : PART_DURATION_MS;
    const id = window.setTimeout(() => setPhase('done'), duration);
    return () => window.clearTimeout(id);
  }, [phase]);

  if (phase === 'done') {
    return null;
  }

  const isParting = phase === 'parting';
  const isPouring = phase === 'pouring';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={isPouring ? 'Pouring your drink' : 'Setting the bar'}
      className={`fixed inset-0 z-50 overflow-hidden ${isParting ? 'pointer-events-none' : ''}`}
    >
      {/* Left & Right Outline Curtains */}
      <div className="absolute inset-0 flex">
        <div
          className="hp-curtain-panel hp-curtain-left h-full w-1/2"
          data-parting={isParting}
        >
          <CurtainHalfOutline side="left" />
        </div>
        <div
          className="hp-curtain-panel hp-curtain-right h-full w-1/2"
          data-parting={isParting}
        >
          <CurtainHalfOutline side="right" />
        </div>
      </div>

      {/* Top Curtain Rod Outline */}
      <svg
        viewBox="0 0 1000 18"
        preserveAspectRatio="none"
        aria-hidden="true"
        data-parting={isParting}
        className="hp-curtain-rod pointer-events-none absolute inset-x-0 top-0 h-4 w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.35}
        style={{ color: 'var(--accent)' }}
      >
        <line x1="0" y1="6" x2="1000" y2="6" vectorEffect="non-scaling-stroke" />
      </svg>

      {/* Center Stage: Simple Outline Boston Shaker → Pour (with both tins) → Coupe */}
      <div
        data-parting={isParting}
        className="hp-loader-stage relative flex h-full w-full flex-col items-center justify-center px-6 text-center"
      >
        <div
          className="flex flex-col items-center justify-center rounded-full px-10 py-8"
          style={{
            background:
              'radial-gradient(ellipse 68% 65% at 50% 50%, var(--bg-canvas) 54%, transparent 100%)',
          }}
        >
          <svg
            viewBox="0 0 180 150"
            className="h-44 w-52 sm:h-48 sm:w-56"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.45}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ color: 'var(--accent)' }}
          >
            <defs>
              <clipPath id="hp-coupe-bowl-clip">
                <path d="M 93 87 C 93 101, 105.5 109, 122 109 C 138.5 109, 151 101, 151 87 Z" />
              </clipPath>
            </defs>

            {/* Two-Piece Boston Shaker Assembly */}
            <g className="hp-boston-shake" data-phase={phase}>
              {/* Large Tin (28 oz — tilts to pour) */}
              <g className="hp-tin-large" data-phase={phase}>
                {/* Tapered tin body */}
                <path d="M -17 -2 L -11.5 36.2 C -11.3 37.3, -10.4 38, -9.2 38 H 9.2 C 10.4 38, 11.3 37.3, 11.5 36.2 L 17 -2" />
                {/* Sealed rim line (visible when shaking) */}
                <path className="hp-tin-rim-sealed" data-phase={phase} d="M -18 -2 H 18" />
                {/* Open mouth rim outline (visible when cracked open to pour) */}
                <ellipse
                  className="hp-tin-rim-open"
                  data-phase={phase}
                  cx="0"
                  cy="-2"
                  rx="17"
                  ry="3"
                />
              </g>

              {/* Smaller Cheater Tin (18 oz — separates & rests upright beside the coupe while pouring) */}
              <g className="hp-tin-small" data-phase={phase}>
                {/* Tapered smaller tin body */}
                <path d="M -14.8 -2 L -10.2 -32.2 C -10 -33.3, -9.1 -34, -8 -34 H 8 C 9.1 -34, 10 -33.3, 10.2 -32.2 L 14.8 -2" />
                {/* Open mouth rim outline (visible once set down beside the glass) */}
                <ellipse
                  className="hp-tin-rim-open"
                  data-phase={phase}
                  cx="0"
                  cy="-2"
                  rx="14.8"
                  ry="2.6"
                />
              </g>
            </g>

            {/* Single-Stroke Pour Stream Outline */}
            <path
              className="hp-pour-stream"
              data-active={isPouring}
              d="M 90 64 Q 118 66 122 93"
            />

            {/* Coupe Glass Outline + Rising Liquid Line */}
            <g className="hp-coupe-rig" data-phase={phase}>
              {/* Rising meniscus line clipped neatly to the coupe bowl */}
              <g clipPath="url(#hp-coupe-bowl-clip)">
                <path
                  className="hp-liquid-line"
                  data-active={isPouring || isParting}
                  d="M 90 92 Q 106 90.5 122 92 T 154 92"
                />
              </g>
              {/* Coupe bowl */}
              <path d="M 92 86 C 92 102, 105 110, 122 110 C 139 110, 152 102, 152 86 Z" />
              {/* Stem */}
              <path d="M 122 110 V 136" />
              {/* Foot */}
              <path d="M 106 136 H 138" />
            </g>
          </svg>

          <p
            className="font-display mt-1 text-xl tracking-tight"
            style={{ color: 'var(--text-secondary)' }}
          >
            Setting the bar…
          </p>
        </div>
      </div>
    </div>
  );
}
