import "server-only";

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required env var: ${key}`);
  return value;
}

function requireSecret(key: string): string {
  const value = requireEnv(key);
  if (value.length < 32) throw new Error(`${key} must be at least 32 characters long`);
  return value;
}

function requirePayloadDatabaseUrl(): string {
  const payloadDatabaseUrl = new URL(requireEnv("PAYLOAD_DATABASE_URL"));
  const legacyDatabaseUrl = process.env.DATABASE_URL;
  if (legacyDatabaseUrl) {
    const legacyTarget = new URL(legacyDatabaseUrl);
    const targetsSameDatabase =
      payloadDatabaseUrl.hostname === legacyTarget.hostname &&
      payloadDatabaseUrl.port === legacyTarget.port &&
      payloadDatabaseUrl.pathname === legacyTarget.pathname;
    if (targetsSameDatabase) {
      throw new Error("PAYLOAD_DATABASE_URL must target a separate database from DATABASE_URL");
    }
  }

  const sslMode = payloadDatabaseUrl.searchParams.get("sslmode");
  if (sslMode && ["prefer", "require", "verify-ca"].includes(sslMode)) {
    payloadDatabaseUrl.searchParams.set("sslmode", "verify-full");
  }

  return payloadDatabaseUrl.toString();
}

function requireServerUrl(): string {
  const value = requireEnv("NEXT_PUBLIC_SERVER_URL");
  try {
    return new URL(value).origin;
  } catch {
    throw new Error("NEXT_PUBLIC_SERVER_URL must be a valid absolute URL");
  }
}

export const env = {
  get PAYLOAD_SECRET()            { return requireSecret("PAYLOAD_SECRET"); },
  get PAYLOAD_DATABASE_URL()      { return requirePayloadDatabaseUrl(); },
  get NEXT_PUBLIC_SERVER_URL()    { return requireServerUrl(); },
  get PREVIEW_SECRET()            { return requireSecret("PREVIEW_SECRET"); },
  get BETTER_AUTH_URL()            { return requireEnv("BETTER_AUTH_URL"); },
  get BETTER_AUTH_SECRET()         { return requireEnv("BETTER_AUTH_SECRET"); },
  get BETTER_AUTH_TRUSTED_ORIGINS(){ return process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? ""; },
  get GOOGLE_CLIENT_ID()           { return requireEnv("GOOGLE_CLIENT_ID"); },
  get GOOGLE_CLIENT_SECRET()       { return requireEnv("GOOGLE_CLIENT_SECRET"); },
  get DATABASE_URL()               { return requireEnv("DATABASE_URL"); },
  get MUX_TOKEN_ID()               { return requireEnv("MUX_TOKEN_ID"); },
  get MUX_TOKEN_SECRET()           { return requireEnv("MUX_TOKEN_SECRET"); },
  get MUX_WEBHOOK_SECRET()         { return requireEnv("MUX_WEBHOOK_SECRET"); },
  get R2_ACCOUNT_ID()              { return process.env.R2_ACCOUNT_ID ?? requireEnv("CLOUDFLARE_ACCOUNT_ID"); },
  get R2_ACCESS_KEY_ID()           { return process.env.R2_ACCESS_KEY_ID ?? requireEnv("CLOUDFLARE_R2_ACCESS_KEY_ID"); },
  get R2_SECRET_ACCESS_KEY()       { return process.env.R2_SECRET_ACCESS_KEY ?? requireEnv("CLOUDFLARE_R2_SECRET_ACCESS_KEY"); },
  get R2_BUCKET_NAME()             { return process.env.R2_BUCKET_NAME ?? requireEnv("CLOUDFLARE_R2_BUCKET_NAME"); },
  get R2_PUBLIC_URL()              { return process.env.R2_PUBLIC_URL ?? requireEnv("CLOUDFLARE_R2_PUBLIC_URL"); },
  /**
   * Resolved S3-compatible endpoint for Cloudflare R2.
   * Handles two common env layouts:
   *   1. CLOUDFLARE_ACCOUNT_ID = "abc123" (bare account ID) → builds endpoint URL
   *   2. CLOUDFLARE_ACCOUNT_ID = "https://abc123.r2.cloudflarestorage.com" (already a URL)
   */
  get R2_ENDPOINT(): string {
    const accountId = process.env.R2_ACCOUNT_ID ?? process.env.CLOUDFLARE_ACCOUNT_ID ?? "";
    if (!/^[a-f\d]{32}$/i.test(accountId)) {
      throw new Error("CLOUDFLARE_ACCOUNT_ID must be a 32-character hexadecimal Cloudflare account ID");
    }
    return `https://${accountId}.r2.cloudflarestorage.com`;
  },
  get RESEND_API_KEY()             { return requireEnv("RESEND_API_KEY"); },
  get RESEND_FROM_EMAIL()          { return process.env.RESEND_FROM_EMAIL ?? "hello@terralearn.org"; },
} as const;
