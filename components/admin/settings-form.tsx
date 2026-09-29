"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveSettings } from "@/app/(admin)/admin/settings/actions";
import { Save } from "lucide-react";

export function SettingsForm({ initialData }: { initialData: Record<string, string> }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    const formData = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    formData.forEach((value, key) => {
      data[key] = value as string;
    });

    const res = await saveSettings(data);
    if (!res.success) {
      setError(res.error || "Something went wrong.");
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
      router.refresh();
      
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  return (
    <form id="settings-form" onSubmit={handleSubmit} className="space-y-8 max-w-4xl pb-12">
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">{error}</div>}
      {success && <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm">Settings saved successfully!</div>}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-500 disabled:opacity-50 text-sm font-medium transition-colors"
        >
          <Save className="w-4 h-4" />
          {loading ? "Saving..." : "Save All Settings"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Site Settings */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900">Site</h2>
            <p className="text-sm text-gray-500">Global site configuration and branding.</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Site Name</label>
                <input type="text" name="siteName" defaultValue={initialData?.siteName || "TerraLearn"} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Default SEO Title</label>
                <input type="text" name="defaultSeoTitle" defaultValue={initialData?.defaultSeoTitle || "TerraLearn - Environmental Education"} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Default SEO Description</label>
              <textarea name="defaultSeoDesc" defaultValue={initialData?.defaultSeoDesc || ""} rows={2} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Logo URL</label>
              <input type="url" name="logoUrl" defaultValue={initialData?.logoUrl || "/logo-transparent.png"} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
          </div>
        </div>

        {/* Email Settings */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900">Email</h2>
            <p className="text-sm text-gray-500">Sender addresses and notifications.</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Support Email (Reply-to)</label>
                <input type="email" name="supportEmail" defaultValue={initialData?.supportEmail || "support@terralearn.org"} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">System Sender (From)</label>
                <input type="email" name="systemEmail" defaultValue={initialData?.systemEmail || "noreply@apply.terralearn.org"} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Admin Notification Email (For new inquiries, etc.)</label>
              <input type="email" name="adminNotificationEmail" defaultValue={initialData?.adminNotificationEmail || "admin@terralearn.org"} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
            </div>
          </div>
        </div>

        {/* Content Settings */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900">Content</h2>
            <p className="text-sm text-gray-500">Default states and configurations.</p>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="requireApprovalForPublish" value="true" defaultChecked={initialData?.requireApprovalForPublish === "true"} className="rounded text-teal-600 focus:ring-teal-500" />
                <span className="text-sm font-medium text-gray-700">Require Editor approval to publish content (Drafting only for normal users)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Integrations Configuration */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900">Integrations (Config only)</h2>
            <p className="text-sm text-gray-500 flex flex-col">
              <span>Feature flags and public IDs for external services.</span>
              <span className="text-red-500 font-medium">Do not put secrets (API keys) here. Use Environment Variables.</span>
            </p>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">PostHog Public Token</label>
                <input type="text" name="postHogToken" defaultValue={initialData?.postHogToken || ""} placeholder="phc_..." className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">PostHog Host URL</label>
                <input type="url" name="postHogHost" defaultValue={initialData?.postHogHost || "https://app.posthog.com"} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500" />
              </div>
            </div>
            
            <div className="mt-4 border-t pt-4">
              <label className="flex items-center gap-2">
                <input type="checkbox" name="enableMuxUploads" value="true" defaultChecked={initialData?.enableMuxUploads !== "false"} className="rounded text-teal-600 focus:ring-teal-500" />
                <span className="text-sm font-medium text-gray-700">Enable Mux direct video uploads</span>
              </label>
            </div>
          </div>
        </div>

      </div>
    </form>
  );
}
