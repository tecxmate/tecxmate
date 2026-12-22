/**
 * SkyTecx's icon is the face •‿• itself (Niko, 2026-12-22: "this is our icon, use it exactly … everywhere"; the
 * rounded-square app icon looked too much like another brand's). White characters on the app's dark pill, the same
 * look as the pill at the top of the screen while it listens. Size it with a text size class.
 */
export function SkyFace({ className = "", label }: { className?: string; label?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#1c1530] px-[0.45em] py-[0.12em] font-black leading-none tracking-tighter text-white ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      •‿•
    </span>
  )
}
