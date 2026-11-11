"use client";

/**
 * Custom Payload CMS login view — replaces the default Payload login UI.
 * Matches the old TerraLearn login design: clean card, Google OAuth, show/hide password.
 *
 * Payload mounts this component at /admin/login via admin.components.views.login.
 * Auth posts to Payload's REST endpoint /api/users/login so the session cookie
 * is set by Payload itself (same as the public /login page).
 */

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  state_mismatch: "Google sign-in expired or was interrupted. Please try again.",
  no_code: "Google did not return a sign-in code. Please try again.",
  oauth_failed: "Google sign-in failed. Please try again.",
  unverified_email: "Your Google email address is not verified.",
  not_provisioned: "Your Google account isn't linked to a CMS account. Ask an Admin to invite you.",
  account_disabled: "This account has been disabled. Contact an Admin.",
  no_role: "Your account has no role assigned yet. Ask an Admin to assign one.",
  auth_failed: "Sign-in could not be completed. Please try again.",
};

// ─── Inner form — needs Suspense because of useSearchParams ───────────────────

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams?.get("redirect") ?? "/admin";
  const errorCode = searchParams?.get("error");
  const oauthMessage = errorCode ? OAUTH_ERROR_MESSAGES[errorCode] : undefined;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        // Generic — never hint whether the email exists
        setError("Invalid email or password. Please try again.");
        return;
      }

      router.replace(redirectTo);
      router.refresh();
    } catch {
      setError("Something went wrong. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    window.location.assign("/api/auth/google");
  };

  return (
    <div style={styles.card}>
      {/* TerraLearn logo */}
      <div style={styles.header}>
        <Image
          src="/assets/logo.png"
          alt="TerraLearn"
          width={160}
          height={43}
          priority
          style={{ display: "block", margin: "0 auto 1.25rem" }}
        />
        <h1 style={styles.heading}>Welcome back</h1>
        <p style={styles.sub}>Sign in to TerraLearn CMS</p>
      </div>

      {/* Google OAuth */}
      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleSignIn}
        style={{ ...styles.googleBtn, opacity: loading ? 0.5 : 1 }}
        onMouseOver={(e) => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#f8fafc"; }}
        onMouseOut={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "white"; }}
      >
        <svg viewBox="0 0 24 24" style={{ width: "1rem", height: "1rem" }} aria-hidden="true">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        Continue with Google
      </button>

      {/* Divider */}
      <div style={styles.divider}>
        <div style={styles.dividerLine} />
        <span style={styles.dividerText}>Or continue with email</span>
        <div style={styles.dividerLine} />
      </div>

      {/* Error messages */}
      {error && (
        <div role="alert" style={styles.errorBox}>
          <AlertCircle style={{ width: "1rem", height: "1rem", flexShrink: 0, marginTop: "0.125rem" }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {oauthMessage && (
        <p style={styles.oauthError}>{oauthMessage}</p>
      )}

      {/* Form */}
      <form onSubmit={handleLogin} noValidate style={styles.form}>
        {/* Email */}
        <div>
          <label htmlFor="cms-email" style={styles.label}>Email address</label>
          <input
            id="cms-email"
            type="email"
            required
            autoFocus
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            style={{ ...styles.input, opacity: loading ? 0.5 : 1 }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#0d9488";
              e.currentTarget.style.boxShadow = "0 0 0 3px rgba(13,148,136,0.12)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.boxShadow = "none";
            }}
          />
        </div>

        {/* Password with show/hide toggle */}
        <div>
          <div style={styles.passwordHeader}>
            <label htmlFor="cms-password" style={styles.label}>Password</label>
            <Link href="/admin/forgot-password" style={styles.forgotLink}>
              Forgot password?
            </Link>
          </div>
          <div style={{ position: "relative" }}>
            <input
              id="cms-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              style={{ ...styles.input, paddingRight: "2.75rem", opacity: loading ? 0.5 : 1 }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#0d9488";
                e.currentTarget.style.boxShadow = "0 0 0 3px rgba(13,148,136,0.12)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "#e2e8f0";
                e.currentTarget.style.boxShadow = "none";
              }}
            />
            <button
              type="button"
              tabIndex={-1}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
              style={styles.eyeBtn}
              onMouseOver={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#475569"; }}
              onMouseOut={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#94a3b8"; }}
            >
              {showPassword
                ? <EyeOff style={{ width: "1rem", height: "1rem" }} aria-hidden="true" />
                : <Eye style={{ width: "1rem", height: "1rem" }} aria-hidden="true" />
              }
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          style={{ ...styles.submitBtn, background: loading ? "#5eead4" : "#0d9488" }}
          onMouseOver={(e) => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#0f766e"; }}
          onMouseOut={(e) => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#0d9488"; }}
        >
          {loading ? (
            <>
              <Loader2 style={{ width: "1rem", height: "1rem", animation: "spin 1s linear infinite" }} aria-hidden="true" />
              Signing in…
            </>
          ) : "Sign in"}
        </button>
      </form>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── Shell / page wrapper (exported — this is what Payload registers) ─────────

export function CMSLoginView() {
  return (
    <div style={styles.page}>
      <Suspense fallback={<div style={styles.card} />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}

// ─── Shared style tokens ──────────────────────────────────────────────────────

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #f0fdf4 0%, #f8fafc 50%, #f0fdfa 100%)",
    padding: "1.5rem",
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  } as React.CSSProperties,

  card: {
    width: "100%",
    maxWidth: "400px",
    background: "white",
    borderRadius: "1.25rem",
    padding: "2.5rem 2rem",
    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -2px rgba(0,0,0,0.05)",
    border: "1px solid #f1f5f9",
  } as React.CSSProperties,

  header: {
    textAlign: "center",
    marginBottom: "1.75rem",
  } as React.CSSProperties,

  heading: {
    fontSize: "1.375rem",
    fontWeight: 700,
    color: "#0f172a",
    margin: 0,
  } as React.CSSProperties,

  sub: {
    marginTop: "0.375rem",
    fontSize: "0.875rem",
    color: "#64748b",
    margin: "0.375rem 0 0",
  } as React.CSSProperties,

  googleBtn: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.625rem",
    padding: "0.625rem 1rem",
    borderRadius: "0.75rem",
    border: "1px solid #e2e8f0",
    background: "white",
    color: "#334155",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.15s",
    marginBottom: "1.25rem",
    boxSizing: "border-box",
  } as React.CSSProperties,

  divider: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    marginBottom: "1.25rem",
  } as React.CSSProperties,

  dividerLine: { flex: 1, height: "1px", background: "#e2e8f0" } as React.CSSProperties,

  dividerText: {
    fontSize: "0.75rem",
    color: "#94a3b8",
    whiteSpace: "nowrap",
  } as React.CSSProperties,

  errorBox: {
    display: "flex",
    alignItems: "flex-start",
    gap: "0.5rem",
    background: "#fef2f2",
    border: "1px solid #fee2e2",
    color: "#dc2626",
    padding: "0.75rem",
    borderRadius: "0.75rem",
    fontSize: "0.875rem",
    marginBottom: "1rem",
  } as React.CSSProperties,

  oauthError: {
    textAlign: "center",
    fontSize: "0.75rem",
    color: "#dc2626",
    margin: "0 0 0.75rem",
  } as React.CSSProperties,

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  } as React.CSSProperties,

  label: {
    display: "block",
    fontSize: "0.875rem",
    fontWeight: 500,
    color: "#334155",
    marginBottom: "0.375rem",
  } as React.CSSProperties,

  input: {
    width: "100%",
    borderRadius: "0.75rem",
    border: "1px solid #e2e8f0",
    background: "white",
    padding: "0.625rem 0.875rem",
    fontSize: "0.875rem",
    color: "#0f172a",
    outline: "none",
    transition: "border-color 0.15s, box-shadow 0.15s",
    boxSizing: "border-box",
  } as React.CSSProperties,

  passwordHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "0.375rem",
  } as React.CSSProperties,

  forgotLink: {
    fontSize: "0.75rem",
    fontWeight: 500,
    color: "#0d9488",
    textDecoration: "none",
  } as React.CSSProperties,

  eyeBtn: {
    position: "absolute",
    top: 0,
    right: 0,
    height: "100%",
    padding: "0 0.75rem",
    display: "flex",
    alignItems: "center",
    color: "#94a3b8",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "color 0.15s",
  } as React.CSSProperties,

  submitBtn: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    borderRadius: "0.75rem",
    color: "white",
    padding: "0.625rem 1rem",
    fontSize: "0.875rem",
    fontWeight: 600,
    border: "none",
    cursor: "pointer",
    transition: "background 0.15s",
    marginTop: "0.25rem",
  } as React.CSSProperties,
} as const;
