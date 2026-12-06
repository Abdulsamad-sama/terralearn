import { requireRole } from "@/lib/_legacy/auth-check";
import { getAllMedia } from "@/lib/repositories/media.repository";
import { MediaManager } from "./media-manager";
import type { MediaType } from "@prisma/client";

interface PageProps {
  searchParams: Promise<{
    search?: string;
    type?: string;
    page?: string;
  }>;
}

export const metadata = {
  title: "Media Library | TerraLearn CMS",
  description: "Manage images and documents for TerraLearn topics, programs, and articles.",
};

export default async function AdminMediaPage({ searchParams }: PageProps) {
  await requireRole("ADMIN", "EDITOR");

  const resolvedParams = await searchParams;
  const search = resolvedParams.search?.trim() || undefined;
  const page = Math.max(1, Number(resolvedParams.page) || 1);
  const typeParam = resolvedParams.type?.toUpperCase();
  const type: MediaType | undefined =
    typeParam === "IMAGE" || typeParam === "DOCUMENT" ? (typeParam as MediaType) : undefined;

  const { items, total, totalPages } = await getAllMedia({
    search,
    type,
    page,
    limit: 24,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Media Library</h1>
        <p className="mt-1 text-sm text-muted">
          Manage images and PDF documents stored securely in Cloudflare R2. Alt text is strictly enforced for images.
        </p>
      </div>

      <MediaManager
        items={items}
        total={total}
        page={page}
        totalPages={totalPages}
        currentType={type}
        currentSearch={search}
      />
    </div>
  );
}
