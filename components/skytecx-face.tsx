/**
 * VoiceTecx's icon is the face •‿• itself (Niko, 2026-12-22: "this is our icon, use it exactly … everywhere"; the
 * rounded-square app icon looked too much like another brand's). Drawn, not typed: as text, each device's font put the
 * mouth at a different height, and on iPhone it touched the pill's edge. Size both with a text size class.
 */
const EYES_AND_MOUTH = (
  <>
    <circle cx="32" cy="24" r="7.5" fill="currentColor" />
    <circle cx="76" cy="24" r="7.5" fill="currentColor" />
    <path d="M41.31 35.26L42.39 36.17L43.49 37.01L44.72 37.84L45.72 38.44L46.85 39.03L48.15 39.60L49.15 39.96L50.33 40.30L51.70 40.57L52.70 40.69L53.90 40.75L55.30 40.69L56.49 40.54L57.49 40.34L58.85 39.96L60.01 39.54L61.15 39.03L62.28 38.44L63.28 37.84L64.40 37.08L65.61 36.17L66.69 35.26L67.92 34.10L68.27 33.55L68.39 33.25L68.50 32.61L68.49 32.28L68.35 31.64L68.05 31.06L67.84 30.81L67.34 30.39L66.75 30.11L66.43 30.04L65.78 30.01L65.46 30.06L64.84 30.28L64.56 30.45L62.44 32.30L61.54 32.98L60.65 33.59L59.78 34.11L58.92 34.56L58.07 34.93L57.24 35.23L56.42 35.46L55.61 35.62L54.80 35.72L54.00 35.75L53.20 35.72L52.39 35.62L51.58 35.46L50.76 35.23L49.93 34.93L49.08 34.56L48.22 34.11L47.35 33.59L46.46 32.98L44.65 31.54L43.69 30.66L43.16 30.28L42.54 30.06L42.22 30.01L41.57 30.04L41.25 30.11L40.66 30.39L40.16 30.81L39.78 31.34L39.65 31.64L39.51 32.28L39.54 32.93L39.73 33.55L39.89 33.84L40.31 34.34Z" fill="currentColor" />
  </>
)

/** The face alone, for a surface that is already dark. Inside another drawing, pass x, y, width and height. */
export function SkyFaceMark({ className = "h-[0.6em] w-auto", ...box }: { className?: string; x?: number; y?: number; width?: number; height?: number }) {
  return (
    <svg viewBox="24 16 60 25" className={className} aria-hidden="true" {...box}>
      {EYES_AND_MOUTH}
    </svg>
  )
}

/** The face on the app's dark pill, the same look as the pill at the top of the screen while it listens. */
export function SkyFace({ className = "", label }: { className?: string; label?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full bg-[#1c1530] leading-none text-white ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox="0 0 108 58" className="block h-[1.24em] w-[2.31em]" aria-hidden="true">
        {EYES_AND_MOUTH}
      </svg>
    </span>
  )
}
