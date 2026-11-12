import { afterEach, describe, expect, it, vi } from "vitest";
import { buildPasswordResetEmail, buildUserInvitationEmail } from "@/lib/email";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Payload account emails", () => {
  it("builds reset links from the validated server URL and safely encodes tokens", () => {
    vi.stubEnv("NEXT_PUBLIC_SERVER_URL", "https://cms.example.test");

    const message = buildPasswordResetEmail('token<&"');

    expect(message.subject).toBe("Reset your TerraLearn CMS password");
    expect(message.html).toContain("https://cms.example.test/admin/reset/token%3C%26%22");
    expect(message.html).not.toContain('token<&"');
  });

  it("keeps invitation copy in the mail module and never includes a password", () => {
    vi.stubEnv("NEXT_PUBLIC_SERVER_URL", "https://cms.example.test");

    const message = buildUserInvitationEmail("one-time-reset-token");

    expect(message.subject).toBe("Set your TerraLearn CMS password");
    expect(message.html).toContain("Set your password");
    expect(message.html).toContain("/admin/reset/one-time-reset-token");
    expect(message.html).not.toContain("password=");
  });
});