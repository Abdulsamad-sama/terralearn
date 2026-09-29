"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveProgram } from "@/app/(admin)/admin/programs/actions";

export function ProgramForm({ initialData, programId }: { initialData?: any; programId?: string }) {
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
      status: formData.get("status") as string,
      price: formData.get("price") as string || null,
      currency: formData.get("currency") as string || null,
    };

    const res = await saveProgram(data, programId);
    if (!res.success) {
      setError(res.error || "Something went wrong.");
      setLoading(false);
    } else {
      router.push("/admin/programs");
      router.refresh();
    }
  };

  return (
    <form id="program-form" onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Info</h2>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Program Name</label>
              <input
                type="text"
                name="name"
                id="name"
                defaultValue={initialData?.name}
                required
                placeholder="e.g. TerraLearn Young Explorers Program"
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <p className="mt-1 text-xs text-gray-400">The official program name shown on the website.</p>
            </div>
            <div>
              <label htmlFor="slug" className="block text-sm font-medium text-gray-700">URL Slug</label>
              <input
                type="text"
                name="slug"
                id="slug"
                defaultValue={initialData?.slug}
                required
                placeholder="e.g. young-explorers"
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <p className="mt-1 text-xs text-gray-400">Lowercase, hyphens only. Becomes the program URL: /programs/<strong>your-slug</strong></p>
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                id="description"
                defaultValue={initialData?.description || ""}
                rows={4}
                placeholder="e.g. A structured program for ages 8–14 exploring biodiversity, climate, and sustainability through interactive storytelling."
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <p className="mt-1 text-xs text-gray-400">What the program is about, who it is for, and what participants will gain.</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Availability & Pricing</h2>
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
              <select
                name="status"
                id="status"
                defaultValue={initialData?.status || "COMING_SOON"}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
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
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <p className="mt-1 text-xs text-gray-400">Leave blank if free.</p>
              </div>
              <div>
                <label htmlFor="currency" className="block text-sm font-medium text-gray-700">Currency</label>
                <select
                  name="currency"
                  id="currency"
                  defaultValue={initialData?.currency || "NGN"}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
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
                className="w-full bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-500 disabled:opacity-50 font-medium text-sm"
              >
                {loading ? "Saving..." : "Save Program"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
