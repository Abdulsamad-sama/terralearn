"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveTeamMember } from "@/app/(admin)/_legacy/admin/team/actions";
import { UserCombobox } from "./user-combobox";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function TeamForm({ initialData, memberId }: { initialData?: { name?: string; roleTitle?: string | null; bio?: string | null; photoUrl?: string | null; socialUrl?: string | null; userId?: string | null; sortOrder?: number; published?: boolean }; memberId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState<string | null>(initialData?.userId || null);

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
      userId: userId,
      sortOrder: parseInt(formData.get("sortOrder") as string) || 0,
      published: formData.get("published") === "true",
    };

    const res = await saveTeamMember(data, memberId);
    if (!res.success) {
      setError(res.error || "Something went wrong.");
      toast.error("Failed to save team member", {
        description: res.error || "Something went wrong.",
      });
      setLoading(false);
    } else {
      toast.success("Team member saved successfully");
      router.push("/admin/team");
      router.refresh();
    }
  };

  return (
    <form id="team-form" onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Profile Details</h2>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
              <input
                type="text"
                name="name"
                id="name"
                defaultValue={initialData?.name || ""}
                required
                placeholder="e.g. Amina Yusuf"
                className="form-input mt-1"
              />
              <p className="mt-1 text-xs text-gray-400">The person&apos;s full name as it will appear on the website.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Linked System User</label>
              <UserCombobox value={userId} onChange={setUserId} />
              <p className="mt-1 text-xs text-gray-400">Optional. Link this profile to an existing registered user account.</p>
            </div>
            <div>
              <label htmlFor="roleTitle" className="block text-sm font-medium text-gray-700">Role / Title</label>
              <input
                type="text"
                name="roleTitle"
                id="roleTitle"
                defaultValue={initialData?.roleTitle || ""}
                placeholder="e.g. Co-Founder & Head of Content"
                className="form-input mt-1"
              />
              <p className="mt-1 text-xs text-gray-400">Their job title or role within TerraLearn.</p>
            </div>
            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-gray-700">Bio</label>
              <textarea
                name="bio"
                id="bio"
                defaultValue={initialData?.bio || ""}
                rows={5}
                placeholder="e.g. Amina is a passionate environmental educator with 8 years of experience working with youth organisations across West Africa. She leads TerraLearn's curriculum and storytelling strategy."
                className="form-input mt-1"
              />
              <p className="mt-1 text-xs text-gray-400">A 2–4 sentence professional bio. Focus on their expertise and connection to TerraLearn&apos;s mission.</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Media & Social</h2>
            <div>
              <label htmlFor="photoUrl" className="block text-sm font-medium text-gray-700">Photo URL</label>
              <input
                type="url"
                name="photoUrl"
                id="photoUrl"
                defaultValue={initialData?.photoUrl || ""}
                placeholder="https://cdn.example.com/team/amina-yusuf.jpg"
                className="form-input mt-1"
              />
              <p className="mt-1 text-xs text-gray-400">Full URL to a professional headshot. Recommended: 400×400px, square crop.</p>
            </div>
            <div>
              <label htmlFor="socialUrl" className="block text-sm font-medium text-gray-700">Social Link <span className="font-normal text-gray-400">(LinkedIn, X, etc.)</span></label>
              <input
                type="url"
                name="socialUrl"
                id="socialUrl"
                defaultValue={initialData?.socialUrl || ""}
                placeholder="https://www.linkedin.com/in/amina-yusuf"
                className="form-input mt-1"
              />
              <p className="mt-1 text-xs text-gray-400">One primary social or professional link for this person.</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Visibility & Order</h2>
            <div>
              <label htmlFor="sortOrder" className="block text-sm font-medium text-gray-700">Sort Order <span className="font-normal text-gray-400">(lower appears first)</span></label>
              <input
                type="number"
                name="sortOrder"
                id="sortOrder"
                defaultValue={initialData?.sortOrder ?? 0}
                placeholder="e.g. 1"
                className="form-input mt-1"
              />
              <p className="mt-1 text-xs text-gray-400">Enter 1 for first, 2 for second, etc. Profiles with the same number are sorted alphabetically.</p>
            </div>
            <div>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="published" value="true" defaultChecked={initialData?.published} className="rounded text-teal-600 focus:ring-teal-500" />
                <span className="text-sm font-medium text-gray-700">Publish profile on site</span>
              </label>
              <p className="mt-1 text-xs text-gray-400 ml-5">When checked, this person will appear on the About/Team page.</p>
            </div>
            
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
