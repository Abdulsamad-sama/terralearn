import { describe, expect, it } from "vitest";
import { ADMIN_ROUTE, adminPath } from "./routes";

describe("adminPath", () => {
  it("exports ADMIN_ROUTE as /admin", () => {
    expect(ADMIN_ROUTE).toBe("/admin");
  });

  it("returns /admin when called with no arguments or empty string", () => {
    expect(adminPath()).toBe("/admin");
    expect(adminPath("")).toBe("/admin");
  });

  it("returns /admin when called with a single slash", () => {
    expect(adminPath("/")).toBe("/admin");
  });

  it("ensures exactly one slash between /admin and leading slash paths", () => {
    expect(adminPath("/login")).toBe("/admin/login");
    expect(adminPath("/invite-user")).toBe("/admin/invite-user");
    expect(adminPath("/collections/users")).toBe("/admin/collections/users");
  });

  it("ensures exactly one slash between /admin and paths without leading slash", () => {
    expect(adminPath("login")).toBe("/admin/login");
    expect(adminPath("invite-user")).toBe("/admin/invite-user");
    expect(adminPath("reset/test-token")).toBe("/admin/reset/test-token");
  });

  it("handles paths with query parameters correctly", () => {
    expect(adminPath("/login?redirect=%2Fadmin%2Finvite-user")).toBe(
      "/admin/login?redirect=%2Fadmin%2Finvite-user",
    );
  });
});

