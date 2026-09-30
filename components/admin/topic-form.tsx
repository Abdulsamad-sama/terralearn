"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveTopic } from "@/app/(admin)/admin/topics/actions";
import { Loader2 } from "lucide-react";

export function TopicForm({ initialData, topicId }: { initialData?: { name?: string; slug?: string; description?: string | null }; topicId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      description: formData.get("description") as string || null,
    };

    const res = await saveTopic(data, topicId);
    if (!res.success) {
      setError(res.error || "Something went wrong.");
      setLoading(false);
    } else {
      router.push("/admin/topics");
      router.refresh();
    }
  };

  return (
    <form id="topic-form" onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">Topic Name</label>
          <input
            type="text"
            name="name"
            id="name"
            defaultValue={initialData?.name}
            required
            placeholder="e.g. Climate Change"
            className="form-input mt-1"
          />
          <p className="mt-1 text-xs text-gray-400">A short, clear label. Examples: &quot;Biodiversity&quot;, &quot;Air Quality&quot;, &quot;Food Systems&quot;.</p>
        </div>
        <div>
          <label htmlFor="slug" className="block text-sm font-medium text-gray-700">URL Slug</label>
          <input
            type="text"
            name="slug"
            id="slug"
            defaultValue={initialData?.slug}
            required
            placeholder="e.g. climate-change"
            className="form-input mt-1"
          />
          <p className="mt-1 text-xs text-gray-400">Lowercase, hyphens only. Used to filter content: /explore?topic=<strong>your-slug</strong></p>
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            id="description"
            defaultValue={initialData?.description || ""}
            rows={4}
            placeholder="e.g. Content exploring the causes, effects, and solutions to climate change, with a focus on African communities and young people."
            className="form-input mt-1"
          />
          <p className="mt-1 text-xs text-gray-400">A sentence or two explaining what this topic covers. Shown on the topic filter page.</p>
        </div>
        
        <div className="pt-4 flex justify-end">
            <button
            type="submit"
            disabled={loading}
            className="flex justify-center items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Saving..." : "Save Topic"}
          </button>
        </div>
      </div>
    </form>
  );
}
