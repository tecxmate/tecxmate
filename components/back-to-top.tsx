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
      // always mounted, so it can fade; frosted, so the main button stays the only solid purple on the screen
      className={`fixed bottom-8 right-8 z-50 h-12 w-12 rounded-lg bg-white/80 p-0 text-[#1d1d1f] shadow-lg backdrop-blur-xl hover:bg-foreground hover:text-background dark:bg-[#1f1f1f]/85 dark:text-white dark:hover:bg-white dark:hover:text-[#1d1d1f] transition-[opacity,background-color] duration-300 ${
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

