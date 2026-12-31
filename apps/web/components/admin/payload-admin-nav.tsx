"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpenText,
  FileText,
  FolderTree,
  CalendarCheck,
  GraduationCap,
  Handshake,
  Home,
  Image as ImageIcon,
  Info,
  Library,
  LayoutDashboard,
  LayoutTemplate,
  Mail,
  PanelsTopLeft,
  School,
  Tag,
  MessageCircleQuestion,
  Settings,
  Smile,
  Users,
  Video,
  type LucideIcon, Target } from "lucide-react";
import { formatAdminURL } from "payload/shared";
import type { ServerProps, VisibleEntities } from "payload";
import { Account, Logout, useConfig } from "@payloadcms/ui";
import { useMemo, useState } from "react";

type Area = "dashboard" | "content" | "media" | "settings";
type ContentGroup = "collection" | "audience" | "globals";
type NavigationItem = {
  readonly slug: string;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly group: ContentGroup | "settings";
  readonly kind: "collection" | "global";
};

type PayloadAdminNavProps = Pick<ServerProps, "user"> & {
  visibleEntities?: VisibleEntities;
};

const AUDIENCE_SLUGS = new Set(["subscribers", "inquiries", "waitlist", "broadcasts", "email-preferences"]);
const SETTINGS_SLUGS = new Set(["users", "roles", "audit-logs"]);

const SLUG_ICONS: Record<string, LucideIcon> = {
  videos: Video,
  categories: FolderTree,
  "sdg-goals": Target,
  pages: LayoutTemplate,
  faq: FileText,
  testimonials: Users,
  logos: ImageIcon,
  announcements: BookOpenText,
  events: GraduationCap,
  campaigns: PanelsTopLeft,
  courses: GraduationCap,
  subscribers: Mail,
  inquiries: FileText,
  waitlist: Users,
  broadcasts: Mail,
  "email-preferences": Settings,
  home: Home,
  homePage: Home,
  aboutPage: Info,
  schoolsPage: School,
  faqsPage: MessageCircleQuestion,
  pricingPage: Tag,
  libraryPage: Library,
  demoPage: CalendarCheck,
  partnerPage: Handshake,
  learnerHome: Smile,
  siteSettings: Settings,
  navigation: PanelsTopLeft,
  footer: LayoutTemplate,
  users: Users,
  roles: Settings,
  "audit-logs": Activity,
};

const GROUP_LABELS: Record<ContentGroup, string> = {
  collection: "Collection types",
  audience: "Audience",
  globals: "Globals",
};

function resolveEntityLabel(raw: unknown, fallbackSlug: string): string {
  if (typeof raw === "string" && raw.trim().length > 0) return raw.trim();
  if (raw && typeof raw === "object" && "en" in raw && typeof (raw as { en?: unknown }).en === "string") {
    return (raw as { en: string }).en;
  }
  return fallbackSlug;
}

function getArea(pathname: string, adminRoute: string): Area {
  if (pathname === adminRoute || pathname === `${adminRoute}/`) return "dashboard";
  if (pathname.startsWith(`${adminRoute}/collections/media`)) return "media";
  if (pathname.includes("/collections/users") || pathname.includes("/collections/roles") || pathname.includes("/collections/audit-logs") || pathname.startsWith(`${adminRoute}/invite-user`)) {
    return "settings";
  }
  return "content";
}

function isItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationLink({
  adminRoute,
  item,
  pathname,
  onNavigate,
}: {
  adminRoute: string;
  item: NavigationItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const href = formatAdminURL({
    adminRoute,
    path: item.kind === "global" ? `/globals/${item.slug}` : `/collections/${item.slug}`,
  });
  const active = isItemActive(pathname, href);
  const Icon = item.icon;

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`terralearn-admin-nav__item${active ? " terralearn-admin-nav__item--active" : ""}`}
      title={item.label}
      prefetch={false}
    >
      <Icon aria-hidden="true" className="terralearn-admin-nav__item-icon" />
      <span>{item.label}</span>
    </Link>
  );
}

