import { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'
import { env } from '@/lib/env'
import { getPublicCategories } from '@/lib/repositories/payload-category.repository'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = env.NEXT_PUBLIC_SERVER_URL

  const staticRoutes = [
    '',
    '/about',
    '/contact',
    '/courses',
    '/explore',
    '/get-involved',
    '/impact',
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
    const [content, categories] = await Promise.all([
      prisma.content.findMany({
        where: { status: 'PUBLISHED' },
        select: { slug: true, updatedAt: true },
      }),
      getPublicCategories().catch(() => []),
    ])

    const contentRoutes = content.map((item) => ({
      url: `${baseUrl}/explore/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }))

    const categoryRoutes = categories.map((category) => ({
      url: `${baseUrl}/categories/${category.slug}`,
      lastModified: new Date(category.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }))

    return [...staticRoutes, ...contentRoutes, ...categoryRoutes]
  } catch (error) {
    console.error("Error generating sitemap dynamic routes", error)
    return staticRoutes
  }
}
