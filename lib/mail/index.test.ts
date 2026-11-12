import { afterEach, describe, expect, it, vi } from "vitest";
import { buildPasswordResetEmail, buildUserInvitationEmail } from "@/lib/email";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Payload account emails", () => {
  it("builds reset links from the validated server URL and safely encodes tokens", () => {
    vi.stubEnv("NEXT_PUBLIC_SERVER_URL", "https://admin.example.test");

    const message = buildPasswordResetEmail('token<&"');

    expect(message.subject).toBe("Reset your TerraLearn CMS password");
    expect(message.html).toContain("https://admin.example.test/admin/reset/token%3C%26%22");
    expect(message.html).not.toContain('token<&"');
  });

  describe("buildUserInvitationEmail", () => {
    it("builds a complete invitation email with URL-encoded token and correct links", () => {
      vi.stubEnv("NEXT_PUBLIC_SERVER_URL", "https://admin.example.test");

      const message = buildUserInvitationEmail({
        name: "Jane Doe",
        roleName: "Editor",
        invitedBy: "Admin Alice",
        email: "jane@example.test",
        token: "token/with+special=chars&more",
        expiresInHours: 72,
      });

      expect(message.subject).toBe("You're invited to the TerraLearn CMS");

      // Reset link with URL-encoded token
      const expectedResetUrl =
        "https://admin.example.test/admin/reset/" +
        encodeURIComponent("token/with+special=chars&more");
      expect(message.html).toContain(expectedResetUrl);
      expect(message.text).toContain(expectedResetUrl);

      // Login URL ends with /admin/login
      expect(message.html).toContain("https://admin.example.test/admin/login");
      expect(message.text).toContain("https://admin.example.test/admin/login");

      // States the expiry hours
      expect(message.html).toContain("72 hours");
      expect(message.text).toContain("72 hours");

      // Greets by name, shows inviter, role, and email
      expect(message.html).toContain("Jane Doe");
      expect(message.html).toContain("Admin Alice");
      expect(message.html).toContain("Editor");
      expect(message.html).toContain("jane@example.test");

      // Clear instruction text
      expect(message.html).toContain(
        "If the link has expired, open the sign-in page and choose Forgot password.",
      );
      expect(message.html).toContain(
        "If you did not expect this invitation, ignore this email.",
      );

      // No /cms path anywhere
      expect(message.html).not.toContain("/cms");
      expect(message.text).not.toContain("/cms");

      // No password wording (e.g. temporary password or password=)
      expect(message.html).not.toMatch(/temporary password|your password is/i);
      expect(message.text).not.toMatch(/temporary password|your password is/i);
    });

    it("escapes dynamic values in HTML like <script>alert(1)</script>", () => {
      vi.stubEnv("NEXT_PUBLIC_SERVER_URL", "https://admin.example.test");

      const message = buildUserInvitationEmail({
        name: '<script>alert("name")</script>',
        roleName: '<b>Role</b> & "quotes"',
        invitedBy: '<img src=x onerror=alert(1)>',
        email: "malicious<tag>@example.test",
        token: "safe-token-123",
        expiresInHours: 72,
      });

      expect(message.html).not.toContain("<script>");
      expect(message.html).toContain("&lt;script&gt;alert(&quot;name&quot;)&lt;/script&gt;");
      expect(message.html).not.toContain("<img src=x");
      expect(message.html).toContain("&lt;img src=x onerror=alert(1)&gt;");
      expect(message.html).toContain("&lt;b&gt;Role&lt;/b&gt; &amp; &quot;quotes&quot;");
      expect(message.html).toContain("malicious&lt;tag&gt;@example.test");
    });
  });
});
