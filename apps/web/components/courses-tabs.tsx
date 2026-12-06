"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import type { PublicProgram } from "@/lib/repositories/payload-program.repository";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/cn";
import { WaitlistForm } from "@/components/waitlist-form";
import { mediaSrc } from "@/lib/cms/media-url";

const TABS = [
  { id: "events", label: "Events", type: "events", description: "Live events, workshops, and community sessions." },
  { id: "campaigns", label: "Campaigns", type: "campaigns", description: "Active TerraLearn campaigns and challenges." },
  { id: "courses", label: "Courses", type: "courses", description: "Structured learning programs — coming soon." },
] as const;

function formatLagos(date: string | Date | null | undefined): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-NG", { timeZone: "Africa/Lagos", dateStyle: "medium" }).format(new Date(date));
}

function isUpcoming(item: PublicProgram, isEvent: boolean, now: number): boolean {
  const finalDate = item.endsAt ?? (isEvent ? item.startsAt : undefined);
  return !finalDate || new Date(finalDate).getTime() >= now;
}

function ProgramCard({ item, isEvent, now }: { item: PublicProgram; isEvent: boolean; now: number }) {
  const upcoming = isUpcoming(item, isEvent, now);
  const flyer = typeof item.flyer === "object" && item.flyer !== null ? item.flyer : null;
  const flyerSrc = mediaSrc(flyer?.url);
  return (
    <Card className="h-full">
      {flyerSrc ? <div className="relative aspect-video bg-paper"><Image src={flyerSrc} alt={flyer?.altText ?? item.title} fill sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw" className="object-cover" /></div> : null}
      <CardContent className="flex flex-1 flex-col">
        {item.launchText ? <Badge variant="secondary" className="mb-2 self-start">{item.launchText}</Badge> : null}
        <h3 className="mb-2 text-xl font-bold leading-snug">{item.title}</h3>
        {item.startsAt || item.endsAt ? <p className="mb-2 text-xs font-medium text-muted">{item.startsAt ? formatLagos(item.startsAt) : ""}{item.startsAt && item.endsAt ? " – " : ""}{item.endsAt ? formatLagos(item.endsAt) : ""}{!upcoming ? <Badge variant="outline" className="ml-2">Past</Badge> : null}</p> : null}
        {item.targetAudience ? <p className="mb-2 text-xs text-muted">For: {item.targetAudience}</p> : null}
        {item.description ? <p className="mb-4 line-clamp-3 text-sm text-muted">{item.description}</p> : null}
        {item.ctaUrl && item.ctaLabel ? <a href={item.ctaUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: "link", size: "sm" }), "mt-auto self-start")}>{item.ctaLabel} →</a> : null}
      </CardContent>
    </Card>
  );
}

export function CoursesTabs({
  events,
  campaigns,
  courses,
  now,
}: {
  events: PublicProgram[];
  campaigns: PublicProgram[];
  courses: PublicProgram[];
  now: number;
}) {
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab")?.toLowerCase();
  const activeTab = TABS.find(({ id }) => id === requestedTab) ?? TABS[0];
  const items = activeTab.id === "events" ? events : activeTab.id === "campaigns" ? campaigns : courses;
  const isTimed = activeTab.id !== "courses";
  const isEvent = activeTab.id === "events";
  const upcoming = isTimed ? items.filter((item) => isUpcoming(item, isEvent, now)) : items;
  const past = isTimed ? items.filter((item) => !upcoming.includes(item)) : [];

  return (
    <>
      <div className="sticky top-0 z-10 border-b border-line bg-white">
        <nav className="mx-auto flex justify-center max-w-6xl gap-6 overflow-x-auto px-4" aria-label="Program categories">
          {TABS.map((tab) => <a key={tab.id} href={`/courses?tab=${tab.id}`} className={cn("whitespace-nowrap border-b-2 py-4 text-sm font-medium transition-colors", activeTab.id === tab.id ? "border-green text-green" : "border-transparent text-muted hover:border-line hover:text-ink")} aria-current={activeTab.id === tab.id ? "page" : undefined}>{tab.label}</a>)}
        </nav>
      </div>
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4">
          {activeTab.id === "courses" ? (
            <div className="mx-auto max-w-2xl space-y-8 text-center">
              <div><h2 className="mb-4 text-3xl font-black text-ink">Courses coming soon.</h2><p className="text-lg text-muted">TerraLearn is preparing structured educational storytelling programs designed for young people, schools, and partner organizations. Join the waitlist to hear when enrollment opens.</p></div>
              {courses.length ? <div className="grid grid-cols-1 gap-6 text-left sm:grid-cols-2">{courses.map((item) => <ProgramCard key={item.id} item={item} isEvent={false} now={now} />)}</div> : null}
              <WaitlistForm />
            </div>
          ) : upcoming.length || past.length ? (
            <div className="space-y-12">
              {upcoming.length ? <section><h2 className="mb-6 text-lg font-bold text-ink">Upcoming {activeTab.label}</h2><div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((item) => <ProgramCard key={item.id} item={item} isEvent={isEvent} now={now} />)}</div></section> : null}
              {past.length ? <section><h2 className="mb-6 text-lg font-bold text-muted">Past {activeTab.label}</h2><div className="grid grid-cols-1 gap-6 opacity-70 sm:grid-cols-2 lg:grid-cols-3">{past.map((item) => <ProgramCard key={item.id} item={item} isEvent={isEvent} now={now} />)}</div></section> : null}
            </div>
          ) : <div className="py-16 text-center text-muted"><p className="text-lg font-medium">No {activeTab.label.toLowerCase()} at the moment.</p><p className="mt-2 text-sm">Check back soon — we are always planning something.</p></div>}
        </div>
      </section>
    </>
  );
}
