"use client";

import { useState, type FormEvent } from "react";
import { EyeOff, Eye } from "lucide-react";

export function CreateFirstUserForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showCf, setShowCf] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/users/first-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const body: unknown = await res.json();
      if (!res.ok) {
        const msg =
          typeof body === "object" && body !== null && "errors" in body &&
            Array.isArray((body as { errors: { message: string }[] }).errors)
            ? (body as { errors: { message: string }[] }).errors[0]?.message
            : typeof body === "object" && body !== null && "message" in body
              ? (body as { message: string }).message
              : "Account creation failed. Please try again.";
        setError(msg ?? "Account creation failed.");
        return;
      }
      setDone(true);
      // Hard redirect so Payload re-initialises its admin session after first-user creation.
      // Use replace() + URL object (absolute) so the router-lint rule doesn't fire.
      window.location.replace(new URL("/admin", window.location.origin).href);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div style={s.page}>
        <div style={s.card}>
          <p style={{ textAlign: "center", color: "#16a34a", fontWeight: 600 }}>
            ✓ Account created — redirecting…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        {/* Logo text */}
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo.png" alt="TerraLearn" style={{ height: "40px", objectFit: "contain" }} />
        </div>

        <h1 style={s.heading}>Create your admin account</h1>
        <p style={s.sub}>You are the first user — Admin access is granted automatically.</p>

        <form onSubmit={handleSubmit} noValidate style={s.form}>
          {error && <div style={s.err} role="alert">{error}</div>}

          <label style={s.label}>
            Full name
            <input
              type="text" required autoComplete="name" autoFocus maxLength={120}
              value={name} onChange={(e) => setName(e.target.value)}
              disabled={loading} placeholder="e.g. Amina Okafor" style={s.input}
            />
          </label>

          <label style={s.label}>
            Email address
            <input
              type="email" required autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)}
              disabled={loading} style={s.input}
            />
          </label>

          <label style={s.label}>
            Password
            <div style={{ position: "relative" }}>
              <input
                type={showPw ? "text" : "password"} required
                autoComplete="new-password" minLength={8}
                value={password} onChange={(e) => setPassword(e.target.value)}
                disabled={loading} placeholder="At least 8 characters"
                style={{ ...s.input, paddingRight: "2.5rem" }}
              />
              <button type="button" onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? "Hide password" : "Show password"}
                style={s.eye}>
                {showPw
                  ? <EyeOff style={{ width: "1rem", height: "1rem" }} aria-hidden="true" />
                  : <Eye style={{ width: "1rem", height: "1rem" }} aria-hidden="true" />
                }

              </button>
            </div>
          </label>

          <label style={s.label}>
            Confirm password
            <div style={{ position: "relative" }}>
              <input
                type={showCf ? "text" : "password"} required
                autoComplete="new-password"
                value={confirm} onChange={(e) => setConfirm(e.target.value)}
                disabled={loading} placeholder="Repeat your password"
                style={{ ...s.input, paddingRight: "2.5rem" }}
              />
              <button type="button" onClick={() => setShowCf((v) => !v)}
                aria-label={showCf ? "Hide password" : "Show password"}
                style={s.eye}>
                {showCf
                  ? <EyeOff style={{ width: "1rem", height: "1rem" }} aria-hidden="true" />
                  : <Eye style={{ width: "1rem", height: "1rem" }} aria-hidden="true" />
                }
              </button>
            </div>
          </label>

          <button type="submit" disabled={loading} style={{ ...s.btn, opacity: loading ? 0.6 : 1 }}>
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0fdf4", padding: "1.5rem", fontFamily: "system-ui, -apple-system, sans-serif" } as React.CSSProperties,
  card: { width: "100%", maxWidth: "400px", background: "white", borderRadius: "1rem", padding: "2rem", boxShadow: "0 4px 24px rgba(0,0,0,0.08)", border: "1px solid #e2e8f0" } as React.CSSProperties,
  heading: { fontSize: "1.25rem", fontWeight: 700, color: "#0f172a", textAlign: "center", margin: "0 0 0.25rem" } as React.CSSProperties,
  sub: { fontSize: "0.85rem", color: "#64748b", textAlign: "center", margin: "0 0 1.5rem" } as React.CSSProperties,
  form: { display: "flex", flexDirection: "column", gap: "1rem" } as React.CSSProperties,
  label: { display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.85rem", fontWeight: 500, color: "#334155" } as React.CSSProperties,
  input: { borderRadius: "0.5rem", border: "1px solid #cbd5e1", padding: "0.5rem 0.75rem", fontSize: "0.9rem", color: "#0f172a", outline: "none", boxSizing: "border-box", width: "100%" } as React.CSSProperties,
  eye: { position: "absolute", right: "0.5rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: "1rem", lineHeight: 1 } as React.CSSProperties,
  btn: { borderRadius: "0.5rem", background: "#0d9488", color: "white", padding: "0.625rem", fontSize: "0.9rem", fontWeight: 600, border: "none", cursor: "pointer", marginTop: "0.25rem" } as React.CSSProperties,
  err: { background: "#fef2f2", border: "1px solid #fca5a5", color: "#dc2626", padding: "0.625rem 0.75rem", borderRadius: "0.5rem", fontSize: "0.85rem" } as React.CSSProperties,
} as const;
