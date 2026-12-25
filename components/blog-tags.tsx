"use client"

import Link from "@/components/local-link"
import { Tag } from "lucide-react"

interface BlogTagsProps {
  tags: string[]
}

export function BlogTags({ tags }: BlogTagsProps) {
  if (!tags || tags.length === 0) {
    return null
  }

  return (
    <div className="mt-8 pt-8 border-t border-border">
      <div className="flex items-center gap-2 mb-4">
        <Tag className="h-5 w-5 text-muted-foreground" />
        <h3 className="text-sm font-semibold text-foreground/80 uppercase tracking-wide">Tags</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Link
            key={tag}
            href={`/blog?tag=${encodeURIComponent(tag)}`}
            className="inline-flex items-center px-3 py-1.5 rounded-[8px] text-sm font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
          >
            {tag}
          </Link>
        ))}
      </div>
    </div>
  )
}

