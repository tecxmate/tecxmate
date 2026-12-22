import { siteUrl } from "@/lib/site-url"
import { PRIVACY_POLICY } from "@/lib/site-legal"
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import ReactMarkdown, { type Components } from 'react-markdown'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

const baseUrl = siteUrl()

export const metadata: Metadata = {
  title: { absolute: 'Privacy Policy | TECXMATE' },
  description: 'Read our privacy policy to understand how TECXMATE collects, uses, and protects your personal information.',
  alternates: {
    canonical: `${baseUrl}/privacy-policy`,
  },
  openGraph: {
    title: 'Privacy Policy | TECXMATE',
    description: 'Read our privacy policy to understand how TECXMATE collects, uses, and protects your personal information.',
    url: `${baseUrl}/privacy-policy`,
    type: 'website',
    images: [{ url: `${baseUrl}/graphics/tecxmate-share.png`, width: 1200, height: 630 }],
  },
}

// heading text to anchor id; the same for the markdown source line and the rendered heading
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const textOf = (node: ReactNode): string => (Array.isArray(node) ? node.map(textOf).join('') : String(node ?? ''))

// title and date first, then the numbered sections, so the phone contents list can sit between them
const firstSection = PRIVACY_POLICY.indexOf('\n## ')
const intro = PRIVACY_POLICY.slice(0, firstSection)
const sections = PRIVACY_POLICY.slice(firstSection)
const headings = Array.from(sections.matchAll(/^## (.+)$/gm), (m) => m[1].trim())

const components: Components = {
  h1: ({ children }) => <h1 className="text-4xl font-bold mb-6 text-foreground">{children}</h1>,
  h2: ({ children }) => (
    <h2 id={slug(textOf(children))} className="scroll-mt-24 text-2xl font-semibold mt-8 mb-4 text-foreground">
      {children}
    </h2>
  ),
  h3: ({ children }) => <h3 className="text-xl font-semibold mt-6 mb-3 text-foreground">{children}</h3>,
  p: ({ children }) => <p className="mb-4 text-base text-foreground/85 leading-relaxed">{children}</p>,
  a: ({ children, href }) => (
    <a href={href} className="text-primary underline underline-offset-2">
      {children}
    </a>
  ),
  ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-2 text-foreground/85">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-2 text-foreground/85">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
}

function Contents() {
  return (
    <ul className="m-0 list-none space-y-2 p-0 text-sm">
      {headings.map((heading) => (
        <li key={heading} className="m-0 p-0">
          <a href={`#${slug(heading)}`} className="font-normal text-muted-foreground no-underline hover:text-foreground">
            {heading}
          </a>
        </li>
      ))}
    </ul>
  )
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container px-4 md:px-6 max-w-6xl py-20 md:py-24">
        <div className="lg:grid lg:grid-cols-[minmax(0,68ch)_220px] lg:justify-center lg:gap-12">
          <article className="prose dark:prose-invert mx-auto w-full max-w-[68ch] text-base">
            <ReactMarkdown components={components}>{intro}</ReactMarkdown>
            <details className="not-prose mb-6 rounded-lg border border-border px-4 py-3 lg:hidden">
              <summary className="cursor-pointer text-sm font-semibold text-foreground">On this page</summary>
              <div className="mt-3">
                <Contents />
              </div>
            </details>
            <ReactMarkdown components={components}>{sections}</ReactMarkdown>
          </article>
          <aside className="hidden lg:block">
            <nav aria-label="On this page" className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
              <p className="mb-3 text-sm font-semibold text-foreground">On this page</p>
              <Contents />
            </nav>
          </aside>
        </div>
      </div>
      <Footer />
    </div>
  )
}
