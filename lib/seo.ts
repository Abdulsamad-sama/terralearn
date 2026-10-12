import { Metadata } from 'next';


const defaultUrl = 'https://terralearn.org';

interface MetadataOptions {
  title?: string;
  description?: string;
  image?: string;
  noIndex?: boolean;
  siteName?: string;
  defaultTitle?: string;
  defaultDescription?: string;
}

export function constructMetadata({
  title,
  description,
  image,
  noIndex = false,
  siteName = 'TerraLearn',
  defaultTitle = 'TerraLearn — Learn through stories',
  defaultDescription = 'TerraLearn makes environmental and developmental education engaging, accessible and relevant to young people through powerful stories and media.',
}: MetadataOptions = {}): Metadata {
  return {
    title: title ? {
      default: `${title} | ${siteName}`,
      template: `%s | ${siteName}`,
    } : {
      default: defaultTitle,
      template: `%s | ${siteName}`,
    },
    description: description || defaultDescription,
    keywords: [
      'TerraLearn',
      'Environmental Education',
      'Developmental Education',
      'African Storytelling',
      'Youth Education',
      'Nigeria',
      'Learn through stories'
    ],
    openGraph: {
      title: title ? `${title} | ${siteName}` : defaultTitle,
      description: description || defaultDescription,
      url: defaultUrl,
      siteName: siteName,
      images: [
        {
          url: image || '/og-image.png', // Placeholder OG image path
          width: 1200,
          height: 630,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: title ? `${title} | ${siteName}` : defaultTitle,
      description: description || defaultDescription,
      images: [image || '/og-image.png'],
    },
    robots: {
      index: !noIndex,
      follow: !noIndex,
    },
    metadataBase: new URL(defaultUrl),
    alternates: {
      canonical: defaultUrl,
    },
  };
}
