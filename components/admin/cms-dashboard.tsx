import Link from "next/link";
import { redirect } from "next/navigation";
import { Gutter } from "@payloadcms/ui";
import type { AdminViewServerProps, PayloadRequest, Where } from "payload";
import type { AuditLog } from "@/payload-types";
import { canRequest, getRoleAuthorization, isSystemAdminRequest } from "@/components/payload/access/role-access";
import { adminPath } from "@/lib/cms/routes";

type Metric = { label: string; value: number | null; href: string; detail: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function countDocuments(
  req: PayloadRequest,
  collection: "videos" | "events" | "inquiries" | "subscribers",
  where: Where = {},
): Promise<number | null> {
  try {
    const result = await req.payload.count({ collection, where, req, overrideAccess: false });
    return result.totalDocs;
  } catch (error) {
    req.payload.logger.error({ err: error, msg: `Could not load ${collection} dashboard count.` });
    return null;
  }
}

async function loadMetrics(req: PayloadRequest): Promise<Metric[]> {
  const now = new Date().toISOString();
  const [canReadVideos, canReadEvents, canReadInquiries, canReadSubscribers] = await Promise.all([
    canRequest(req, "videos", "read"),
    canRequest(req, "events", "read"),
    canRequest(req, "inquiries", "read"),
    canRequest(req, "subscribers", "read"),
  ]);

  const [videoDrafts, videoPublished, upcomingEvents, pendingInquiries, subscribers] = await Promise.all([
    canReadVideos ? countDocuments(req, "videos", { _status: { equals: "draft" } }) : Promise.resolve(null),
    canReadVideos ? countDocuments(req, "videos", { _status: { equals: "published" } }) : Promise.resolve(null),
    canReadEvents ? countDocuments(req, "events", { _status: { equals: "published" }, startsAt: { greater_than_equal: now } }) : Promise.resolve(null),
    canReadInquiries ? countDocuments(req, "inquiries", { status: { equals: "PENDING" } }) : Promise.resolve(null),
    canReadSubscribers ? countDocuments(req, "subscribers", { status: { equals: "ACTIVE" } }) : Promise.resolve(null),
  ]);

  const metrics: Metric[] = [];
  if (canReadVideos) {
    metrics.push(
      { label: "Video drafts", value: videoDrafts, href: adminPath("/collections/videos?where[_status][equals]=draft"), detail: "Awaiting editorial work" },
      { label: "Published videos", value: videoPublished, href: adminPath("/collections/videos?where[_status][equals]=published"), detail: "Live on the website" },
    );
  }
  if (canReadEvents) metrics.push({ label: "Upcoming events", value: upcomingEvents, href: adminPath("/collections/events"), detail: "Published and scheduled" });
  if (canReadInquiries) metrics.push({ label: "Pending inquiries", value: pendingInquiries, href: adminPath("/collections/inquiries"), detail: "Need a response" });
  if (canReadSubscribers) metrics.push({ label: "Active subscribers", value: subscribers, href: adminPath("/collections/subscribers"), detail: "Newsletter audience" });
  return metrics;
}

async function loadRecentActivity(req: PayloadRequest): Promise<AuditLog[] | null> {
  try {
    const result = await req.payload.find({
      collection: "audit-logs",
      depth: 0,
      limit: 6,
      sort: "-createdAt",
      req,
      overrideAccess: false,
    });
    return result.docs;
  } catch (error) {
    req.payload.logger.error({ err: error, msg: "Could not load recent CMS activity." });
    return null;
  }
}

async function RecentActivity({ req }: { req: PayloadRequest }) {
  if (!(await isSystemAdminRequest(req))) return null;
  const entries = await loadRecentActivity(req);

  if (entries === null) {
    return (
      <section className="terralearn-dashboard-panel terralearn-dashboard-panel--error">
        <h2>Recent activity is unavailable</h2>
        <p>Other dashboard information is still available.</p>
        <Link href={adminPath()}>Try again</Link>
      </section>
    );
  }

  return (
      <section className="terralearn-dashboard-panel">
        <div className="terralearn-dashboard-panel__heading">
          <div>
            <p className="terralearn-dashboard-eyebrow">Administration panel</p>
            <h2>Recent activity</h2>
          </div>
          <Link href={adminPath("/collections/audit-logs")}>View audit logs</Link>
        </div>
        {entries.length === 0 ? (
          <p className="terralearn-dashboard-empty">No activity has been recorded yet.</p>
        ) : (
          <ul className="terralearn-dashboard-activity">
            {entries.map((entry) => (
              <li key={entry.id}>
                <div>
                  <strong>{entry.actorName || "System"}</strong>
                  <span>{entry.action} · {entry.entityType}: {entry.entityLabel}</span>
                </div>
                <time dateTime={entry.createdAt}>
                  {new Intl.DateTimeFormat("en-NG", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Africa/Lagos",
                  }).format(new Date(entry.createdAt))}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    );
}

export async function CMSDashboard(props: AdminViewServerProps) {
  const { initPageResult, user } = props;
  const req = initPageResult?.req;
  const authorization = req ? await getRoleAuthorization(req) : null;
  if (!req?.user || !authorization) {
    redirect(`${adminPath("/login")}?redirect=${encodeURIComponent(adminPath())}`);
  }

  const metrics = await loadMetrics(req);
  const userName = isRecord(user) && typeof user.name === "string" ? user.name : "there";

  return (
    <Gutter>
      <div className="terralearn-dashboard">
          <header className="terralearn-dashboard__intro">
            <h1>Welcome, {userName}</h1>
            <p>Welcome to your administration panel</p>
          </header>

          {metrics.length > 0 ? (
            <section className="terralearn-dashboard-metrics" aria-label="Content overview">
              {metrics.map((metric) => (
                <article className="terralearn-dashboard-metric" key={metric.label}>
                  <p>{metric.label}</p>
                  {metric.value === null ? (
                    <p className="terralearn-dashboard-metric__error">Could not load this count. <Link href={metric.href}>Retry</Link></p>
                  ) : (
                    <Link className="terralearn-dashboard-metric__value" href={metric.href}>
                      {metric.value.toLocaleString("en-NG")}
                    </Link>
                  )}
                  <span>{metric.detail}</span>
                </article>
              ))}
            </section>
          ) : (
            <section className="terralearn-dashboard-panel">
              <h2>Your workspace</h2>
              <p>Use the navigation to open content you have permission to manage.</p>
            </section>
          )}

          <RecentActivity req={req} />
      </div>
    </Gutter>
  );
}