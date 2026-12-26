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

/** Compact inline outline shaker for any secondary loading state after opening curtains finish. */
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
        <g transform="translate(40 42)">
          <g className="hp-inline-shaker">
            <path d="M -11 -7 L -8 22 C -7.8 23.5, -6.8 24.5, -5.4 24.5 H 5.4 C 6.8 24.5, 7.8 23.5, 8 22 L 11 -7 Z" />
            <path d="M -11 -7 C -10.5 -12.5, -7.5 -15.5, -5 -16.5 H 5 C 7.5 -15.5, 10.5 -12.5, 11 -7" />
            <path d="M -5 -16.5 L -4.3 -22 C -4.1 -23, -3.4 -23.5, -2.3 -23.5 H 2.3 C 3.4 -23.5, 4.1 -23, 4.3 -22 L 5 -16.5" />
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
 * 1. Closed outline curtains with a shaking cocktail shaker outline ("Setting the bar…").
 * 2. Once app data finishes loading, the shaker tilts to pour a clean outline stream into a coupe glass.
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

      {/* Center Stage: Simple Outline Shaker → Pour → Coupe */}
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
                <path d="M 85 87 C 85 101, 97.5 109, 114 109 C 130.5 109, 143 101, 143 87 Z" />
              </clipPath>
            </defs>

            {/* Cocktail Shaker Outline (Cobbler) */}
            <g className="hp-shaker-rig" data-phase={phase}>
              {/* Tapered body */}
              <path d="M -16 -11 L -11.5 33 C -11.3 34.8, -10 36, -8.2 36 H 8.2 C 10 36, 11.3 34.8, 11.5 33 L 16 -11 Z" />
              {/* Domed strainer shoulder */}
              <path d="M -16 -11 C -15.5 -19, -11 -23, -7.5 -24 H 7.5 C 11 -23, 15.5 -19, 16 -11" />
              {/* Removable top cap */}
              <g className="hp-shaker-cap">
                <path d="M -7.5 -24 L -6.5 -32 C -6.3 -33.5, -5.2 -34.5, -3.5 -34.5 H 3.5 C 5.2 -34.5, 6.3 -33.5, 6.5 -32 L 7.5 -24" />
              </g>
            </g>

            {/* Single-Stroke Pour Stream Outline */}
            <path
              className="hp-pour-stream"
              data-active={isPouring}
              d="M 88 60 Q 112 63 114 93"
            />

            {/* Coupe Glass Outline + Rising Liquid Line */}
            <g className="hp-coupe-rig" data-phase={phase}>
              {/* Rising meniscus line clipped neatly to the coupe bowl */}
              <g clipPath="url(#hp-coupe-bowl-clip)">
                <path
                  className="hp-liquid-line"
                  data-active={isPouring || isParting}
                  d="M 82 92 Q 98 90.5 114 92 T 146 92"
                />
              </g>
              {/* Coupe bowl */}
              <path d="M 84 86 C 84 102, 97 110, 114 110 C 131 110, 144 102, 144 86 Z" />
              {/* Stem */}
              <path d="M 114 110 V 136" />
              {/* Foot */}
              <path d="M 98 136 H 130" />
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
