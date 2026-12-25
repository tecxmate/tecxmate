"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

/**
 * A control in the top bar: as high as the bar and square, so it meets the edges of the screen (tecxmate/design,
 * BRAND.md). It keeps its size when pressed and only changes colour.
 */
export const BAR_CELL =
  "inline-flex h-12 min-w-12 shrink-0 items-center justify-center gap-2 text-base transition-colors hover:bg-[#ebebee] active:bg-foreground active:text-background dark:hover:bg-[#303030] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8c52ff]"

export function ThemeToggle() {
  // resolvedTheme is the theme actually applied — it collapses "system" to the
  // concrete "light"/"dark" the device is currently showing. Keying the icon
  // and the toggle direction off this (rather than `theme`, which is "system"
  // until the visitor picks one) means the button reflects what's on screen
  // and the first click flips to the opposite of what they actually see.
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === "dark"

  return (
    <button type="button" className={BAR_CELL} disabled={!mounted} onClick={() => setTheme(isDark ? "light" : "dark")}>
      {isDark || !mounted ? <Sun className="h-5 w-5" strokeWidth={1.75} /> : <Moon className="h-5 w-5" strokeWidth={1.75} />}
      <span className="sr-only">Toggle theme</span>
    </button>
  )
}
