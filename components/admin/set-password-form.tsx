"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import Image from "next/image";
import { adminPath } from "@/lib/cms/routes";

interface Props {
  token: string;
}

export function SetPasswordForm({ token }: Props) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/users/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const body: unknown = await res.json();
      if (!res.ok) {
        const msg =
          typeof body === "object" &&
          body !== null &&
          "errors" in body &&
          Array.isArray((body as { errors: unknown[] }).errors) &&
          typeof (body as { errors: { message: string }[] }).errors[0]?.message === "string"
            ? (body as { errors: { message: string }[] }).errors[0]!.message
            : "This link may have expired. Request a new password reset.";
        setError(msg);
        return;
      }
      setDone(true);
      setTimeout(() => router.push(adminPath("/login")), 2000);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logoWrap}>
          <Image
            src="/terrasubmark/submark-green.png"
            alt="TerraLearn"
            width={40}
            height={40}
            style={{ objectFit: "contain" }}
          />
        </div>

        <header style={styles.header}>
          <h1 style={styles.heading}>
            {done ? "Password set!" : "Set your password"}
          </h1>
          <p style={styles.sub}>
            {done
              ? "Redirecting you to sign in…"
              : "Create a secure password for your TerraLearn CMS account."}
          </p>
        </header>

        {done ? (
          <div style={styles.successBox}>
            <CheckCircle2 style={{ width: "1.25rem", height: "1.25rem", flexShrink: 0 }} />
            <span>Your password has been set. Signing you in…</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate style={styles.form}>
            {error && (
              <div style={styles.errorBox} role="alert">
                <AlertCircle style={{ width: "1rem", height: "1rem", flexShrink: 0, marginTop: "2px" }} />
                <span>{error}</span>
              </div>
            )}

            {/* Password */}
            <div>
              <label htmlFor="set-password" style={styles.label}>
                New password
              </label>
              <div style={{ position: "relative" }}>
                <input
                  id="set-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="At least 8 characters"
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
                >
                  {showPassword
                    ? <EyeOff style={{ width: "1rem", height: "1rem" }} aria-hidden="true" />
                    : <Eye style={{ width: "1rem", height: "1rem" }} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="set-confirm" style={styles.label}>
                Confirm password
              </label>
              <div style={{ position: "relative" }}>
                <input
                  id="set-confirm"
                  type={showConfirm ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  disabled={loading}
                  placeholder="Repeat your password"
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
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                  aria-pressed={showConfirm}
                  onClick={() => setShowConfirm((v) => !v)}
                  style={styles.eyeBtn}
                >
                  {showConfirm
                    ? <EyeOff style={{ width: "1rem", height: "1rem" }} aria-hidden="true" />
                    : <Eye style={{ width: "1rem", height: "1rem" }} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              style={{ ...styles.submitBtn, background: loading ? "#5eead4" : "#0d9488" }}
              onMouseOver={(e) => {
                if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#0f766e";
              }}
              onMouseOut={(e) => {
                if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#0d9488";
              }}
            >
              {loading ? (
                <>
                  <Loader2 style={{ width: "1rem", height: "1rem", animation: "spin 1s linear infinite" }} aria-hidden="true" />
                  Setting password…
                </>
              ) : "Set password"}
            </button>
          </form>
        )}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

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
  logoWrap: {
    display: "flex",
    justifyContent: "center",
    marginBottom: "1.25rem",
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
  } as React.CSSProperties,
  successBox: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    color: "#166534",
    padding: "1rem",
    borderRadius: "0.75rem",
    fontSize: "0.875rem",
    fontWeight: 500,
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
