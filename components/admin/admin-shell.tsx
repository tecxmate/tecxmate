"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAdminAuth } from "./use-admin-auth"

type AuthedFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>
const AdminAuthContext = createContext<{ authedFetch: AuthedFetch } | null>(null)

export function useAdminContext() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error("useAdminContext must be used within AdminShell")
  return ctx
}

type NavItem = { href: string; label: string; ready: boolean }

const NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", ready: true },
  { href: "/admin/leads", label: "Quote requests", ready: true },
  { href: "/admin/visibility", label: "Visibility", ready: true },
  { href: "/admin/team", label: "Team", ready: true },
  { href: "/admin/services", label: "Services", ready: true },
  { href: "/admin/chatbot", label: "Chatbot", ready: true },
  { href: "/admin/about", label: "Hero & About", ready: true },
  { href: "/admin/company", label: "Company & Footer", ready: true },
  { href: "/admin/metadata", label: "Metadata (SEO)", ready: true },
]

const TOOLS: NavItem[] = [
  { href: "/admin/tecxbook", label: "Tecxbook", ready: true },
  { href: "/admin/vcards", label: "vCards", ready: true },
]

type Login = (pw: string) => Promise<{ ok: boolean; error?: string }>

function PasswordForm({ onLogin }: { onLogin: Login }) {
  const [value, setValue] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    const r = await onLogin(value)
    if (!r.ok) setError(r.error || "Login failed")
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <input
        type="password"
        aria-label="Admin password"
        autoComplete="current-password"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Password"
        className="w-full rounded-md border px-3 py-2 text-base sm:text-sm bg-background"
      />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={busy || !value}
        className="w-full rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
      >
        {busy ? "Signing in…" : "Sign in with the password"}
      </button>
    </form>
  )
}

function LoginGate({ accountReady, passwordOn, onLogin }: { accountReady: boolean; passwordOn: boolean; onLogin: Login }) {
  const pathname = usePathname()
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-sm rounded-lg border bg-card p-6 shadow-sm space-y-4">
        <h1 className="text-lg font-semibold">TECXMATE Admin</h1>
        {accountReady ? (
          <>
            {/* A plain link: the sign-in leaves this site and comes back. */}
            <a
              href={`/api/admin/session/login?back=${encodeURIComponent(pathname)}`}
              className="block w-full rounded-md bg-primary px-4 py-2.5 text-center text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Sign in with TECXMATE
            </a>
            {passwordOn && (
              <details className="text-sm">
                <summary className="cursor-pointer pb-3 text-muted-foreground">Use the admin password</summary>
                <PasswordForm onLogin={onLogin} />
              </details>
            )}
          </>
        ) : (
          <PasswordForm onLogin={onLogin} />
        )}
      </div>
    </div>
  )
}

export function AdminShell({ title, children }: { title: string; children: ReactNode }) {
  const { authenticated, checking, accountReady, passwordOn, expired, login, logout, authedFetch } = useAdminAuth()
  const pathname = usePathname()

  if (checking) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">Loading…</div>
  }

  if (!authenticated) {
    return <LoginGate accountReady={accountReady} passwordOn={passwordOn} onLogin={login} />
  }

  return (
    <div className="min-h-screen flex bg-muted/20">
      <aside className="w-56 shrink-0 border-r bg-card p-4 flex flex-col">
        <div className="px-2 pb-4">
          <Link href="/admin" className="font-semibold">
            TECXMATE Admin
          </Link>
        </div>
        <nav className="space-y-1 text-sm">
          <p className="px-2 pt-2 pb-1 text-xs uppercase tracking-wide text-muted-foreground">Content</p>
          {NAV.map((item) => {
            const active = pathname === item.href
            return item.ready ? (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-md px-2 py-1.5 ${active ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
              >
                {item.label}
              </Link>
            ) : (
              <span
                key={item.href}
                className="flex items-center justify-between rounded-md px-2 py-1.5 text-muted-foreground/60"
              >
                {item.label}
                <span className="text-[10px] uppercase">soon</span>
              </span>
            )
          })}
          <p className="px-2 pt-4 pb-1 text-xs uppercase tracking-wide text-muted-foreground">Tools</p>
          {TOOLS.map((item) => (
            <Link key={item.href} href={item.href} className="block rounded-md px-2 py-1.5 hover:bg-muted">
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          onClick={logout}
          className="mt-auto rounded-md border px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted"
        >
          Sign out
        </button>
      </aside>
      <main className="flex-1 p-6 lg:p-8">
        <h1 className="mb-6 text-xl font-semibold">{title}</h1>
        {expired && (
          <div role="alert" className="mb-6 rounded-md border border-primary bg-card px-4 py-3 text-sm">
            Your sign-in has ended. Your work is still on this page.{" "}
            {accountReady ? (
              <>
                <a href="/api/admin/session/login" target="_blank" rel="noopener" className="font-medium text-primary underline">
                  Sign in again
                </a>
                , then come back here and save.
              </>
            ) : (
              <div className="mt-3 max-w-sm">
                <PasswordForm onLogin={login} />
              </div>
            )}
          </div>
        )}
        <AdminAuthContext.Provider value={{ authedFetch }}>{children}</AdminAuthContext.Provider>
      </main>
    </div>
  )
}
