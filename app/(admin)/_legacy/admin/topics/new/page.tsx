import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TopicForm } from "@/components/admin/topic-form";

export default function NewTopicPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/topics" className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add New Topic</h1>
          <p className="text-gray-500 mt-1">Create a new category for content.</p>
        </div>
      </div>
      
      <TopicForm />
    </div>
  );
}
