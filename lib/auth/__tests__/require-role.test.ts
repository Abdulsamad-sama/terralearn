import { describe, it, expect, vi, beforeEach } from "vitest";
import { requireRole, requireAdmin, requireEditor } from "@/lib/_legacy/auth-check";
import { auth } from "@/lib/auth";

vi.mock("server-only", () => ({}));

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
  },
}));

type MockSession = Awaited<ReturnType<typeof auth.api.getSession>>;

function createMockSession(userId: string, role: string | null): MockSession {
  return {
    session: {
      id: "session_1",
      createdAt: new Date(),
      updatedAt: new Date(),
      userId,
      expiresAt: new Date(Date.now() + 3600 * 1000),
      token: "mock_token",
    },
    user: {
      id: userId,
      email: `${userId}@example.com`,
      emailVerified: true,
      name: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
      role: role ?? undefined,
    },
  } as unknown as MockSession;
}

describe("requireRole authorization guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects unauthenticated users to /login", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValueOnce(null);

    await expect(requireRole("ADMIN")).rejects.toThrow("REDIRECT:/login");
  });

  it("redirects authenticated users without the required role to /", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValueOnce(createMockSession("user_editor", "EDITOR"));

    // EDITOR trying to access ADMIN-only route
    await expect(requireRole("ADMIN")).rejects.toThrow("REDIRECT:/");
  });

  it("redirects authenticated users with missing role to /", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValueOnce(createMockSession("user_norole", null));

    await expect(requireRole("ADMIN", "EDITOR")).rejects.toThrow("REDIRECT:/");
  });

  it("returns user ID when user has the exact required role", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValueOnce(createMockSession("user_admin", "ADMIN"));

    const userId = await requireRole("ADMIN");
    expect(userId).toBe("user_admin");
  });

  it("returns user ID when user has one of multiple allowed roles", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValueOnce(createMockSession("user_editor", "EDITOR"));

    const userId = await requireRole("ADMIN", "EDITOR");
    expect(userId).toBe("user_editor");
  });

  it("requireAdmin helper requires ADMIN role", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValueOnce(createMockSession("admin_id", "ADMIN"));

    const userId = await requireAdmin();
    expect(userId).toBe("admin_id");
  });

  it("requireEditor helper allows both ADMIN and EDITOR roles", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValueOnce(createMockSession("editor_id", "EDITOR"));

    const editorId = await requireEditor();
    expect(editorId).toBe("editor_id");

    vi.mocked(auth.api.getSession).mockResolvedValueOnce(createMockSession("admin_id", "ADMIN"));

    const adminId = await requireEditor();
    expect(adminId).toBe("admin_id");
  });
});
