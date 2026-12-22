"use client"

import { useEffect, useState } from "react"
import { Check, Link2, Mail, Share } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { VOICETECX_WIN_ZIP } from "@/lib/product-specs"

const PAGE = "https://www.tecxmate.com/products/skytecx"
const BTN = "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-base font-semibold transition-colors"

/**
 * On a phone or tablet the Mac and Windows files are of no use, so every download button on the page opens this
 * instead: send the page to the computer (Niko, 2026-12-23). One listener covers the top bar, the hero and the last
 * section; on a computer it does nothing.
 */
export function SkyTecxPhoneDownload() {
  const { language } = useLanguage()
  const zh = language === "zh"
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [canShare, setCanShare] = useState(false)

  useEffect(() => {
    // An iPad says it is a Mac, but no Mac has a touch screen.
    const ua = navigator.userAgent
    const phone = /iPhone|iPad|iPod|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
    if (!phone) return
    setCanShare(typeof navigator.share === "function")
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.("a")?.getAttribute("href")
      if (href !== "/products/skytecx/download" && href !== VOICETECX_WIN_ZIP) return
      e.preventDefault()
      e.stopPropagation()
      setCopied(false)
      setOpen(true)
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PAGE)
      setCopied(true)
    } catch {
      window.prompt(zh ? "複製這個連結" : "Copy this link", PAGE)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="text-2xl">{zh ? "傳到你的電腦" : "Send it to your computer"}</DialogTitle>
          <DialogDescription className="text-base">
            {zh ? "SkyTecx 在 Mac 和 Windows 上使用。把連結傳過去，就能在電腦上下載。" : "SkyTecx runs on Mac and Windows. Send yourself the link and download it there."}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-2 flex flex-col gap-3">
          {canShare && (
            <button type="button" onClick={() => navigator.share({ title: "SkyTecx", url: PAGE }).catch(() => undefined)} className={`${BTN} bg-primary text-white hover:bg-primary/90`}>
              <Share className="h-4 w-4" aria-hidden="true" />
              {zh ? "分享連結" : "Share link"}
            </button>
          )}
          <a href={`mailto:?subject=SkyTecx&body=${encodeURIComponent(PAGE)}`} className={`${BTN} border border-border text-foreground hover:border-primary`}>
            <Mail className="h-4 w-4" aria-hidden="true" />
            {zh ? "寄給自己" : "Email it to myself"}
          </a>
          <button type="button" onClick={copy} className={`${BTN} border border-border text-foreground hover:border-primary`}>
            {copied ? <Check className="h-4 w-4 text-primary" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
            <span aria-live="polite">{copied ? (zh ? "已複製" : "Copied") : zh ? "複製連結" : "Copy link"}</span>
          </button>
          <button type="button" onClick={() => setOpen(false)} className="h-11 text-base font-medium text-muted-foreground hover:text-foreground">
            {zh ? "關閉" : "Close"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
