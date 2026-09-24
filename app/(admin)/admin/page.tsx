import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const usersCount = await prisma.user.count();
  const waitlistCount = await prisma.waitlistEntry.count();
  const inquiryCount = await prisma.inquiry.count();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Manage TerraLearn content and users.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs">
          <h3 className="text-sm font-medium text-gray-500">Registered Users</h3>
          <p className="text-3xl font-semibold text-gray-900 mt-2">{usersCount}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs">
          <h3 className="text-sm font-medium text-gray-500">Waitlist Entries</h3>
          <p className="text-3xl font-semibold text-gray-900 mt-2">{waitlistCount}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs">
          <h3 className="text-sm font-medium text-gray-500">School Inquiries</h3>
          <p className="text-3xl font-semibold text-gray-900 mt-2">{inquiryCount}</p>
        </div>
      </div>

      {/* Courses Coming Soon Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-amber-900">Course Management (Coming Soon)</h3>
        <p className="text-amber-800 mt-2">
          The course management system is currently under development. Even if students register, courses will show as &quot;Coming Soon&quot; until an administrator publishes them here.
        </p>
      </div>
    </div>
  );
}
