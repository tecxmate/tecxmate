import { NextResponse } from "next/server"
import { readContent } from "@/lib/site-content"

export const dynamic = "force-dynamic"

/** What the public pages need. The chatbot's prompt and knowledge are for the admin (/api/admin/content). */
export async function GET() {
  const { chatbot: _chatbot, ...content } = await readContent()
  return NextResponse.json(content)
}