export function PayloadAdminNav({ user, visibleEntities }: PayloadAdminNavProps) {
  const pathname = usePathname();
  const {
    config: {
      collections = [],
      globals = [],
      routes: { admin: adminRoute },
      admin: {
        routes: { account: accountRoute },
      },
    },
  } = useConfig();

  const { contentItems, settingsItems } = useMemo(() => {
    const visibleCollectionSet = new Set(visibleEntities?.collections ?? []);
    const visibleGlobalSet = new Set(visibleEntities?.globals ?? []);

    const builtContent: NavigationItem[] = [];
    const builtSettings: NavigationItem[] = [];

    for (const col of collections) {
      // Topics (sdg-goals) are edited from their subject in Categories.
      if (!visibleCollectionSet.has(col.slug) || col.slug === "media" || col.slug === "sdg-goals") continue;
      const label = resolveEntityLabel(col.labels?.plural, col.slug);
      const icon = SLUG_ICONS[col.slug] ?? FileText;
      if (SETTINGS_SLUGS.has(col.slug)) {
        builtSettings.push({ slug: col.slug, label, icon, group: "settings", kind: "collection" });
      } else if (AUDIENCE_SLUGS.has(col.slug)) {
        builtContent.push({ slug: col.slug, label, icon, group: "audience", kind: "collection" });
      } else {
        builtContent.push({ slug: col.slug, label, icon, group: "collection", kind: "collection" });
      }
    }

    for (const glb of globals) {
      if (!visibleGlobalSet.has(glb.slug)) continue;
      const label = resolveEntityLabel(glb.label, glb.slug);
      const icon = SLUG_ICONS[glb.slug] ?? Settings;
      builtContent.push({ slug: glb.slug, label, icon, group: "globals", kind: "global" });
    }

    return { contentItems: builtContent, settingsItems: builtSettings };
  }, [collections, globals, visibleEntities?.collections, visibleEntities?.globals]);

  const hasSettings = settingsItems.length > 0;
  const routeArea = getArea(pathname, adminRoute);
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const groupedContent = useMemo(
    () =>
      (Object.keys(GROUP_LABELS) as ContentGroup[])
        .map((group) => ({
          group,
          items: contentItems.filter(
            (item) =>
              item.group === group &&
              item.label.toLocaleLowerCase().includes(searchQuery.toLocaleLowerCase()),
          ),
        }))
        .filter(({ items }) => items.length > 0),
    [contentItems, searchQuery],
  );
  const filteredContentItems = useMemo(
    () => contentItems.filter((item) => item.label.toLocaleLowerCase().includes(searchQuery.toLocaleLowerCase())),
    [contentItems, searchQuery],
  );
  const activeArea = selectedArea ?? routeArea;
  const showSectionPanel = activeArea === "content" || activeArea === "settings";

  const isDashboardActive = routeArea === "dashboard";
  const isContentActive = activeArea === "content";
  const isMediaActive = routeArea === "media";
  const isSettingsActive = activeArea === "settings";
  const mediaHref = formatAdminURL({ adminRoute, path: "/collections/media" });
  const dashboardHref = adminRoute;
  const accountHref = formatAdminURL({ adminRoute, path: accountRoute });
  const displayName = typeof user?.name === "string" && user.name.trim().length > 0 ? user.name.trim() : "CMS account";

  return (
    <aside className="terralearn-admin-nav" data-active-area={activeArea} aria-label="TerraLearn CMS navigation">
      <nav className="terralearn-admin-nav__rail" aria-label="Main areas">
        <Link
          href={dashboardHref}
          aria-label="Dashboard"
          aria-current={isDashboardActive ? "page" : undefined}
          title="Dashboard"
          className={`terralearn-admin-nav__brand${isDashboardActive ? " terralearn-admin-nav__brand--active" : ""}`}
        >
          <Image src="/assets/terraSubMark.png" alt="TerraLearn" width={32} height={32} priority />
        </Link>
        <div className="terralearn-admin-nav__primary-links">
          <Link
            href={dashboardHref}
            aria-label="Dashboard"
            aria-current={isDashboardActive ? "page" : undefined}
            title="Dashboard"
            className={`terralearn-admin-nav__icon-link${isDashboardActive ? " terralearn-admin-nav__icon-link--active" : ""}`}
          >
            <LayoutDashboard aria-hidden="true" />
          </Link>
          <button
            type="button"
            aria-label="Content Manager"
            aria-pressed={isContentActive}
            title="Content Manager"
            onClick={() => setSelectedArea("content")}
            className={`terralearn-admin-nav__icon-link${isContentActive ? " terralearn-admin-nav__icon-link--active" : ""}`}
          >
            <BookOpenText aria-hidden="true" />
          </button>
          <Link
            href={mediaHref}
            aria-label="Media Library"
            aria-current={isMediaActive ? "page" : undefined}
            title="Media Library"
            className={`terralearn-admin-nav__icon-link${isMediaActive ? " terralearn-admin-nav__icon-link--active" : ""}`}
          >
            <ImageIcon aria-hidden="true" />
          </Link>
          {hasSettings ? (
            <button
              type="button"
              aria-label="Settings"
              aria-pressed={isSettingsActive}
              title="Settings"
              onClick={() => setSelectedArea("settings")}
              className={`terralearn-admin-nav__icon-link${isSettingsActive ? " terralearn-admin-nav__icon-link--active" : ""}`}
            >
              <Settings aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <div className="terralearn-admin-nav__account" title={displayName}>
          <Link href={accountHref} aria-label={displayName} title={displayName} className="terralearn-admin-nav__icon-link">
            <Account />
          </Link>
          <Logout />
        </div>
      </nav>

      <section className="terralearn-admin-nav__panel" aria-label={isSettingsActive ? "Settings" : "Content Manager"} hidden={!showSectionPanel}>
        {isSettingsActive ? (
          <>
            <header className="terralearn-admin-nav__panel-heading">
              <h2>Settings</h2>
              <span className="terralearn-admin-nav__count" aria-label={`${settingsItems.length} settings sections`}>
                {settingsItems.length}
              </span>
            </header>
            <p className="terralearn-admin-nav__group-heading">Administration panel</p>
            <nav className="terralearn-admin-nav__links" aria-label="Settings navigation">
              {settingsItems.map((item) => (
                <NavigationLink key={item.slug} adminRoute={adminRoute} item={item} pathname={pathname} />
              ))}
            </nav>
          </>
        ) : (
          <>
            <header className="terralearn-admin-nav__panel-heading">
              <h2>Content Manager</h2>
              <span className="terralearn-admin-nav__count" aria-label={`${contentItems.length} content sections`}>
                {contentItems.length}
              </span>
            </header>
            <label className="terralearn-admin-nav__search-label">
              <span className="sr-only">Search content sections</span>
              <input
                aria-label="Search content sections"
                autoComplete="off"
                className="terralearn-admin-nav__search"
                onChange={(event) => setSearchQuery(event.currentTarget.value)}
                placeholder="Search"
                type="search"
              />
            </label>
            {groupedContent.map(({ group, items }) => (
              <section className="terralearn-admin-nav__group" key={group} aria-label={GROUP_LABELS[group]}>
                <div className="terralearn-admin-nav__group-heading">
                  <span>{GROUP_LABELS[group]}</span>
                  <span className="terralearn-admin-nav__count" aria-label={`${items.length} sections`}>
                    {items.length}
                  </span>
                </div>
                <nav className="terralearn-admin-nav__links" aria-label={GROUP_LABELS[group]}>
                  {items.map((item) => (
                    <NavigationLink key={item.slug} adminRoute={adminRoute} item={item} pathname={pathname} />
                  ))}
                </nav>
              </section>
            ))}
          </>
        )}
      </section>

      <nav className="terralearn-admin-nav__mobile-subnav" aria-label={isSettingsActive ? "Settings navigation" : "Content Manager navigation"}>
        {isSettingsActive && showSectionPanel
          ? settingsItems.map((item) => (
              <NavigationLink key={item.slug} adminRoute={adminRoute} item={item} pathname={pathname} />
            ))
          : activeArea === "content" && filteredContentItems.map((item) => (
              <NavigationLink key={item.slug} adminRoute={adminRoute} item={item} pathname={pathname} />
            ))}
      </nav>
    </aside>
  );
}
