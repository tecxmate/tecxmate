import { siteUrl } from "@/lib/site-url"
import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  const baseUrl = siteUrl()
  
  return {
    name: 'TECXMATE',
    short_name: 'TECXMATE',
    description: 'TECXMATE builds frontier AI products and brings AI into companies.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6F3F1',
    theme_color: '#F6F3F1',
    icons: [
      {
        src: '/graphics/tecxmate-logo-cropped.png',
        sizes: 'any',
        type: 'image/png',
      },
      {
        src: '/favicon-192.png?v=3',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/favicon-512.png?v=3',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/apple-touch-icon.png?v=4',
        sizes: '180x180',
        type: 'image/png',
      }
    ],
    categories: ['business', 'technology', 'productivity'],
    lang: 'en',
    orientation: 'portrait',
  }
}

