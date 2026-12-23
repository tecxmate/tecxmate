"use client"

import Link from "next/link"
import { forwardRef, type ComponentProps } from "react"
import { useLanguage } from "@/components/language-provider"
import { localPath } from "@/lib/local-path"

/** next/link that leads to News and Learn pages in the visitor's language (lib/local-path.ts). */
const LocalLink = forwardRef<HTMLAnchorElement, ComponentProps<typeof Link>>(function LocalLink({ href, ...props }, ref) {
  const { language } = useLanguage()
  return <Link ref={ref} href={typeof href === "string" ? localPath(href, language) : href} {...props} />
})

export default LocalLink
