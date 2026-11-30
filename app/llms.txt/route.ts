import { llmsText } from "@/lib/voicetecx-facts"

// For AI assistants (llmstxt.org): what VoiceTecx is, in Traditional Chinese first. Built from lib/voicetecx-facts.ts.
export const dynamic = "force-static"

export function GET() {
  return new Response(llmsText(false), { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
