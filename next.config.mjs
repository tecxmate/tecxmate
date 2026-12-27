/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    // On Cloudflare Workers there is no Next.js image optimizer; serve images as they are.
    unoptimized: process.env.NEXT_BUILD_TARGET === 'cloudflare',
    // Enable Next.js image optimization for better performance
    formats: ['image/avif', 'image/webp'],
    // Remote images allowed; News images are our own (public/news), WordPress is gone (Niko, 2026-12-01)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'v0-exocar-experience.vercel.app',
      },
    ],
    // Optimize image caching and sizes
    minimumCacheTTL: 60,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // SEO and performance optimizations
  compress: true,
  poweredByHeader: false,
  // Careers lives on TECXWORK itself; the old /careers page is retired.
  async redirects() {
    return [
      // only News, Learn and the product pages have Chinese addresses (lib/local-path.ts)
      { source: '/zh', destination: '/', permanent: false },
      // tecxmate.com without www goes to www, on Cloudflare (Niko, 2026-12-23; it used to forward through Vercel).
      // The worker gets the bare domain from its route in wrangler.jsonc.
      {
        source: "/:path*",
        has: [{ type: "host", value: "tecxmate.com" }],
        destination: "https://www.tecxmate.com/:path*",
        permanent: false,
      },
      { source: "/support", destination: "/products/voicetecx/support", permanent: false },
      // Studies made with a product are Case Studies in Blogs; Research is for the models (Niko, 2026-12-28)
      { source: "/research/:study(cafe-zhongxiao|pharmacy-access|voicetecx-benchmark|voicetecx-taiwan-names)", destination: "/blog/:study", permanent: true },
      { source: "/careers", destination: "https://work.tecxmate.com", permanent: false },
      // TecxWork is off the site (Niko, 2026-12-23): its page and its old post go home
      { source: "/blog/introducing-tecxwork", destination: "/", permanent: false },
      { source: "/products/tecxwork", destination: "/", permanent: false },
      // DataTecx became CoreTecx's data layer (Niko, 2026-11-30); its old page now lives at CoreTecx's
      { source: "/products/datatecx", destination: "/products/coretecx", permanent: true },
      // eTecx was renamed Voltecx (Niko, 2026-12-01)
      { source: "/products/etecx", destination: "/products/voltecx", permanent: true },
      // TecxMap was renamed BizMap (Niko, 2026-12-15)
      { source: "/products/tecxmap", destination: "/products/bizmap", permanent: true },
      // The Mac app is VoiceTecx again (Niko, 2026-12-27); it was called SkyTecx from 2026-12-20, and Sky stays the name
      // of the face in the notch and the pill. The SkyTecx addresses keep working, permanently redirected. The pages are
      // listed by name because public/products/skytecx/ holds the page's pictures, which must not be redirected.
      { source: "/products/skytecx", destination: "/products/voicetecx", permanent: true },
      { source: "/zh/products/skytecx", destination: "/zh/products/voicetecx", permanent: true },
      // The specifications and the comparison are on the VoiceTecx page again (Niko, 2026-12-26)
      { source: "/products/:app(voicetecx|skytecx)/specs", destination: "/products/voicetecx#specs", permanent: false },
      { source: "/zh/products/:app(voicetecx|skytecx)/specs", destination: "/zh/products/voicetecx#specs", permanent: false },
      // No payment at launch: pricing is one short section on the VoiceTecx page, with the "Tell me when Premium opens"
      // box (Niko, 2026-12-22); the old pricing and founder sign-up pages go there.
      { source: "/products/:app(voicetecx|skytecx)/:page(pricing|early-bird)", destination: "/products/voicetecx#pricing", permanent: false },
      { source: "/zh/products/:app(voicetecx|skytecx)/:page(pricing|early-bird)", destination: "/zh/products/voicetecx#pricing", permanent: false },
      { source: "/products/skytecx/:page(support|whats-new|privacy|terms|refund|download)", destination: "/products/voicetecx/:page", permanent: true },
      { source: "/zh/products/skytecx/:page(support|whats-new|privacy|terms|refund)", destination: "/zh/products/voicetecx/:page", permanent: true },
    ]
  },
  reactStrictMode: true,
  // NOTE: no `webpack()` hook here. `npm run dev` uses `next dev --turbo`, and
  // Turbopack never calls that hook, so a watchOptions ignore list configured
  // there is silently dead. Keep the dev file tree small instead (.gitignore).
  // The assistant reads ASSISTANT.md at request time; tracing does not detect a
  // runtime path join, so include it explicitly or it is missing on Vercel.
  outputFileTracingIncludes: {
    "/api/chat": ["./ASSISTANT.md"],
  },
  // Exclude sub-projects from being processed
  experimental: {
    // Reduce bundle analysis overhead
    webpackBuildWorker: true,
    // Optimize package imports to reduce bundle size (especially for mobile)
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-accordion',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
    ],
  },
  // Baseline hardening headers. The CSP covers only what cannot break a page: no plugins, no <base> hijack, no
  // framing by other sites. It has no script-src: the site loads GTM, GA, and
  // Firebase from third-party origins, and a wrong CSP silently breaks those
  // rather than failing loudly, so it needs to be authored and tested
  // against the real script/connect origins rather than guessed.
  async headers() {
    return [
      {
        // /media and the admin sign-in pages set their own, stricter policies (app/media/[...path]/route.ts, lib/account-admin.ts)
        source: '/((?!media/|api/admin/session/).*)',
        headers: [{ key: 'Content-Security-Policy', value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'" }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
      // Nobody frames the admin or the editor. /cms/preview is framed by /cms itself.
      ...['/cms', '/admin/:path*', '/api/admin/:path*'].map((source) => ({ source, headers: [{ key: 'X-Frame-Options', value: 'DENY' }] })),
      // These answer differently to a signed-in admin.
      ...['/api/admin/:path*', '/api/vcards'].map((source) => ({ source, headers: [{ key: 'Cache-Control', value: 'private, no-store' }] })),
    ]
  },
}

export default nextConfig
