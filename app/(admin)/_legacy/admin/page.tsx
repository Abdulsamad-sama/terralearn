import { prisma } from "@/lib/prisma";
import { getSession, requireRole } from "@/lib/_legacy/auth-check";
import { BookOpen, Users, MessageSquare, Video, TrendingUp, Clock } from "lucide-react";
import Link from "next/link";
import { MuxVideoStatus } from "@prisma/client";

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value.toLocaleString()}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

function StatGroup({
  title,
  icon,
  children,
  href,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="block bg-white rounded-xl border border-gray-200 p-6 shadow-xs hover:border-teal-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-center gap-2 mb-5">
        {icon}
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{title}</h3>
      </div>
      <div className="space-y-4">{children}</div>
    </Link>
  );
}

function timeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export default async function AdminDashboardPage() {
  await requireRole("ADMIN", "EDITOR");
  const session = await getSession();
  const role = session?.user?.role;
  const userName = session?.user?.name?.split(" ")[0] || "Admin";

  // Parallel data fetching for speed
  const [
    contentByStatus,
    subscriberCount,
    inquiryByStatus,
    videoByStatus,
    recentActivity,
  ] = await Promise.all([
    prisma.content.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.subscriber.count(),
    prisma.inquiry.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.muxVideo.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  // Parse content stats
  const contentStats = {
    published: contentByStatus.find((c: { status: string; _count: { id: number } }) => c.status === "PUBLISHED")?._count?.id ?? 0,
    drafts: contentByStatus.find((c: { status: string; _count: { id: number } }) => c.status === "DRAFT")?._count?.id ?? 0,
    inReview: contentByStatus.find((c: { status: string; _count: { id: number } }) => c.status === "READY_FOR_REVIEW")?._count?.id ?? 0,
  };

  // Parse inquiry stats
  const inquiryStats = {
    pending: inquiryByStatus.find((i: { status: string; _count: { id: number } }) => i.status === "PENDING")?._count?.id ?? 0,
    responded: inquiryByStatus.find((i: { status: string; _count: { id: number } }) => i.status === "RESPONDED")?._count?.id ?? 0,
    closed: inquiryByStatus.find((i: { status: string; _count: { id: number } }) => i.status === "CLOSED")?._count?.id ?? 0,
  };

  // Parse video stats
  const videoStats = {
    processing: videoByStatus
      .filter((v: { status: MuxVideoStatus; _count: { id: number } }) => v.status === MuxVideoStatus.PROCESSING || v.status === MuxVideoStatus.PREPARING)
      .reduce((sum: number, v: { _count: { id: number } }) => sum + (v._count?.id ?? 0), 0),
    ready: videoByStatus.find((v: { status: MuxVideoStatus; _count: { id: number } }) => v.status === MuxVideoStatus.READY)?._count?.id ?? 0,
  };

  // Fetch actor names for audit log entries
  const actorIds = recentActivity
    .map((a: { actorId: string | null }) => a.actorId)
    .filter((id: string | null): id is string => id !== null);

  const actors = actorIds.length > 0
    ? await prisma.user.findMany({
        where: { id: { in: actorIds } },
        select: { id: true, name: true },
      })
    : [];

  const actorMap = new Map(actors.map((a: { id: string; name: string }) => [a.id, a.name]));

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {userName}
        </h1>
        <p className="text-gray-500 mt-1">
          Here&apos;s what&apos;s happening with TerraLearn.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatGroup
          title="Content"
          icon={<BookOpen className="w-4 h-4 text-gray-400" />}
          href="/admin/content"
        >
          <StatCard
            label="Published"
            value={contentStats.published}
            icon={<BookOpen className="w-4 h-4 text-emerald-600" />}
            color="bg-emerald-50"
          />
          <StatCard
            label="Drafts"
            value={contentStats.drafts}
            icon={<Clock className="w-4 h-4 text-amber-600" />}
            color="bg-amber-50"
          />
          <StatCard
            label="In Review"
            value={contentStats.inReview}
            icon={<TrendingUp className="w-4 h-4 text-blue-600" />}
            color="bg-blue-50"
          />
        </StatGroup>

        {role === "ADMIN" && (
          <StatGroup
            title="Audience"
            icon={<Users className="w-4 h-4 text-gray-400" />}
            href="/admin/subscribers"
          >
            <StatCard
              label="Subscribers"
              value={subscriberCount}
              icon={<Users className="w-4 h-4 text-teal-600" />}
              color="bg-teal-50"
            />
          </StatGroup>
        )}

        {role === "ADMIN" && (
          <StatGroup
            title="Inquiries"
            icon={<MessageSquare className="w-4 h-4 text-gray-400" />}
            href="/admin/inquiries"
          >
            <StatCard
              label="Pending"
              value={inquiryStats.pending}
              icon={<MessageSquare className="w-4 h-4 text-orange-600" />}
              color="bg-orange-50"
            />
            <StatCard
              label="Responded"
              value={inquiryStats.responded}
              icon={<MessageSquare className="w-4 h-4 text-green-600" />}
              color="bg-green-50"
            />
          </StatGroup>
        )}

        <StatGroup
          title="Videos"
          icon={<Video className="w-4 h-4 text-gray-400" />}
          href="/admin/videos"
        >
          <StatCard
            label="Processing"
            value={videoStats.processing}
            icon={<Video className="w-4 h-4 text-yellow-600" />}
            color="bg-yellow-50"
          />
          <StatCard
            label="Ready"
            value={videoStats.ready}
            icon={<Video className="w-4 h-4 text-emerald-600" />}
            color="bg-emerald-50"
          />
        </StatGroup>
      </div>

      {/* Recent Activity */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
          <Link
            href="/admin/audit-logs"
            className="text-sm text-teal-600 hover:text-teal-700 font-medium"
          >
            View all →
          </Link>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs divide-y divide-gray-100">
          {recentActivity.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">
              No activity recorded yet. Actions like publishing content or uploading videos will appear here.
            </div>
          ) : (
            recentActivity.map((log: { id: string; actorId: string | null; action: string; entityType: string; entityId: string; createdAt: Date }) => (
              <div key={log.id} className="px-5 py-3.5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-xs font-bold shrink-0 mt-0.5">
                    {(actorMap.get(log.actorId ?? "") ?? "S")[0]?.toUpperCase() ?? "S"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">
                        {actorMap.get(log.actorId ?? "") ?? "System"}
                      </span>{" "}
                      <span className="text-gray-600">
                        {log.action.toLowerCase()}{" "}
                      </span>
                      <span className="text-gray-900">
                        {log.entityType}: {log.entityId}
                      </span>
                    </p>
                  </div>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap shrink-0 mt-0.5">
                  {timeAgo(log.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
