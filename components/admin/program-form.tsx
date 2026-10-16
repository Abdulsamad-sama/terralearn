"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, ImageIcon } from "lucide-react";
import { saveProgramAction } from "@/app/(admin)/_legacy/admin/programs/actions";
import { MediaPicker } from "@/components/admin/media-picker";
import type { MediaPickerValue } from "@/components/admin/media-picker";
import type { ProgramWithFlyer } from "@/lib/repositories/program.repository";
import type { ProgramType } from "@prisma/client";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Convert a UTC DateTime to a "datetime-local" string in Africa/Lagos (WAT). */
function toLocalInput(dt: Date | null | undefined): string {
  if (!dt) return "";
  // Format as YYYY-MM-DDTHH:mm in Lagos time
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(dt)
    .replace(" ", "T");
}

/** Parse a "datetime-local" value (Lagos local time) to a UTC ISO string. */
function fromLocalInput(value: string): string | null {
  if (!value) return null;
  // Treat the value as Africa/Lagos time using Intl
  // "sv-SE" locale gives us YYYY-MM-DDTHH:mm format
  // We append :00 for seconds then parse as Lagos time via a known offset
  // WAT is UTC+1 year-round (no DST)
  const [datePart, timePart] = value.split("T");
  if (!datePart || !timePart) return null;
  const lagosOffset = "+01:00";
  return new Date(`${datePart}T${timePart}:00${lagosOffset}`).toISOString();
}

const TYPE_LABELS: Record<ProgramType, string> = {
  COURSE: "Course",
  EVENT: "Event",
  CAMPAIGN: "Campaign",
  ANNOUNCEMENT: "Announcement",
};

/** Types that show date fields. */
const DATED_TYPES: ProgramType[] = ["EVENT", "CAMPAIGN", "ANNOUNCEMENT"];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export interface Props {
  initialData?: ProgramWithFlyer | null;
  programId?: string;
}

