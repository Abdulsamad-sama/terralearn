import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/_legacy/auth-check";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function AdminContentPage() {
  await requireRole("ADMIN", "EDITOR");
  const contents = await prisma.content.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Content (CMS)</h1>
          <p className="text-gray-500 mt-1">Manage stories, videos, and editorial content.</p>
        </div>
        <Link
          href="/admin/content/new"
          className="inline-flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-500 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Content
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto shadow-xs">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {contents.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-12 text-center text-sm text-gray-500">
                  No content added yet.
                </td>
              </tr>
            ) : (
              contents.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{item.title}</div>
                    <div className="text-sm text-gray-500">{item.slug}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.status === "PUBLISHED"
                          ? "bg-green-100 text-green-800"
                          : item.status === "READY_FOR_REVIEW"
                          ? "bg-blue-100 text-blue-800"
                          : item.status === "CHANGES_REQUESTED"
                          ? "bg-orange-100 text-orange-800"
                          : item.status === "ARCHIVED"
                          ? "bg-gray-100 text-gray-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {item.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link
                      href={`/admin/content/${item.id}`}
                      className="text-teal-600 hover:text-teal-900"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
