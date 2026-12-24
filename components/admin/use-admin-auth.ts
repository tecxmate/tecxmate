"use client"

import { useCallback, useEffect, useState } from "react"

const STORAGE_KEY = "tecxmate:admin-pw"

export type ProbeResult = { ok: true } | { ok: false; error: string }

async function session(password?: string): Promise<{ signedIn: boolean; ready: boolean }> {
  const res = await fetch("/api/admin/session", { cache: "no-store", headers: password ? { "x-admin-password": password } : {} }).catch(() => null)
  return res?.ok ? res.json() : { signedIn: false, ready: false }
}

/** Two ways in: a TECXMATE account (a cookie the page cannot read), or the shared password until it is retired. */
export function useAdminAuth() {
  const [password, setPassword] = useState("")
  const [authenticated, setAuthenticated] = useState(false)
  const [checking, setChecking] = useState(true)
  const [accountReady, setAccountReady] = useState(false)
  /** The session ended while someone was working. The page stays, so nothing typed is lost. */
  const [expired, setExpired] = useState(false)

  useEffect(() => {
    let live = true
    ;(async () => {
      const account = await session()
      if (!live) return
      setAccountReady(account.ready)
      if (account.signedIn) setAuthenticated(true)
      else {
        const stored = window.sessionStorage.getItem(STORAGE_KEY)
        if (stored && (await session(stored)).signedIn) {
          if (!live) return
          setPassword(stored)
          setAuthenticated(true)
        } else window.sessionStorage.removeItem(STORAGE_KEY)
      }
      if (live) setChecking(false)
    })()
    return () => {
      live = false
    }
  }, [])

  // Back from signing in again in the other window.
  useEffect(() => {
    if (!expired) return
    const check = () => session().then((account) => account.signedIn && setExpired(false))
    window.addEventListener("focus", check)
    return () => window.removeEventListener("focus", check)
  }, [expired])

  const login = useCallback(async (candidate: string): Promise<ProbeResult> => {
    if (!(await session(candidate)).signedIn) return { ok: false, error: "Invalid password" }
    window.sessionStorage.setItem(STORAGE_KEY, candidate)
    setPassword(candidate)
    setAuthenticated(true)
    return { ok: true }
  }, [])

  const logout = useCallback(async () => {
    window.sessionStorage.removeItem(STORAGE_KEY)
    await fetch("/api/admin/session/logout", { method: "POST" }).catch(() => null)
    setPassword("")
    setExpired(false)
    setAuthenticated(false)
  }, [])

  // The account's cookie goes along by itself; the password, when used, goes in a header.
  const authedFetch = useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}) => {
      const headers = new Headers(init.headers)
      if (password) headers.set("x-admin-password", password)
      const res = await fetch(input, { ...init, headers })
      if (res.status === 401) setExpired(true)
      return res
    },
    [password],
  )

  return { authenticated, checking, accountReady, expired, login, logout, authedFetch }
}
