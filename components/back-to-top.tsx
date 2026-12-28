"use client"

import { useState, useEffect } from "react"
import { ArrowUp } from "lucide-react"
import { Button } from "@/components/ui/button"

export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const toggleVisibility = () => {
      // Show button when page is scrolled down 300px
      if (window.pageYOffset > 300) {
        setIsVisible(true)
      } else {
        setIsVisible(false)
      }
    }

    window.addEventListener("scroll", toggleVisibility, { passive: true })

    return () => {
      window.removeEventListener("scroll", toggleVisibility)
    }
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  return (
    <Button
      onClick={scrollToTop}
      // Always mounted, so it can fade. One look on every background, light, dark or a photo (Niko, 2026-12-28): a mid grey
      // that is darker than white and lighter than black, with a thin light edge. Not purple: that is the main button's.
      className={`fixed bottom-8 right-8 z-50 h-12 w-12 rounded-lg bg-[#48484d]/85 p-0 text-white shadow-lg ring-1 ring-inset ring-white/25 backdrop-blur-xl hover:bg-[#6a6a70] hover:text-white transition-[opacity,background-color] duration-300 ${
        isVisible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      tabIndex={isVisible ? 0 : -1}
      aria-hidden={!isVisible}
      aria-label="Back to top"
    >
      <ArrowUp className="h-5 w-5" />
    </Button>
  )
}

