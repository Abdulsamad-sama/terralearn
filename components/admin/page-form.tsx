"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { savePage } from "@/app/(admin)/admin/pages/actions";
import { toast } from "sonner";

type PageInput = {
  title: string;
  slug: string;
  body: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  published: boolean;
};

export function PageForm({ initialData, pageId }: { initialData?: Partial<PageInput>; pageId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data: PageInput = {
      title: formData.get("title") as string,
      slug: formData.get("slug") as string,
      body: formData.get("body") as string || null,
      seoTitle: formData.get("seoTitle") as string || null,
      seoDescription: formData.get("seoDescription") as string || null,
      published: formData.get("published") === "true",
    };

    const res = await savePage(data, pageId);
    if (!res.success) {
      setError(res.error || "Something went wrong.");
      toast.error("Failed to save page", {
        description: res.error || "Something went wrong.",
      });
      setLoading(false);
    } else {
      toast.success("Page saved successfully");
      router.push("/admin/pages");
      router.refresh();
    }
  };

  return (
    <form id="page-form" onSubmit={handleSubmit} className="space-y-8">
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Info</h2>
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">Page Title</label>
              <input
                type="text"
                name="title"
                id="title"
                defaultValue={initialData?.title}
                required
                placeholder="e.g. About TerraLearn"
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <p className="mt-1 text-xs text-gray-400">The page&apos;s main heading shown to visitors.</p>
            </div>
            <div>
              <label htmlFor="slug" className="block text-sm font-medium text-gray-700">URL Slug <span className="font-normal text-gray-400">(e.g., about-us)</span></label>
              <input
                type="text"
                name="slug"
                id="slug"
                defaultValue={initialData?.slug}
                required
                placeholder="e.g. about-us"
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <p className="mt-1 text-xs text-gray-400">Lowercase, hyphens only. Becomes the page URL: /pages/<strong>your-slug</strong>. Cannot be changed after publishing.</p>
            </div>
            <div>
              <label htmlFor="body" className="block text-sm font-medium text-gray-700">Page Content <span className="font-normal text-gray-400">(Markdown / HTML)</span></label>
              <textarea
                name="body"
                id="body"
                defaultValue={initialData?.body || ""}
                rows={12}
                placeholder={"# About TerraLearn\n\nTerraLearn is an environmental education platform...\n\n## Our Mission\n\nWe believe every young person deserves...\n\nYou can use **bold**, *italic*, and [links](https://example.com)."}
                className="mt-1 block w-full font-mono text-sm rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <p className="mt-1 text-xs text-gray-400">Supports Markdown formatting: # for headings, **bold**, *italic*, - for bullet lists.</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Publishing</h2>
            <div>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="published" value="true" defaultChecked={initialData?.published} className="rounded text-teal-600 focus:ring-teal-500" />
                <span className="text-sm font-medium text-gray-700">Publish to live site</span>
              </label>
              <p className="mt-1 text-xs text-gray-400 ml-5">When checked, this page will be visible to the public.</p>
            </div>
            
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-500 disabled:opacity-50 font-medium text-sm"
              >
                {loading ? "Saving..." : "Save Page"}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">SEO Meta</h2>
            <div>
              <label htmlFor="seoTitle" className="block text-sm font-medium text-gray-700">SEO Title</label>
              <input
                type="text"
                name="seoTitle"
                id="seoTitle"
                defaultValue={initialData?.seoTitle || ""}
                placeholder="e.g. About Us | TerraLearn"
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <p className="mt-1 text-xs text-gray-400">Shown in browser tabs and Google results. Max 60 characters.</p>
            </div>
            <div>
              <label htmlFor="seoDescription" className="block text-sm font-medium text-gray-700">SEO Description</label>
              <textarea
                name="seoDescription"
                id="seoDescription"
                defaultValue={initialData?.seoDescription || ""}
                rows={3}
                placeholder="e.g. Learn about TerraLearn's mission to make environmental education accessible to young Nigerians through storytelling."
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <p className="mt-1 text-xs text-gray-400">The snippet shown in Google search results. Max 160 characters.</p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
