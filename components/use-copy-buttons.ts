"use client"

import { useEffect, type RefObject } from "react"

const WORDS = { en: { copy: "Copy", copied: "Copied" }, zh: { copy: "複製", copied: "已複製" } }

/**
 * How a prompt or a piece of code looks in lessons and posts. A prompt (a code block with no language) reads as text
 * and wraps; code (with a language, such as ```python) keeps its lines and scrolls sideways.
 */
export const CODE_BLOCKS =
  "prose-code:before:content-none prose-code:after:content-none prose-code:rounded prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:font-normal prose-code:text-foreground " +
  "[&_pre]:relative [&_pre]:my-5 [&_pre]:whitespace-pre-wrap [&_pre]:break-words [&_pre]:border [&_pre]:border-border [&_pre]:bg-muted [&_pre]:p-4 [&_pre]:pt-12 [&_pre]:text-[15px] [&_pre]:leading-relaxed [&_pre]:text-foreground [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code:not([class])]:font-sans " +
  "[&_pre_code[class]]:block [&_pre_code[class]]:overflow-x-auto [&_pre_code[class]]:whitespace-pre [&_pre_code[class]]:text-[13px]"

/** Puts a Copy button on every code block inside `box`; `html` is what the box shows, so new text gets new buttons. */
export function useCopyButtons(box: RefObject<HTMLElement | null>, html: string, lang: "en" | "zh") {
  useEffect(() => {
    const w = WORDS[lang]
    const buttons = [...(box.current?.querySelectorAll("pre") ?? [])].map((block) => {
      const button = document.createElement("button")
      button.type = "button"
      button.textContent = w.copy
      button.className = "absolute right-2 top-2 h-8 rounded-full border border-border bg-background px-3 font-sans text-xs font-medium text-foreground hover:border-primary hover:text-primary"
      button.onclick = async () => {
        try {
          await navigator.clipboard.writeText((block.querySelector("code")?.textContent ?? "").trimEnd())
          button.textContent = w.copied
          setTimeout(() => (button.textContent = w.copy), 2000)
        } catch {
          // no clipboard access: select the text, so a long press or Ctrl+C copies it
          getSelection()?.selectAllChildren(block.querySelector("code") ?? block)
        }
      }
      block.append(button)
      return button
    })
    return () => buttons.forEach((button) => button.remove())
  }, [box, html, lang])
}
