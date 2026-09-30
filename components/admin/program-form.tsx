"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveProgram } from "@/app/(admin)/admin/programs/actions";
import { toast } from "sonner";
import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp } from "lucide-react";

type Lesson = {
  id?: string;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  videoUrl: string | null;
  published: boolean;
  orderIndex: number;
};

export function ProgramForm({ initialData, programId }: { initialData?: any; programId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [lessons, setLessons] = useState<Lesson[]>(
    initialData?.lessons?.sort((a: Lesson, b: Lesson) => a.orderIndex - b.orderIndex) || []
  );

  const handleAddLesson = () => {
    setLessons([
      ...lessons,
      {
        title: "",
        slug: "",
        description: "",
        content: "",
        videoUrl: "",
        published: true,
        orderIndex: lessons.length,
      }
    ]);
  };

  const handleRemoveLesson = (index: number) => {
    setLessons(lessons.filter((_, i) => i !== index));
  };

  const handleLessonChange = (index: number, field: keyof Lesson, value: any) => {
    const updated = [...lessons];
    updated[index] = { ...updated[index], [field]: value };
    setLessons(updated);
  };

  const handleMoveLesson = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index > 0) {
      const updated = [...lessons];
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
      setLessons(updated);
    } else if (direction === 'down' && index < lessons.length - 1) {
      const updated = [...lessons];
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
      setLessons(updated);
    }
  };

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
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      type: formData.get("type") as string,
      description: formData.get("description") as string || null,
      imageUrl: formData.get("imageUrl") as string || null,
      status: formData.get("status") as string,
      price: formData.get("price") ? parseFloat(formData.get("price") as string) : null,
      currency: formData.get("currency") as string || null,
      lessons: lessons.map((l, index) => ({
        ...l,
        orderIndex: index,
        description: l.description || null,
        content: l.content || null,
        videoUrl: l.videoUrl || null,
      }))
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
    <form id="program-form" onSubmit={handleSubmit} className="space-y-8 max-w-6xl">
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Main Info and Lessons */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Course / Program Details</h2>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
              <input
                type="text"
                name="name"
                id="name"
                defaultValue={initialData?.name}
                required
                placeholder="e.g. Environmental Heroes"
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <p className="mt-1 text-xs text-gray-400">The official name shown on the website.</p>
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
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <p className="mt-1 text-xs text-gray-400">Lowercase, hyphens only.</p>
              </div>
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700">Type</label>
                <select
                  name="type"
                  id="type"
                  defaultValue={initialData?.type || "COURSE"}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="COURSE">Course</option>
                  <option value="EVENT">Event</option>
                </select>
                <p className="mt-1 text-xs text-gray-400">Determines classification.</p>
              </div>
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                id="description"
                defaultValue={initialData?.description || ""}
                rows={4}
                placeholder="e.g. A comprehensive program teaching young minds about environmental conservation..."
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <p className="mt-1 text-xs text-gray-400">What the program is about and who it is for.</p>
            </div>
            <div>
              <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700">Image URL</label>
              <div className="mt-1 flex items-center gap-3">
                <input
                  type="url"
                  name="imageUrl"
                  id="imageUrl"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <label className="cursor-pointer shrink-0 inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none">
                  {uploadingImage ? "Uploading..." : "Upload File"}
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploadingImage} />
                </label>
              </div>
              <p className="mt-1 text-xs text-gray-400">Cover or event image URL. You can upload an image or paste a direct URL.</p>
              {imageUrl && (
                <div className="mt-2">
                  <img src={imageUrl} alt="Preview" className="h-32 object-cover rounded-md border border-gray-200" />
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="text-lg font-semibold text-gray-900">Lessons & Curriculum</h2>
              <button
                type="button"
                onClick={handleAddLesson}
                className="flex items-center text-sm font-medium text-teal-600 hover:text-teal-700 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-md transition-colors"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Add Lesson
              </button>
            </div>
            
            {lessons.length === 0 && (
              <div className="text-center py-8 text-sm text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                No lessons added yet. Click "Add Lesson" to build your curriculum.
              </div>
            )}

            <div className="space-y-4">
              {lessons.map((lesson, index) => (
                <div key={index} className="border border-gray-200 rounded-lg bg-gray-50 p-4 relative group">
                  <div className="absolute top-4 right-4 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => handleMoveLesson(index, 'up')}
                      disabled={index === 0}
                      className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-30"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveLesson(index, 'down')}
                      disabled={index === lessons.length - 1}
                      className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-30"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveLesson(index)}
                      className="p-1 text-red-400 hover:text-red-600 ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="cursor-move p-2 -ml-2 text-gray-400 mr-2">
                      <GripVertical className="w-5 h-5" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="grid grid-cols-2 gap-4 pr-20">
                        <div>
                          <label className="block text-xs font-medium text-gray-700">Lesson Title</label>
                          <input
                            type="text"
                            required
                            value={lesson.title}
                            onChange={(e) => handleLessonChange(index, "title", e.target.value)}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500 bg-white"
                            placeholder="e.g. Welcome to the Program"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700">URL Slug</label>
                          <input
                            type="text"
                            required
                            value={lesson.slug}
                            onChange={(e) => handleLessonChange(index, "slug", e.target.value)}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500 bg-white"
                            placeholder="e.g. welcome"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-gray-700">Short Description</label>
                        <input
                          type="text"
                          value={lesson.description || ""}
                          onChange={(e) => handleLessonChange(index, "description", e.target.value)}
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500 bg-white"
                          placeholder="e.g. An introduction to what we will learn."
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700">Lesson Content</label>
                        <textarea
                          rows={3}
                          value={lesson.content || ""}
                          onChange={(e) => handleLessonChange(index, "content", e.target.value)}
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500 bg-white"
                          placeholder="Welcome to the Environmental Heroes program! We are excited..."
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 items-center">
                        <div>
                          <label className="block text-xs font-medium text-gray-700">Video URL (Optional)</label>
                          <input
                            type="url"
                            value={lesson.videoUrl || ""}
                            onChange={(e) => handleLessonChange(index, "videoUrl", e.target.value)}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500 bg-white"
                            placeholder="https://youtube.com/..."
                          />
                        </div>
                        <div className="pt-5">
                          <label className="flex items-center space-x-2 text-sm text-gray-700">
                            <input
                              type="checkbox"
                              checked={lesson.published}
                              onChange={(e) => handleLessonChange(index, "published", e.target.checked)}
                              className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                            />
                            <span>Publish this lesson</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Settings & Pricing */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Availability & Pricing</h2>
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
              <select
                name="status"
                id="status"
                defaultValue={initialData?.status || "COMING_SOON"}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
              >
                <option value="COMING_SOON">Coming Soon</option>
                <option value="OPEN">Open for Enrollment</option>
                <option value="CLOSED">Closed</option>
              </select>
              <p className="mt-1 text-xs text-gray-400">Controls the call-to-action shown on the program page.</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-700">Price</label>
                <input
                  type="number"
                  step="0.01"
                  name="price"
                  id="price"
                  defaultValue={initialData?.price ? Number(initialData.price) : ""}
                  placeholder="e.g. 5000"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <p className="mt-1 text-xs text-gray-400">Leave blank if free.</p>
              </div>
              <div>
                <label htmlFor="currency" className="block text-sm font-medium text-gray-700">Currency</label>
                <select
                  name="currency"
                  id="currency"
                  defaultValue={initialData?.currency || "NGN"}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="NGN">NGN (₦)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>
            
            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-500 disabled:opacity-50 font-medium text-sm transition-colors"
              >
                {loading ? "Saving..." : "Save Program & Lessons"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
