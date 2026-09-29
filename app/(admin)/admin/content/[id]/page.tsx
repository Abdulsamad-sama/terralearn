import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ContentForm } from "@/components/admin/content-form";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function EditContentPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const content = await prisma.content.findUnique({
    where: { id: resolvedParams.id },
  });

  if (!content) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/content" className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Content</h1>
          <p className="text-gray-500 mt-1">Update story or video details.</p>
        </div>
      </div>
      
      <ContentForm initialData={content as any} contentId={content.id} />
    </div>
  );
}
