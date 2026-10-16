import { getContentBySlug } from "@/lib/repositories/content.repository";
import { VideoModal } from "@/components/video-modal";

interface InterceptedSlugProps {
  params: Promise<{ slug: string }>;
}

/**
 * Intercepting route: renders a VideoModal overlay when navigating from
 * within the public site (soft navigation). On hard reload or direct visit
 * the full /explore/[slug] page renders instead.
 */
export default async function InterceptedVideoModal(props: InterceptedSlugProps) {
  const { slug } = await props.params;
  const content = await getContentBySlug(slug);

  // If content not found or unpublished, don't show modal — let the real page handle it
  if (!content || content._status !== "published") {
    return null;
  }

  return <VideoModal content={content} />;
}
