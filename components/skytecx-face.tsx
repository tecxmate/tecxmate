/**
 * VoiceTecx's icon is the face •‿• itself (Niko, 2026-12-22: "this is our icon, use it exactly … everywhere"; the
 * rounded-square app icon looked too much like another brand's). Drawn, not typed: as text, each device's font put the
 * mouth at a different height, and on iPhone it touched the pill's edge. Size both with a text size class.
 */
const EYES_AND_MOUTH = (
  <>
    <circle cx="32" cy="24" r="7.5" fill="currentColor" />
    <circle cx="76" cy="24" r="7.5" fill="currentColor" />
    <path d="M42 32.5 Q54 44 66 32.5" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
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
