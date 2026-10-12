"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveContent } from "@/app/(admin)/admin/content/actions";
import { ContentInput } from "@/lib/validations/content";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function ContentForm({ initialData, contentId }: { initialData?: Partial<ContentInput>; contentId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [slugTouched, setSlugTouched] = useState(!!initialData?.slug);
  const [seoTitleTouched, setSeoTitleTouched] = useState(!!initialData?.seoTitle);
  const [seoDescTouched, setSeoDescTouched] = useState(!!initialData?.seoDescription);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>, overrideStatus?: string) => {
    e.preventDefault();
    setLoading(true);
    setLoadingAction(overrideStatus || "DRAFT");
    setError("");

    const form = document.getElementById("content-form") as HTMLFormElement;
    const formData = new FormData(form);
    const data = {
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
      toast.error("Failed to save content", {
        description: res.error || "Something went wrong.",
      });
      setLoading(false);
      setLoadingAction(null);
    } else {
      toast.success("Content saved successfully");
      router.push("/admin/content");
      router.refresh();
    }
  };

  return (
    <form id="content-form" onSubmit={(e) => handleSubmit(e)} className="space-y-8">
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Info</h2>
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
              <input
                type="text"
                name="title"
                id="title"
                defaultValue={initialData?.title}
                required
                placeholder="e.g. Why Climate Matters for Young Nigerians"
                className="form-input mt-1"
                onChange={(e) => {
                  const val = e.target.value;
                  if (!slugTouched) {
                    const slugInput = document.getElementById("slug") as HTMLInputElement;
                    if (slugInput) slugInput.value = val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
                  }
                  if (!seoTitleTouched) {
                    const seoInput = document.getElementById("seoTitle") as HTMLInputElement;
                    if (seoInput) seoInput.value = val;
                  }
                }}
              />
              <p className="mt-1 text-xs text-gray-400">The headline readers will see. Make it clear, specific, and engaging.</p>
            </div>
            <div>
              <label htmlFor="slug" className="block text-sm font-medium text-gray-700">URL Slug</label>
              <input
                type="text"
                name="slug"
                id="slug"
                defaultValue={initialData?.slug}
                required
                placeholder="e.g. why-climate-matters"
                className="form-input mt-1"
                onChange={() => setSlugTouched(true)}
              />
              <p className="mt-1 text-xs text-gray-400">Lowercase, hyphens only — no spaces or special characters. This becomes the page URL: /explore/<strong>your-slug</strong></p>
            </div>
            <div>
              <label htmlFor="excerpt" className="block text-sm font-medium text-gray-700">Excerpt <span className="font-normal text-gray-400">(Short Summary)</span></label>
              <textarea
                name="excerpt"
                id="excerpt"
                defaultValue={initialData?.excerpt || ""}
                rows={3}
                placeholder="e.g. A short, captivating summary shown on content cards — 1–2 sentences. Keep it under 160 characters."
                className="form-input mt-1"
                onChange={(e) => {
                  if (!seoDescTouched) {
                    const seoDescInput = document.getElementById("seoDescription") as HTMLTextAreaElement;
                    if (seoDescInput) seoDescInput.value = e.target.value.slice(0, 160);
                  }
                }}
              />
              <p className="mt-1 text-xs text-gray-400">Shown on content cards and search results. Aim for 1–2 punchy sentences.</p>
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">Full Description</label>
              <textarea
                name="description"
                id="description"
                defaultValue={initialData?.description || ""}
                rows={6}
                placeholder="e.g. A detailed description of the content, what learners will discover, and why it matters. This appears on the content detail page."
                className="form-input mt-1"
              />
              <p className="mt-1 text-xs text-gray-400">Full body shown on the content detail page. Can include context, learning outcomes, and more.</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Media & Video</h2>
            <div>
              <label htmlFor="thumbnailUrl" className="block text-sm font-medium text-gray-700">Thumbnail URL</label>
              <input
                type="url"
                name="thumbnailUrl"
                id="thumbnailUrl"
                defaultValue={initialData?.thumbnailUrl || ""}
                placeholder="https://cdn.example.com/images/why-climate-matters-thumb.jpg"
                className="form-input mt-1"
              />
              <p className="mt-1 text-xs text-gray-400">Full URL to a hosted image (CDN, Cloudinary, etc.). Recommended size: 1280×720px (16:9).</p>
            </div>
            <div>
              <label htmlFor="videoUrl" className="block text-sm font-medium text-gray-700">Video URL <span className="font-normal text-gray-400">(Mux or external)</span></label>
              <input
                type="url"
                name="videoUrl"
                id="videoUrl"
                defaultValue={initialData?.videoUrl || ""}
                placeholder="https://stream.mux.com/YOUR_PLAYBACK_ID.m3u8 — or a YouTube/Vimeo URL"
                className="form-input mt-1"
              />
              <p className="mt-1 text-xs text-gray-400">Paste the Mux streaming URL after uploading a video, or an external YouTube / Vimeo link.</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="durationSeconds" className="block text-sm font-medium text-gray-700">Duration <span className="font-normal text-gray-400">(Seconds)</span></label>
                <input
                  type="number"
                  name="durationSeconds"
                  id="durationSeconds"
                  defaultValue={initialData?.durationSeconds || ""}
                  placeholder="e.g. 420 = 7 minutes"
                  className="form-input mt-1"
                />
                <p className="mt-1 text-xs text-gray-400">Total video length in seconds. 60 = 1 min, 300 = 5 min.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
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
              <p className="mt-1 text-xs text-gray-400 ml-5">Featured content is highlighted on the home page and explore page.</p>
            </div>
            
            <div className="pt-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={(e) => {
                  const form = document.getElementById("content-form") as HTMLFormElement;
                  if (form.checkValidity()) handleSubmit(e, "DRAFT");
                  else form.reportValidity();
                }}
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
              >
                {loading && loadingAction === "DRAFT" && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading && loadingAction === "DRAFT" ? "Saving..." : "Save as Draft"}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  const form = document.getElementById("content-form") as HTMLFormElement;
                  if (form.checkValidity()) handleSubmit(e, "READY_FOR_REVIEW");
                  else form.reportValidity();
                }}
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
              >
                {loading && loadingAction === "READY_FOR_REVIEW" && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading && loadingAction === "READY_FOR_REVIEW" ? "Submitting..." : "Submit for Review"}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Target Audience</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="ageMin" className="block text-sm font-medium text-gray-700">Min Age</label>
                <input
                  type="number"
                  name="ageMin"
                  id="ageMin"
                  defaultValue={initialData?.ageMin || ""}
                  placeholder="e.g. 8"
                  className="form-input mt-1"
                />
              </div>
              <div>
                <label htmlFor="ageMax" className="block text-sm font-medium text-gray-700">Max Age</label>
                <input
                  type="number"
                  name="ageMax"
                  id="ageMax"
                  defaultValue={initialData?.ageMax || ""}
                  placeholder="e.g. 17"
                  className="form-input mt-1"
                />
              </div>
            </div>
            <p className="text-xs text-gray-400">Set the age range for this content (e.g. 8–17). Leave blank for all ages.</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">SEO Meta</h2>
            <div>
              <label htmlFor="seoTitle" className="block text-sm font-medium text-gray-700">SEO Title</label>
              <input
                type="text"
                name="seoTitle"
                id="seoTitle"
                defaultValue={initialData?.seoTitle || ""}
                placeholder="e.g. Why Climate Matters | TerraLearn"
                className="form-input mt-1"
                onChange={() => setSeoTitleTouched(true)}
              />
              <p className="mt-1 text-xs text-gray-400">Appears in browser tabs and search results. Max 60 characters. Leave blank to use the Title.</p>
            </div>
            <div>
              <label htmlFor="seoDescription" className="block text-sm font-medium text-gray-700">SEO Description</label>
              <textarea
                name="seoDescription"
                id="seoDescription"
                defaultValue={initialData?.seoDescription || ""}
                rows={3}
                placeholder="e.g. Discover why climate change affects Nigerian communities and what young people can do. A TerraLearn story."
                className="form-input mt-1"
                onChange={() => setSeoDescTouched(true)}
              />
              <p className="mt-1 text-xs text-gray-400">Shown in Google search previews. Max 160 characters. Leave blank to use the Excerpt.</p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
