import { afterEach, describe, expect, it, vi } from "vitest";
import { passwordResetEmail, sendAuthEmail, verifyEmailEmail } from "../email";

const url = "https://learn.terralearn.org/reset-password?token=abc";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("account emails", () => {
  it("builds the reset email with the link and the person's name, made safe for HTML", () => {
    const email = passwordResetEmail({ email: "ada@example.com", name: "Ada <b>" }, url);
    expect(email.to).toBe("ada@example.com");
    expect(email.subject).toBe("Reset your TerraLearn password");
    expect(email.html).toContain('href="https://learn.terralearn.org/reset-password?token=abc"');
    expect(email.html).toContain("Hello Ada &lt;b&gt;,");
    expect(email.html).not.toContain("<b>,");
    expect(email.text).toContain(url);
    expect(verifyEmailEmail({ email: "ada@example.com" }, url).text).toContain("Hello,");
  });

  it("sends through Resend with the key and sender from the settings", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "TerraLearn <hello@terralearn.org>");
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    await sendAuthEmail(passwordResetEmail({ email: "ada@example.com" }, url), fetchImpl);
    const [address, init] = fetchImpl.mock.calls[0] ?? [];
    expect(address).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer re_test");
    expect(JSON.parse(init.body)).toMatchObject({ from: "TerraLearn <hello@terralearn.org>", to: ["ada@example.com"] });
  });

  it("fails loudly when Resend refuses", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "hello@terralearn.org");
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 422 }));
    await expect(sendAuthEmail(passwordResetEmail({ email: "ada@example.com" }, url), fetchImpl)).rejects.toThrow("status 422");
  });

  it("refuses in production without a key, and never logs the link there", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    await expect(sendAuthEmail(passwordResetEmail({ email: "ada@example.com" }, url))).rejects.toThrow("RESEND_API_KEY");
    expect(log).not.toHaveBeenCalled();
  });

  it("skips children's stand-in addresses", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "hello@terralearn.org");
    const fetchImpl = vi.fn();
    await sendAuthEmail(passwordResetEmail({ email: "tl-abc234@learners.invalid" }, url), fetchImpl);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
