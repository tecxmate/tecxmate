"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

/**
 * A side column that stays in view while the main column scrolls (Niko, 2026-12-29). It stops under the top bar; when it
 * is taller than the window, it first scrolls to its own end and stops there, so its last lines are never out of reach.
 * At the end of the main column it leaves with it. It is fixed to the window, as the contents of the research pages
 * are, because `position: sticky` shivers in Safari while scrolling (Niko, 2026-12-28). The parent must be as tall as
 * the main column: a grid cell is. Narrower than `from`, it is an ordinary block.
 */
export function SideColumn({ from = 1024, children }: { from?: number; children: ReactNode }) {
  const cell = useRef<HTMLDivElement>(null)
  const column = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<"page" | "fixed" | "end">("page")
  const [size, setSize] = useState({ width: 0, top: 0 })
  useEffect(() => {
    let raf = 0
    const look = () => {
      raf = 0
      const own = column.current, box = cell.current?.getBoundingClientRect()
      if (!own || !box) return
      const height = own.offsetHeight
      const top = Math.min(72, window.innerHeight - height - 24)
      setSize((was) => (was.width === box.width && was.top === top ? was : { width: box.width, top }))
      setAt(window.innerWidth < from || box.top >= top || box.height <= height ? "page" : box.bottom > top + height ? "fixed" : "end")
    }
    const soon = () => { if (!raf) raf = requestAnimationFrame(look) }
    look()
    const watch = new ResizeObserver(soon)
    if (cell.current) watch.observe(cell.current)
    if (column.current) watch.observe(column.current)
    window.addEventListener("scroll", soon, { passive: true })
    window.addEventListener("resize", soon)
    return () => { cancelAnimationFrame(raf); watch.disconnect(); window.removeEventListener("scroll", soon); window.removeEventListener("resize", soon) }
  }, [from])
  return (
    <div ref={cell} className="relative h-full">
      <div ref={column} style={at === "page" ? undefined : at === "fixed" ? { position: "fixed", top: size.top, width: size.width } : { position: "absolute", bottom: 0, width: "100%" }}>{children}</div>
    </div>
  )
}
