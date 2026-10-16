import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/_legacy/auth-check";

const ENTITY_LABELS: Record<string, string> = {
  Content: "Article / Story",
  Video: "Video",
  Topic: "Topic",
  Program: "Course / Event",
  User: "User Account",
  Page: "Page",
  TeamMember: "Team Member",
  Subscriber: "Newsletter Subscriber",
  Inquiry: "Inquiry",
  Setting: "CMS Setting",
};

export default async function AdminAuditLogPage() {
  await requireRole("ADMIN");

  // Fetch latest 100 audit logs for V1
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const actorIds = Array.from(new Set(logs.map((l) => l.actorId).filter((id): id is string => Boolean(id))));
  const users = actorIds.length > 0
    ? await prisma.user.findMany({
        where: { id: { in: actorIds } },
        select: { id: true, name: true, email: true },
      })
    : [];
  const userMap = new Map(users.map((u) => [u.id, u]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
          <p className="text-gray-500 mt-1">Review recent activity across the CMS.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto shadow-xs">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Timestamp
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User / Actor
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Entity
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-sm text-gray-500">
                  No audit logs recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((item) => {
                const actor = item.actorId ? userMap.get(item.actorId) : null;
                const actorDisplay = actor
                  ? `${actor.name} (${actor.email})`
                  : item.actorId || "System / Automated";

                const entityLabel = ENTITY_LABELS[item.entityType] || item.entityType;
                const meta = item.metadata && typeof item.metadata === "object" && !Array.isArray(item.metadata)
                  ? (item.metadata as Record<string, unknown>)
                  : null;
                const metaDetail = meta?.title || meta?.name || meta?.email;

                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(item.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {actorDisplay}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className="font-semibold px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-800">
                        {item.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="bg-teal-50 text-teal-700 font-medium px-2 py-0.5 rounded text-xs">
                          {entityLabel}
                        </span>
                        <span className="text-sm text-gray-900">
                          {metaDetail ? String(metaDetail) : `ID: ${item.entityId}`}
                        </span>
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
