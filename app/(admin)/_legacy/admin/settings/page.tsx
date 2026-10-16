import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/_legacy/auth-check";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function AdminSettingsPage() {
  await requireRole("ADMIN");
  const settingsRecords = await prisma.setting.findMany();
  
  const initialData: Record<string, string> = {};
  settingsRecords.forEach((s) => {
    initialData[s.key] = s.value;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Global Settings</h1>
        <p className="text-gray-500 mt-1">Manage site configuration, emails, and integrations.</p>
      </div>

      <SettingsForm initialData={initialData} />
    </div>
  );
}
