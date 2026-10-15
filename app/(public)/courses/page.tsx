import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { WaitlistForm } from "@/components/waitlist-form";
import { getPublishedProgramsByType, type PublicProgram } from "@/lib/repositories/payload-program.repository";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export const metadata = constructMetadata({
  title: "Courses & Events",
  description:
    "Explore upcoming events, campaigns, and structured environmental education courses from TerraLearn.",
});

export const revalidate = 300;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatLagos(date: string | Date | null | undefined): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    dateStyle: "medium",
  }).format(new Date(date));
}

function isUpcoming(startsAt: string | Date | null | undefined, endsAt: string | Date | null | undefined, isEvent: boolean): boolean {
  const finalDate = endsAt ?? (isEvent ? startsAt : undefined);
  if (!finalDate) return true;
  return new Date(finalDate).getTime() >= Date.now();
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function ProgramCard({ item, isEvent = false }: { item: PublicProgram; isEvent?: boolean }) {
  const upcoming = isUpcoming(item.startsAt, item.endsAt, isEvent);
  const flyer = item.flyer && typeof item.flyer === "object" ? item.flyer : null;
  return (
    <Card className="h-full">
      {flyer?.url && (
        <div className="relative aspect-[16/9] bg-paper">
          <Image
            src={flyer.url}
            alt={flyer.altText ?? item.title}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
          />
        </div>
      )}
      <CardContent className="flex flex-1 flex-col">
        {item.launchText && (
          <Badge variant="secondary" className="mb-2 self-start">
            {item.launchText}
          </Badge>
        )}
        <h3 className="text-[20px] font-bold leading-snug mb-2">{item.title}</h3>
        {(item.startsAt || item.endsAt) && (
          <p className="text-xs text-muted mb-2 font-medium">
            {item.startsAt && formatLagos(item.startsAt)}
            {item.startsAt && item.endsAt && " – "}
            {item.endsAt && formatLagos(item.endsAt)}
            {!upcoming && (
              <Badge variant="outline" className="ml-2">Past</Badge>
            )}
          </p>
        )}
        {item.targetAudience && (
          <p className="text-xs text-muted mb-2">For: {item.targetAudience}</p>
        )}
        {item.description && (
          <p className="text-muted text-sm mb-4 line-clamp-3">{item.description}</p>
        )}
        {item.ctaUrl && item.ctaLabel && (
          <a
            href={item.ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "link", size: "sm" }), "mt-auto self-start")}
          >
            {item.ctaLabel} →
          </a>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Tab config
// ---------------------------------------------------------------------------

const TABS: { id: string; label: string; type: "events" | "campaigns" | "courses"; description: string }[] = [
  {
    id: "events",
    label: "Events",
    type: "events",
    description: "Live events, workshops, and community sessions.",
  },
  {
    id: "campaigns",
    label: "Campaigns",
    type: "campaigns",
    description: "Active TerraLearn campaigns and challenges.",
  },
  {
    id: "courses",
    label: "Courses",
    type: "courses",
    description: "Structured learning programs — coming soon.",
  },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

interface CoursesPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function CoursesPage(props: CoursesPageProps) {
  const { tab } = await props.searchParams;

  const activeTab = TABS.find((t) => t.id === tab?.toLowerCase()) ?? TABS.find((t) => t.id === "events");
  if (!activeTab) throw new Error("Courses page tabs are not configured.");

  const programs = await getPublishedProgramsByType(activeTab.type);

  // For events/campaigns: split into upcoming vs past
  const isTimed = activeTab.type === "events" || activeTab.type === "campaigns";
  const isEvent = activeTab.type === "events";
  const upcoming = isTimed ? programs.filter((p) => isUpcoming(p.startsAt, p.endsAt, isEvent)) : programs;
  const past = isTimed ? programs.filter((p) => !isUpcoming(p.startsAt, p.endsAt, isEvent)) : [];

  return (
    <main>
      {/* Hero */}
      <section className="bg-paper py-16 md:py-24 border-b border-line">
        <Container className="max-w-4xl text-center">
          <div className="font-black text-green uppercase tracking-[0.12em] text-xs mb-4">
            Learning &amp; Events
          </div>
          <h1 className="text-4xl md:text-6xl font-black mb-6 text-ink leading-tight">
            Courses, events &amp; campaigns.
          </h1>
          <p className="text-xl md:text-2xl text-muted leading-relaxed mb-10 max-w-2xl mx-auto">
            TerraLearn brings environmental education to life through structured
            programs, live events, and community campaigns.
          </p>
        </Container>
      </section>

      {/* Tabs */}
      <div className="border-b border-line bg-white sticky top-0 z-10">
        <Container>
          <nav className="-mb-px flex gap-6 overflow-x-auto" aria-label="Program categories">
            {TABS.map((t) => {
              const isActive = t.id === activeTab.id;
              return (
                <a
                  key={t.id}
                  href={`/courses?tab=${t.id}`}
                  className={`whitespace-nowrap py-4 text-sm font-medium border-b-2 transition-colors ${
                    isActive
                      ? "border-green text-green"
                      : "border-transparent text-muted hover:text-ink hover:border-line"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {t.label}
                </a>
              );
            })}
          </nav>
        </Container>
      </div>

      {/* Content */}
      <section className="py-12 md:py-16">
        <Container>
          {activeTab.type === "courses" ? (
            // Courses — always coming soon + waitlist
            <div className="max-w-2xl mx-auto text-center space-y-8">
              <div>
                <h2 className="text-3xl font-black text-ink mb-4">Courses coming soon.</h2>
                <p className="text-muted text-lg">
                  TerraLearn is preparing structured educational storytelling programs
                  designed for young people, schools, and partner organizations. Join the
                  waitlist to hear when enrollment opens.
                </p>
              </div>
              {programs.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
                    {programs.map((p) => (
                    <ProgramCard key={p.id} item={p} isEvent={isEvent} />
                  ))}
                </div>
              )}
              <Suspense>
                <WaitlistForm />
              </Suspense>
            </div>
          ) : upcoming.length === 0 && past.length === 0 ? (
            <div className="text-center py-16 text-muted">
              <p className="text-lg font-medium">
                No {activeTab.label.toLowerCase()} at the moment.
              </p>
              <p className="text-sm mt-2">Check back soon — we are always planning something.</p>
            </div>
          ) : (
            <div className="space-y-12">
              {upcoming.length > 0 && (
                <div>
                  {isTimed && past.length > 0 && (
                    <h2 className="text-lg font-bold text-ink mb-6">
                      Upcoming {activeTab.label}
                    </h2>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {upcoming.map((p) => (
                      <ProgramCard key={p.id} item={p} isEvent={isEvent} />
                    ))}
                  </div>
                </div>
              )}
              {past.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-ink mb-6 text-muted">
                    Past {activeTab.label}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 opacity-70">
                    {past.map((p) => (
                      <ProgramCard key={p.id} item={p} isEvent={isEvent} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Container>
      </section>
    </main>
  );
}
