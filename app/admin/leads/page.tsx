"use client"

import { useEffect, useState } from "react"
import { AdminShell, useAdminContext } from "@/components/admin/admin-shell"

type Lead = {
  key: string
  receivedAt?: string
  name?: string
  company?: string
  email?: string
  phone?: string
  preferredContact?: string
  service?: string
  budget?: string
  timeline?: string
  language?: string
  details?: string
  error?: string
}

function LeadsList() {
  const { authedFetch } = useAdminContext()
  const [leads, setLeads] = useState<Lead[]>([])
  const [total, setTotal] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authedFetch("/api/admin/leads")
      .then(async (res) => {
        if (!res.ok) throw new Error(`Could not load requests (${res.status})`)
        const data = await res.json()
        setLeads(data.leads ?? [])
        setTotal(data.total ?? 0)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [authedFetch])

  if (loading) return <p className="text-sm text-muted-foreground">Loading…</p>
  if (error) return <p className="text-sm text-destructive">{error}</p>
  if (leads.length === 0) return <p className="text-sm text-muted-foreground">No requests yet.</p>

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {total} request{total === 1 ? "" : "s"} saved{total > leads.length ? `, newest ${leads.length} shown` : ""}.
      </p>
      {leads.map((l) => (
        <article key={l.key} className="rounded-lg border border-border bg-card p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-semibold">
              {l.name || "—"}
              {l.company ? <span className="font-normal text-muted-foreground"> · {l.company}</span> : null}
            </h2>
            <time className="text-xs text-muted-foreground">
              {l.receivedAt ? new Date(l.receivedAt).toLocaleString("en-GB", { timeZone: "Asia/Taipei" }) + " (Taipei)" : ""}
            </time>
          </div>
          <p className="mt-1 text-sm">
            {l.email ? <a className="text-primary" href={`mailto:${l.email}`}>{l.email}</a> : null}
            {l.email && l.phone ? " · " : null}
            {l.phone ? <a className="text-primary" href={`tel:${l.phone}`}>{l.phone}</a> : null}
            {l.preferredContact ? <span className="text-muted-foreground"> · prefers {l.preferredContact}</span> : null}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {[l.service, l.budget, l.timeline, l.language].filter(Boolean).join(" · ")}
          </p>
          {l.details ? <p className="mt-3 whitespace-pre-wrap text-sm">{l.details}</p> : null}
          {l.error ? <p className="mt-2 text-sm text-destructive">{l.error}</p> : null}
        </article>
      ))}
    </div>
  )
}

export default function LeadsPage() {
  return (
    <AdminShell title="Quote requests">
      <LeadsList />
    </AdminShell>
  )
}
