import { Metadata } from 'next';

const defaultTitle = 'TerraLearn — Learn through stories';
const defaultDescription = 'TerraLearn makes environmental and developmental education engaging, accessible and relevant to young people through powerful stories and media.';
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
    title: title ? `${title} | ${siteName}` : defaultTitle,
    description: description || defaultDescription,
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
  };
}