export function ProgramForm({ initialData, programId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const [type, setType] = useState<ProgramType>(
    (initialData?.type as ProgramType) ?? "COURSE"
  );

  const [flyer, setFlyer] = useState<MediaPickerValue | null>(
    initialData?.flyer
      ? {
          id: initialData.flyer.id,
          url: initialData.flyer.url,
          altText: initialData.flyer.altText ?? null,
          filename: "",
        }
      : null
  );

  const showDates = DATED_TYPES.includes(type);

  // ---------------------------------------------------------------------------
  // Submit
  // ---------------------------------------------------------------------------

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});

    const fd = new FormData(e.currentTarget);

    const startsAtRaw = fromLocalInput(fd.get("startsAt") as string);
    const endsAtRaw = fromLocalInput(fd.get("endsAt") as string);

    const data = {
      title: fd.get("title") as string,
      slug: fd.get("slug") as string,
      type,
      description: (fd.get("description") as string) || null,
      targetAudience: (fd.get("targetAudience") as string) || null,
      launchText: (fd.get("launchText") as string) || null,
      startsAt: startsAtRaw ? new Date(startsAtRaw) : null,
      endsAt: endsAtRaw ? new Date(endsAtRaw) : null,
      ctaUrl: (fd.get("ctaUrl") as string) || null,
      ctaLabel: (fd.get("ctaLabel") as string) || null,
      flyerMediaId: flyer?.id ?? null,
      published: fd.get("published") === "on",
    };

    const result = await saveProgramAction(data, programId);

    if (!result.ok) {
      setError(result.error.message);
      if (result.error.fieldErrors) setFieldErrors(result.error.fieldErrors);
      setLoading(false);
      return;
    }

    router.push("/admin/programs");
    router.refresh();
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* ── Core Details ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Program Details</h2>

        {/* Type selector */}
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700">
            Type <span className="text-red-500">*</span>
          </label>
          <div className="mt-1 flex flex-wrap gap-2">
            {(Object.keys(TYPE_LABELS) as ProgramType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`px-3 py-1.5 rounded-md border text-sm font-medium transition-colors ${
                  type === t
                    ? "bg-teal-600 border-teal-600 text-white"
                    : "border-gray-300 text-gray-700 hover:border-teal-500 hover:text-teal-700"
                }`}
              >
                {TYPE_LABELS[t]}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-gray-400">
            {type === "COURSE" && "A coming-soon course listing with a waitlist CTA."}
            {type === "EVENT" && "A live event with dates, times, and external registration."}
            {type === "CAMPAIGN" && "An ongoing campaign with start/end dates."}
            {type === "ANNOUNCEMENT" && "A timely announcement shown on the home page."}
          </p>
        </div>

        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="title"
            id="title"
            defaultValue={initialData?.title}
            required
            placeholder={
              type === "EVENT" ? "e.g. Lagos Climate Action Summit" :
              type === "CAMPAIGN" ? "e.g. Plant a Tree Challenge" :
              type === "ANNOUNCEMENT" ? "e.g. TerraLearn Launches in Abuja" :
              "e.g. Environmental Heroes"
            }
            className="form-input mt-1"
          />
          {fieldErrors.title && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.title[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="slug" className="block text-sm font-medium text-gray-700">
            URL Slug <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="slug"
            id="slug"
            defaultValue={initialData?.slug}
            required
            placeholder="e.g. lagos-climate-summit"
            className="form-input mt-1"
          />
          {fieldErrors.slug && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.slug[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            name="description"
            id="description"
            defaultValue={initialData?.description ?? ""}
            rows={3}
            placeholder="What this program is about — shown on the public page."
            className="form-input mt-1"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="targetAudience" className="block text-sm font-medium text-gray-700">
              Target Audience
            </label>
            <input
              type="text"
              name="targetAudience"
              id="targetAudience"
              defaultValue={initialData?.targetAudience ?? ""}
              placeholder="e.g. Ages 8–14, Teachers, All ages"
              className="form-input mt-1"
            />
          </div>
          <div>
            <label htmlFor="launchText" className="block text-sm font-medium text-gray-700">
              Badge / Launch Text
            </label>
            <input
              type="text"
              name="launchText"
              id="launchText"
              defaultValue={initialData?.launchText ?? ""}
              placeholder="e.g. Coming Q3 2026, Registrations open"
              className="form-input mt-1"
            />
          </div>
        </div>
      </div>

      {/* ── Dates (EVENT, CAMPAIGN, ANNOUNCEMENT only) ── */}
      {showDates && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Dates</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              All times are in <strong>Africa/Lagos (WAT, UTC+1)</strong> — entered and displayed in local Nigerian time.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="startsAt" className="block text-sm font-medium text-gray-700">
                {type === "ANNOUNCEMENT" ? "Publish Date (optional)" : "Starts At"}
              </label>
              <input
                type="datetime-local"
                name="startsAt"
                id="startsAt"
                defaultValue={toLocalInput(initialData?.startsAt)}
                className="form-input mt-1"
              />
              {fieldErrors.startsAt && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.startsAt[0]}</p>
              )}
            </div>
            <div>
              <label htmlFor="endsAt" className="block text-sm font-medium text-gray-700">
                {type === "ANNOUNCEMENT" ? "Expire Date (optional)" : "Ends At"}
              </label>
              <input
                type="datetime-local"
                name="endsAt"
                id="endsAt"
                defaultValue={toLocalInput(initialData?.endsAt)}
                className="form-input mt-1"
              />
              {fieldErrors.endsAt && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.endsAt[0]}</p>
              )}
            </div>
          </div>

          {type === "ANNOUNCEMENT" && (
            <p className="text-xs text-gray-400">
              Leave both dates blank to publish immediately with no expiry. Shown on the home page while active.
            </p>
          )}
        </div>
      )}

      {/* ── CTA ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Call to Action</h2>

        <div>
          <label htmlFor="ctaUrl" className="block text-sm font-medium text-gray-700">
            CTA URL
          </label>
          <input
            type="url"
            name="ctaUrl"
            id="ctaUrl"
            defaultValue={initialData?.ctaUrl ?? ""}
            placeholder="https://eventbrite.com/... or https://forms.gle/..."
            className="form-input mt-1"
          />
          {fieldErrors.ctaUrl && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.ctaUrl[0]}</p>
          )}
          <p className="mt-1 text-xs text-gray-400">
            Must start with <code>https://</code>. Leave blank if there is no external link.
          </p>
        </div>

        <div>
          <label htmlFor="ctaLabel" className="block text-sm font-medium text-gray-700">
            CTA Button Label
          </label>
          <input
            type="text"
            name="ctaLabel"
            id="ctaLabel"
            defaultValue={initialData?.ctaLabel ?? ""}
            placeholder="e.g. Register now, Join campaign, Learn more"
            className="form-input mt-1"
          />
          {fieldErrors.ctaLabel && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.ctaLabel[0]}</p>
          )}
          <p className="mt-1 text-xs text-gray-400">Required when a CTA URL is provided.</p>
        </div>
      </div>

      {/* ── Flyer / Cover Image ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-3">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Flyer / Cover Image</h2>

        {flyer ? (
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
              <Image
                src={flyer.url}
                alt={flyer.altText ?? "Flyer image"}
                fill
                className="object-cover"
                sizes="96px"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 font-medium truncate">{flyer.altText || "Flyer image"}</p>
              <p className="text-xs text-gray-400 truncate">{flyer.url}</p>
            </div>
            <div className="flex gap-2">
              <MediaPicker
                value={flyer.id}
                onChange={(m) => setFlyer(m)}
                buttonLabel="Change"
              />
              <button
                type="button"
                onClick={() => setFlyer(null)}
                className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded border border-red-200 hover:border-red-400 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <div className="w-24 h-16 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
              <ImageIcon className="w-6 h-6 text-gray-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-500">No flyer selected.</p>
              <p className="text-xs text-gray-400">Event poster, course cover, or announcement graphic.</p>
            </div>
            <MediaPicker
              value={null}
              onChange={(m) => setFlyer(m)}
              buttonLabel="Select Image"
            />
          </div>
        )}
      </div>

      {/* ── Publish ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            name="published"
            defaultChecked={initialData?.published ?? false}
            className="w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
          />
          <div>
            <span className="text-sm font-medium text-gray-900">Publish this program</span>
            <p className="text-xs text-gray-400 mt-0.5">
              Published programs appear on the public{" "}
              {type === "ANNOUNCEMENT" ? "home page and" : ""} /courses page.
            </p>
          </div>
        </label>
      </div>

      {/* ── Submit ── */}
      <div className="flex justify-end gap-3 pb-6">
        <Link
          href="/admin/programs"
          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 bg-teal-600 text-white px-5 py-2 rounded-md hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm transition-colors"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? "Saving…" : programId ? "Save Changes" : "Create Program"}
        </button>
      </div>
    </form>
  );
}
