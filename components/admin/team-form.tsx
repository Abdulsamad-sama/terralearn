"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveTeamMember } from "@/app/(admin)/admin/team/actions";

export function TeamForm({ initialData, memberId }: { initialData?: any; memberId?: string }) {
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
      roleTitle: formData.get("roleTitle") as string || null,
      bio: formData.get("bio") as string || null,
      photoUrl: formData.get("photoUrl") as string || null,
      socialUrl: formData.get("socialUrl") as string || null,
      sortOrder: parseInt(formData.get("sortOrder") as string) || 0,
      published: formData.get("published") === "true",
    };

    const res = await saveTeamMember(data, memberId);
    if (!res.success) {
      setError(res.error || "Something went wrong.");
      setLoading(false);
    } else {
      router.push("/admin/team");
      router.refresh();
    }
  };

  return (
    <form id="team-form" onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Profile Details</h2>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
              <input type="text" name="name" id="name" defaultValue={initialData?.name} required className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
            <div>
              <label htmlFor="roleTitle" className="block text-sm font-medium text-gray-700">Role / Title</label>
              <input type="text" name="roleTitle" id="roleTitle" defaultValue={initialData?.roleTitle} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-gray-700">Bio</label>
              <textarea name="bio" id="bio" defaultValue={initialData?.bio || ""} rows={5} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Media & Social</h2>
            <div>
              <label htmlFor="photoUrl" className="block text-sm font-medium text-gray-700">Photo URL</label>
              <input type="url" name="photoUrl" id="photoUrl" defaultValue={initialData?.photoUrl || ""} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
            <div>
              <label htmlFor="socialUrl" className="block text-sm font-medium text-gray-700">Social Link (LinkedIn, X, etc.)</label>
              <input type="url" name="socialUrl" id="socialUrl" defaultValue={initialData?.socialUrl || ""} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Visibility & Order</h2>
            <div>
              <label htmlFor="sortOrder" className="block text-sm font-medium text-gray-700">Sort Order (lower appears first)</label>
              <input type="number" name="sortOrder" id="sortOrder" defaultValue={initialData?.sortOrder ?? 0} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
            <div>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="published" value="true" defaultChecked={initialData?.published} className="rounded text-teal-600 focus:ring-teal-500" />
                <span className="text-sm font-medium text-gray-700">Publish profile on site</span>
              </label>
            </div>
            
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-500 disabled:opacity-50 font-medium text-sm"
              >
                {loading ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
