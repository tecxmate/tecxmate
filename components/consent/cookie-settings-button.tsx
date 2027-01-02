"use client"

import { useConsent } from "@/components/consent/consent-provider"

/** Opens the cookie choices again, for pages with their own footer. */
export function CookieSettingsButton({ label, className }: { label: string; className?: string }) {
  const { openSettings } = useConsent()
  return <button type="button" onClick={openSettings} className={className}>{label}</button>
}
