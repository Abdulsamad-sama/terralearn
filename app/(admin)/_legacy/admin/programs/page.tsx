import { getAllPrograms } from "@/lib/repositories/program.repository";
import { requireRole } from "@/lib/_legacy/auth-check";
import Link from "next/link";
import Image from "next/image";
import { Plus, ImageIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/cn";
import type { ProgramType } from "@prisma/client";

export const dynamic = "force-dynamic";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const TYPE_LABELS: Record<ProgramType, string> = {
  COURSE: "Courses",
  EVENT: "Events",
  CAMPAIGN: "Campaigns",
  ANNOUNCEMENT: "Announcements",
};

const TYPE_COLORS: Record<ProgramType, string> = {
  EVENT: "bg-blue-50 text-blue-700",
  CAMPAIGN: "bg-purple-50 text-purple-700",
  ANNOUNCEMENT: "bg-amber-50 text-amber-700",
  COURSE: "bg-teal-50 text-teal-700",
};

/** Format a date as Lagos local time */
function formatLagos(date: Date | null | undefined): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

const TAB_ORDER: ProgramType[] = ["EVENT", "CAMPAIGN", "ANNOUNCEMENT", "COURSE"];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function AdminProgramsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireRole("ADMIN", "EDITOR");

  const { tab } = await searchParams;
  const activeType = (
    TAB_ORDER.includes(tab?.toUpperCase() as ProgramType)
      ? (tab!.toUpperCase() as ProgramType)
      : "EVENT"
  );

  const programs = await getAllPrograms();
  const filtered = programs.filter((p) => p.type === activeType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Courses &amp; Events</h1>
          <p className="text-gray-500 mt-1">
            Manage events, campaigns, announcements, and course listings.
          </p>
        </div>
        <Link
          href="/admin/programs/new"
          className={cn(buttonVariants({ variant: "default" }), "gap-2")}
        >
          <Plus className="w-4 h-4" />
          Add Program
        </Link>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-6 overflow-x-auto" aria-label="Program types">
          {TAB_ORDER.map((t) => {
            const count = programs.filter((p) => p.type === t).length;
            const isActive = activeType === t;
            return (
              <Link
                key={t}
                href={`/admin/programs?tab=${t.toLowerCase()}`}
                className={`whitespace-nowrap pb-3 text-sm font-medium border-b-2 transition-colors ${
                  isActive
                    ? "border-teal-600 text-teal-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                {TYPE_LABELS[t]}
                <span
                  className={`ml-1.5 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    isActive ? "bg-teal-100 text-teal-700" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {count}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto shadow-xs">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Flyer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title &amp; Slug
              </th>
              {activeType !== "COURSE" && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {activeType === "ANNOUNCEMENT" ? "Active Period" : "Dates (WAT)"}
                </th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                  No {TYPE_LABELS[activeType].toLowerCase()} yet.{" "}
                  <Link href="/admin/programs/new" className="text-teal-600 hover:underline">
                    Add the first one
                  </Link>
                  .
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  {/* Flyer thumbnail */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="relative w-14 h-10 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                      {item.flyer?.url ? (
                        <Image
                          src={item.flyer.url}
                          alt={item.flyer.altText ?? item.title}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-4 h-4 text-gray-400" />
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Title & slug */}
                  <td className="px-6 py-4 whitespace-nowrap max-w-xs">
                    <div className="text-sm font-medium text-gray-900 truncate">{item.title}</div>
                    <div className="text-xs text-gray-400 font-mono">/courses/{item.slug}</div>
                    {item.launchText && (
                      <span className={`mt-1 inline-block px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_COLORS[item.type]}`}>
                        {item.launchText}
                      </span>
                    )}
                  </td>

                  {/* Dates (not shown for COURSE) */}
                  {activeType !== "COURSE" && (
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-600">
                      {item.startsAt || item.endsAt ? (
                        <div className="space-y-0.5">
                          {item.startsAt && (
                            <div>
                              <span className="text-gray-400">From</span>{" "}
                              {formatLagos(item.startsAt)}
                            </div>
                          )}
                          {item.endsAt && (
                            <div>
                              <span className="text-gray-400">To</span>{" "}
                              {formatLagos(item.endsAt)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">No dates</span>
                      )}
                    </td>
                  )}

                  {/* Published */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.published
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {item.published ? "Published" : "Draft"}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link
                      href={`/admin/programs/${item.id}`}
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
