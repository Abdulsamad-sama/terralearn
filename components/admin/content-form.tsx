"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveContent } from "@/app/(admin)/admin/content/actions";
import { ContentInput } from "@/lib/validations/content";

export function ContentForm({ initialData, contentId }: { initialData?: Partial<ContentInput>; contentId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>, overrideStatus?: string) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data: any = {
      title: formData.get("title") as string,
      slug: formData.get("slug") as string,
      status: overrideStatus || (formData.get("status") as string) || "DRAFT",
      featured: formData.get("featured") === "true",
      excerpt: formData.get("excerpt") || null,
      description: formData.get("description") || null,
      thumbnailUrl: formData.get("thumbnailUrl") || null,
      videoUrl: formData.get("videoUrl") || null,
      seoTitle: formData.get("seoTitle") || null,
      seoDescription: formData.get("seoDescription") || null,
      ageMin: formData.get("ageMin") ? parseInt(formData.get("ageMin") as string, 10) : null,
      ageMax: formData.get("ageMax") ? parseInt(formData.get("ageMax") as string, 10) : null,
      durationSeconds: formData.get("durationSeconds") ? parseInt(formData.get("durationSeconds") as string, 10) : null,
    };

    const res = await saveContent(data, contentId);
    if (!res.success) {
      setError(res.error || "Something went wrong.");
      setLoading(false);
    } else {
      router.push("/admin/content");
      router.refresh();
    }
  };

  return (
    <form id="content-form" onSubmit={(e) => handleSubmit(e)} className="space-y-8">
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Info</h2>
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
              <input type="text" name="title" id="title" defaultValue={initialData?.title} required className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
            <div>
              <label htmlFor="slug" className="block text-sm font-medium text-gray-700">URL Slug</label>
              <input type="text" name="slug" id="slug" defaultValue={initialData?.slug} required className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
            <div>
              <label htmlFor="excerpt" className="block text-sm font-medium text-gray-700">Excerpt (Short Summary)</label>
              <textarea name="excerpt" id="excerpt" defaultValue={initialData?.excerpt || ""} rows={3} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">Full Description</label>
              <textarea name="description" id="description" defaultValue={initialData?.description || ""} rows={6} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Media & Video</h2>
            <div>
              <label htmlFor="thumbnailUrl" className="block text-sm font-medium text-gray-700">Thumbnail URL</label>
              <input type="url" name="thumbnailUrl" id="thumbnailUrl" defaultValue={initialData?.thumbnailUrl || ""} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
            <div>
              <label htmlFor="videoUrl" className="block text-sm font-medium text-gray-700">Video URL (Mux or external)</label>
              <input type="url" name="videoUrl" id="videoUrl" defaultValue={initialData?.videoUrl || ""} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="durationSeconds" className="block text-sm font-medium text-gray-700">Duration (Seconds)</label>
                <input type="number" name="durationSeconds" id="durationSeconds" defaultValue={initialData?.durationSeconds || ""} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Publishing</h2>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Current Status: <span className="font-bold text-gray-900">{initialData?.status || "NEW"}</span></label>
              <input type="hidden" name="status" value={initialData?.status || "DRAFT"} />
            </div>
            <div>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="featured" value="true" defaultChecked={initialData?.featured} className="rounded text-teal-600 focus:ring-teal-500" />
                <span className="text-sm font-medium text-gray-700">Featured Content</span>
              </label>
            </div>
            
            <div className="pt-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={(e) => {
                  const form = document.getElementById("content-form") as HTMLFormElement;
                  if (form.checkValidity()) handleSubmit(e as unknown as React.FormEvent<HTMLFormElement>, "DRAFT");
                  else form.reportValidity();
                }}
                disabled={loading}
                className="w-full bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 disabled:opacity-50 font-medium text-sm"
              >
                Save as Draft
              </button>
              <button
                type="button"
                onClick={(e) => {
                  const form = document.getElementById("content-form") as HTMLFormElement;
                  if (form.checkValidity()) handleSubmit(e as unknown as React.FormEvent<HTMLFormElement>, "READY_FOR_REVIEW");
                  else form.reportValidity();
                }}
                disabled={loading}
                className="w-full bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-500 disabled:opacity-50 font-medium text-sm"
              >
                Submit for Review
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Target Audience</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="ageMin" className="block text-sm font-medium text-gray-700">Min Age</label>
                <input type="number" name="ageMin" id="ageMin" defaultValue={initialData?.ageMin || ""} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
              </div>
              <div>
                <label htmlFor="ageMax" className="block text-sm font-medium text-gray-700">Max Age</label>
                <input type="number" name="ageMax" id="ageMax" defaultValue={initialData?.ageMax || ""} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">SEO Meta</h2>
            <div>
              <label htmlFor="seoTitle" className="block text-sm font-medium text-gray-700">SEO Title</label>
              <input type="text" name="seoTitle" id="seoTitle" defaultValue={initialData?.seoTitle || ""} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
            <div>
              <label htmlFor="seoDescription" className="block text-sm font-medium text-gray-700">SEO Description</label>
              <textarea name="seoDescription" id="seoDescription" defaultValue={initialData?.seoDescription || ""} rows={3} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
