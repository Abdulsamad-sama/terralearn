import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageForm } from "@/components/admin/page-form";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function EditPagePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const page = await prisma.page.findUnique({
    where: { id: resolvedParams.id },
  });

  if (!page) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/pages" className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Page</h1>
          <p className="text-gray-500 mt-1">Update dynamic page details.</p>
        </div>
      </div>
      
      <PageForm initialData={page as any} pageId={page.id} />
    </div>
  );
}
