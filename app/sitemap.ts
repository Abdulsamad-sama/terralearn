import { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.terralearn.org'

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
    const content = await prisma.content.findMany({
      where: { status: 'PUBLISHED' },
      select: { slug: true, updatedAt: true },
    })

    const contentRoutes = content.map((item) => ({
      url: `${baseUrl}/explore/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }))

    return [...staticRoutes, ...contentRoutes]
  } catch (error) {
    console.error("Error generating sitemap dynamic routes", error)
    return staticRoutes
  }
}
