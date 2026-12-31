import { MetadataRoute } from 'next'
import { env } from '@/lib/env'
import { getPublicCategories } from '@/lib/repositories/payload-category.repository'
import { getPublishedPages } from '@/lib/repositories/payload-page.repository'
import { getPublishedContent } from '@/lib/repositories/content.repository'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = env.NEXT_PUBLIC_SERVER_URL

  const staticRoutes = [
    '',
    '/about',
    '/book-a-demo',
    '/contact',
    '/courses',
    '/explore',
    '/get-involved',
    '/impact',
    '/partner-with-us',
    '/partners',
    '/privacy',
    '/terms',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }))

  try {
    const [videos, categories, pages] = await Promise.all([
      getPublishedContent(),
      getPublicCategories().catch(() => []),
      getPublishedPages(),
    ])

    const contentRoutes = videos.map((item) => ({
      url: `${baseUrl}/explore/${item.slug}`,
      lastModified: new Date(item.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }))

    const categoryRoutes = categories.map((category) => ({
      url: `${baseUrl}/categories/${category.slug}`,
      lastModified: new Date(category.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }))

    const pageRoutes = pages.map((page) => ({
      url: `${baseUrl}/${page.slug}`,
      lastModified: new Date(page.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }))

    const entries = [...staticRoutes, ...contentRoutes, ...categoryRoutes, ...pageRoutes]
    const seen = new Set<string>()
    return entries.filter((entry) => {
      if (seen.has(entry.url)) return false
      seen.add(entry.url)
      return true
    })
  } catch (error) {
    console.error("Error generating sitemap dynamic routes", error)
    return staticRoutes
  }
}
