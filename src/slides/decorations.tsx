import type { CSSProperties } from "react";

// Hand-drawn marks shared by the scrapbook templates. All drawn in code: no image generation.

export const TAPE_CLIP =
  "polygon(3% 0%,97% 0%,100% 20%,97% 40%,100% 60%,97% 80%,100% 100%,3% 100%,0% 80%,3% 60%,0% 40%,3% 20%)";

export function Tape({ color, style }: { color: string; style: CSSProperties }) {
  return (
    <div
      aria-hidden
      style={{ position: "absolute", background: color, clipPath: TAPE_CLIP, ...style }}
    />
  );
}

export function Star({
  size,
  color,
  style,
}: {
  size: number;
  color: string;
  style: CSSProperties;
}) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ position: "absolute", ...style }}
    >
      <path
        d="M50 6 L60 38 L94 40 L66 58 L77 92 L50 71 L23 92 L34 58 L6 40 L40 38 Z"
        stroke={color}
        strokeWidth={5}
        fill="none"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sparkle({
  size,
  color,
  style,
}: {
  size: number;
  color: string;
  style: CSSProperties;
}) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 40 40"
      style={{ position: "absolute", ...style }}
    >
      <path
        d="M20 3 V37 M3 20 H37 M8 8 L32 32 M32 8 L8 32"
        stroke={color}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Squiggle({
  width,
  height = 18,
  color,
  style,
}: {
  width: number | string;
  height?: number | string;
  color: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 150 18"
      preserveAspectRatio="none"
      style={{ width, height, ...style }}
    >
      <path
        d="M4 12 C 40 4, 90 16, 146 7"
        stroke={color}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Paper grain over the whole slide. */
export function Grain({ width, height }: { width: number; height: number }) {
  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        opacity: 0.55,
        mixBlendMode: "multiply",
        pointerEvents: "none",
      }}
    >
      <filter id="slide-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves={2}
          stitchTiles="stitch"
        />
        <feColorMatrix values="0 0 0 0 0.29  0 0 0 0 0.2  0 0 0 0 0.25  0 0 0 0.2 0" />
      </filter>
      <rect width={width} height={height} filter="url(#slide-grain)" />
    </svg>
  );
}

const STAR_PATH = "M50 6 L60 38 L94 40 L66 58 L77 92 L50 71 L23 92 L34 58 L6 40 L40 38 Z";

/** A star rating out of five, halves included, as chosen by the user. */
export function Rating({
  value,
  size,
  color,
  empty,
  style,
}: {
  value: number;
  size: number;
  color: string;
  empty: string;
  style?: CSSProperties;
}) {
  return (
    <div aria-hidden style={{ display: "flex", gap: size * 0.14, ...style }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 100 100">
            <defs>
              <clipPath id={`star-${i}`}>
                <rect width={fill * 100} height={100} />
              </clipPath>
            </defs>
            <path d={STAR_PATH} fill={empty} strokeLinejoin="round" />
            <path d={STAR_PATH} fill={color} clipPath={`url(#star-${i})`} />
          </svg>
        );
      })}
    </div>
  );
}
