import "server-only";

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required env var: ${key}`);
  return value;
}

export const env = {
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
  get RESEND_API_KEY()             { return requireEnv("RESEND_API_KEY"); },
  get RESEND_FROM_EMAIL()          { return process.env.RESEND_FROM_EMAIL ?? "hello@terralearn.org"; },
} as const;
