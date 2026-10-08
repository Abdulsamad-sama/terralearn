"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveProgram } from "@/app/(admin)/admin/programs/actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

type ProgramData = {
  title?: string;
  slug?: string;
  description?: string | null;
  targetAudience?: string | null;
  launchText?: string | null;
  imageUrl?: string | null;
  published?: boolean;
  type?: string;
};

export function ProgramForm({ initialData, programId }: { initialData?: ProgramData; programId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || "");

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload/image", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();
      setImageUrl(data.url);
      toast.success("Image uploaded successfully!");
    } catch {
      toast.error("Failed to upload image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      slug: formData.get("slug") as string,
      type: formData.get("type") as string,
      description: formData.get("description") as string || null,
      targetAudience: formData.get("targetAudience") as string || null,
      launchText: formData.get("launchText") as string || null,
      imageUrl: imageUrl || null,
      published: formData.get("published") === "on",
    };

    const res = await saveProgram(data, programId);
    if (!res.success) {
      setError(res.error || "Something went wrong.");
      toast.error("Failed to save program", {
        description: res.error || "Something went wrong.",
      });
      setLoading(false);
    } else {
      toast.success("Program saved successfully");
      router.push("/admin/programs");
      router.refresh();
    }
  };

  return (
    <form id="program-form" onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Program Details</h2>
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
          <input
            type="text"
            name="title"
            id="title"
            defaultValue={initialData?.title}
            required
            placeholder="e.g. Environmental Heroes"
            className="form-input mt-1"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="slug" className="block text-sm font-medium text-gray-700">URL Slug</label>
            <input
              type="text"
              name="slug"
              id="slug"
              defaultValue={initialData?.slug}
              required
              placeholder="e.g. environmental-heroes"
              className="form-input mt-1"
            />
          </div>
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700">Type</label>
            <select
              name="type"
              id="type"
              defaultValue={initialData?.type || "COURSE"}
              className="form-input mt-1"
            >
              <option value="COURSE">Course</option>
              <option value="EVENT">Event</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="targetAudience" className="block text-sm font-medium text-gray-700">Target Audience</label>
            <input
              type="text"
              name="targetAudience"
              id="targetAudience"
              defaultValue={initialData?.targetAudience || ""}
              placeholder="e.g. Ages 8-14"
              className="form-input mt-1"
            />
          </div>
          <div>
            <label htmlFor="launchText" className="block text-sm font-medium text-gray-700">Launch Status / Badge Text</label>
            <input
              type="text"
              name="launchText"
              id="launchText"
              defaultValue={initialData?.launchText || ""}
              placeholder="e.g. Coming Q3 2026"
              className="form-input mt-1"
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            id="description"
            defaultValue={initialData?.description || ""}
            rows={4}
            placeholder="What the program is about..."
            className="form-input mt-1"
          />
        </div>

        <div>
          <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700">Cover Image</label>
          <div className="mt-1 flex items-center gap-3">
            <input
              type="url"
              name="imageUrl"
              id="imageUrl"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="form-input"
            />
            <label className="cursor-pointer shrink-0 inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none">
              {uploadingImage ? "Uploading..." : "Upload File"}
              <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploadingImage} />
            </label>
          </div>
          {imageUrl && (
            <div className="mt-2">
              <img src={imageUrl} alt="Preview" className="h-32 object-cover rounded-md border border-gray-200" /> {/* eslint-disable-line @next/next/no-img-element */}
            </div>
          )}
        </div>

        <div className="pt-2">
          <label className="flex items-center space-x-2 text-sm text-gray-700">
            <input
              type="checkbox"
              name="published"
              defaultChecked={initialData?.published ?? false}
              className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
            />
            <span className="font-medium">Publish this program</span>
          </label>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex justify-center items-center gap-2 bg-teal-600 text-white px-6 py-2.5 rounded-md hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm transition-colors"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Saving..." : "Save Program"}
          </button>
        </div>
      </div>
    </form>
  );
}
