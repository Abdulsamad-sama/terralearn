import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { getPublishedHome } from "@/lib/repositories/payload-page.repository";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

export default async function Home() {
  const home = await getPublishedHome();
  if (home?.sections?.length) {
    return <PageSectionRenderer sections={home.sections} fallbackTitle="TerraLearn" />;
  }

  const settings = await getSiteSettings();
  const fallbackTitle = settings.siteName || "TerraLearn";
  console.warn("Home global has no sections. Rendering fallback title only.");
  return <PageSectionRenderer sections={[]} fallbackTitle={fallbackTitle} />;
}
