"use client"

import { usePathname } from "next/navigation"
import { FirebaseAnalytics } from "@/components/firebase-analytics"
import { GoogleAnalytics } from "@/components/google-analytics"
import { GoogleTagManager } from "./google-tag-manager"

/** Non-essential trackers. Each loads only after cookie consent, and none on the admin: a script there acts as the admin. */
export function Trackers() {
  if (/^\/(admin|cms)(\/|$)/.test(usePathname() ?? "")) return null
  return (
    <>
      <GoogleTagManager />
      <GoogleAnalytics />
      <FirebaseAnalytics />
    </>
  )
}
