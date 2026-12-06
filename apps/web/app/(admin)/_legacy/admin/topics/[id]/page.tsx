import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TopicForm } from "@/components/admin/topic-form";
import { getTopicById } from "@/lib/repositories/topic.repository";
import { requireRole } from "@/lib/_legacy/auth-check";
import { notFound } from "next/navigation";

export default async function EditTopicPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN", "EDITOR");
  const { id } = await params;
  const topic = await getTopicById(id);

  if (!topic) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/topics" className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Topic</h1>
          <p className="text-gray-500 mt-1">
            Update <span className="font-medium">{topic.name}</span> and manage its videos.
          </p>
        </div>
      </div>

      <TopicForm initialData={topic} topicId={topic.id} />
    </div>
  );
}
