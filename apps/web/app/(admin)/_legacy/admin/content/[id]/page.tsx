import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { ContentForm } from "@/components/admin/content-form";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/_legacy/auth-check";
import { buttonVariants } from "@/components/ui/button-variants";

export default async function EditContentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN", "EDITOR");
  const { id } = await params;

  const [content, topics, authors] = await Promise.all([
    prisma.content.findUnique({
      where: { id },
      include: {
        topics: { select: { topicId: true } },
        cover: true,
        muxVideo: true,
        externalVideo: true,
      },
    }),
    prisma.topic.findMany({
      select: { id: true, name: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.teamMember.findMany({
      select: { id: true, name: true, roleTitle: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  if (!content) {
    notFound();
  }

  const initialData = {
    ...content,
    topicIds: content.topics.map((t) => t.topicId),
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/content"
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          aria-label="Back to content list"
        >
          <ArrowLeftIcon className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-heading font-bold text-ink">Edit Content</h1>
          <p className="text-xs text-muted mt-0.5">
            Update story or video details, topics, and media.
          </p>
        </div>
      </div>

      <ContentForm
        initialData={initialData}
        contentId={content.id}
        availableTopics={topics}
        availableAuthors={authors}
      />
    </div>
  );
}
