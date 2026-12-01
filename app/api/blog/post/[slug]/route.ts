import { NextResponse } from "next/server"
import { wpGetPostBySlug } from "@/lib/wordpress"
import { isSectionEnabled, readContent } from "@/lib/site-content"

// ?lang=en|zh picks the post's language; it follows the site's language switch.
// This route used to answer an error with an invented "Sample Blog Post" on a placeholder cover; an error is now an
// error, and the page says the post could not be loaded.
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const content = await readContent({ revalidate: 60 })
    if (!isSectionEnabled(content, "blog")) {
      return NextResponse.json({ error: "Blog is disabled" }, { status: 404 })
    }

    const { slug } = await params
    const lang = new URL(request.url).searchParams.get("lang") ?? undefined
    const post = await wpGetPostBySlug(slug, lang)

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 })
    }

    return NextResponse.json(post)
  } catch (error) {
    console.error("API route error:", error)
    return NextResponse.json({ error: "Could not load the post" }, { status: 500 })
  }
}
