import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { ContentForm } from "@/components/admin/content-form";
import { requireRole } from "@/lib/_legacy/auth-check";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button-variants";

export default async function NewContentPage() {
  await requireRole("ADMIN", "EDITOR");

  const [topics, authors] = await Promise.all([
    prisma.topic.findMany({
      select: { id: true, name: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.teamMember.findMany({
      select: { id: true, name: true, roleTitle: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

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
          <h1 className="text-2xl font-heading font-bold text-ink">Add New Content</h1>
          <p className="text-xs text-muted mt-0.5">
            Create a new story or video entry.
          </p>
        </div>
      </div>

      <ContentForm availableTopics={topics} availableAuthors={authors} />
    </div>
  );
}
