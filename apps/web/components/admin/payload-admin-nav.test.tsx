import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/globals/navigation",
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => <img {...props} alt={String(props.alt ?? "")} />,
}));

vi.mock("@payloadcms/ui", () => ({
  Account: () => <span>Account</span>,
  Logout: () => <button type="button">Logout</button>,
  useConfig: () => ({
    config: {
      routes: { admin: "/admin" },
      admin: { routes: { account: "/account" } },
      collections: [
        { slug: "videos", labels: { plural: "Videos" } },
        { slug: "pages", labels: { plural: "Pages" } },
        { slug: "media", labels: { plural: "Media" } },
        { slug: "subscribers", labels: { plural: "Subscribers" } },
        { slug: "users", labels: { plural: "Users" } },
        { slug: "roles", labels: { plural: "Roles" } },
      ],
      globals: [
        { slug: "home", label: "Home" },
        { slug: "siteSettings", label: "Site Settings" },
        { slug: "navigation", label: "Navigation" },
        { slug: "footer", label: "Footer" },
      ],
    },
  }),
}));

import { PayloadAdminNav } from "./payload-admin-nav";

describe("PayloadAdminNav", () => {
  it("builds visible collections and a Globals group with /admin/globals/<slug> links", () => {
    const html = renderToStaticMarkup(
      <PayloadAdminNav
        user={{ id: 1, name: "Admin", email: "admin@terralearn.org" } as never}
        visibleEntities={{
          collections: ["videos", "pages", "media", "subscribers", "users", "roles"],
          globals: ["home", "siteSettings", "navigation", "footer"],
        }}
      />,
    );

    expect(html).toContain("Globals");
    expect(html).toContain('href="/admin/globals/home"');
    expect(html).toContain('href="/admin/globals/siteSettings"');
    expect(html).toContain('href="/admin/globals/navigation"');
    expect(html).toContain('href="/admin/globals/footer"');
    expect(html).toContain("Navigation");
    expect(html).toContain("Footer");
    expect(html).toContain('href="/admin/collections/videos"');
    expect(html).toContain('href="/admin/collections/subscribers"');
    expect(html).not.toContain("Single types");
  });
});

