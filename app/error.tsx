'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
    // A page left open across a deploy asks for an old build's file, which is gone: reload once to get the new build
    // (Chrome: ChunkLoadError; Safari: "Importing a module script failed"; Firefox: "error loading dynamically imported
    // module"). At most once a minute, so a real outage never reloads in a loop.
    const stale = /ChunkLoadError|Loading (CSS )?chunk|dynamically imported module|Importing a module script failed/i.test(`${error?.name} ${error?.message}`)
    try {
      const last = Number(sessionStorage.getItem("tecxmate:reloaded") || 0)
      if (stale && Date.now() - last > 60_000) {
        sessionStorage.setItem("tecxmate:reloaded", String(Date.now()))
        window.location.reload()
      }
    } catch {}
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-alt-black mb-4">Something went wrong!</h1>
        <p className="text-alt-gray-500 mb-8 max-w-md">
          We encountered an unexpected error. Please try again or contact us if the problem persists.
        </p>
        <div className="flex gap-4 justify-center">
          <Button
            onClick={reset}
            className="bg-primary hover:bg-primary/90 text-white"
          >
            Try again
          </Button>
          <Button
            variant="outline"
            onClick={() => window.location.href = '/'}
            className="border-alt-gray-200 hover:border-primary hover:text-primary"
          >
            Go home
          </Button>
        </div>
      </div>
    </div>
  )
}
