/**
 * Plays a silent film without a tap, and keeps at it (Niko, 2026-12-27: on an iPhone the films "don't play and pause on
 * their own"). Safari can turn a start down, or drop it while the film is still loading; one try is not enough. So we
 * try again when more of the film has arrived, and at the person's next touch, which Safari always accepts.
 * Returns a function that pauses the film and stops trying.
 */
export function keepPlaying(v: HTMLVideoElement) {
  let on = true
  // React sets `muted` as a property only, and Safari looks at the attribute as well
  v.muted = true
  v.defaultMuted = true
  v.setAttribute("muted", "")
  v.setAttribute("playsinline", "")
  const go = () => { if (on && v.paused) v.play().catch(() => {}) }
  const media = ["loadeddata", "canplay", "canplaythrough", "seeked"] as const
  const person = ["touchend", "pointerup", "click", "keydown"] as const
  for (const e of media) v.addEventListener(e, go)
  for (const e of person) window.addEventListener(e, go, { passive: true })
  document.addEventListener("visibilitychange", go)
  if (v.readyState === 0) v.load()
  go()
  return () => {
    on = false
    for (const e of media) v.removeEventListener(e, go)
    for (const e of person) window.removeEventListener(e, go)
    document.removeEventListener("visibilitychange", go)
    v.pause()
  }
}
