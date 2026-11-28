import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "./admin.css";

export default function AdminLogin() {
  const { admin, loading, signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!loading && admin) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await signIn(email, password);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to sign in. Please verify your credentials or ensure the API server and database are running."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        backgroundColor: "var(--adm-bg)",
        padding: "32px 20px",
      }}
    >
      <div style={{ position: "absolute", top: "24px", left: "24px" }}>
        <Link
          to="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "0.84rem",
            fontWeight: 600,
            color: "var(--adm-text-secondary)",
            textDecoration: "none",
          }}
        >
          <ArrowLeft size={16} />
          <span>Back to public website</span>
        </Link>
      </div>

      <div
        className="adm-card"
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "36px",
          boxShadow: "var(--adm-shadow-md)",
          borderRadius: "var(--adm-radius-lg)",
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              margin: "0 auto 14px",
              borderRadius: "12px",
              backgroundColor: "var(--adm-primary-subtle)",
              border: "1px solid var(--adm-primary-border)",
              color: "var(--adm-primary)",
              display: "grid",
              placeItems: "center",
              fontSize: "1.6rem",
              fontFamily: "var(--serif, serif)",
              fontWeight: 700,
            }}
          >
            ॐ
          </div>
          <span
            style={{
              fontSize: "0.72rem",
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "var(--adm-primary)",
              textTransform: "uppercase",
            }}
          >
            Sneh Ashram Administration
          </span>
          <h1
            style={{
              margin: "6px 0 4px",
              fontSize: "1.6rem",
              fontWeight: 700,
              color: "var(--adm-text-primary)",
              letterSpacing: "-0.02em",
            }}
          >
            Admin Sign In
          </h1>
          <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--adm-text-muted)" }}>
            Authenticate to access Ashram programmes, events, and records.
          </p>
        </div>

        {error && (
          <div
            style={{
              padding: "12px 14px",
              marginBottom: "20px",
              borderRadius: "var(--adm-radius)",
              backgroundColor: "var(--adm-danger-subtle)",
              border: "1px solid var(--adm-danger-border)",
              color: "var(--adm-danger)",
              fontSize: "0.82rem",
              lineHeight: 1.5,
            }}
            role="alert"
          >
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="adm-form-group">
            <label className="adm-label">Admin ID / Email</label>
            <div style={{ position: "relative" }}>
              <input
                type="email"
                required
                autoComplete="username"
                placeholder="admin@snehashram.org"
                className="adm-input"
                style={{ paddingLeft: "36px" }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Mail
                size={16}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--adm-text-subtle)",
                }}
              />
            </div>
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                className="adm-input"
                style={{ paddingLeft: "36px", paddingRight: "40px" }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Lock
                size={16}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--adm-text-subtle)",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--adm-text-subtle)",
                  display: "grid",
                  placeItems: "center",
                  padding: "4px",
                }}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="adm-btn adm-btn-primary"
            style={{ width: "100%", marginTop: "6px", padding: "11px" }}
            disabled={busy}
          >
            {busy ? "Authenticating…" : "Sign In to Admin Portal"}
          </button>
        </form>

        {/* Security footer */}
        <div
          style={{
            marginTop: "24px",
            paddingTop: "20px",
            borderTop: "1px solid var(--adm-border-subtle)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "0.74rem",
            color: "var(--adm-text-muted)",
            lineHeight: 1.5,
          }}
        >
          <ShieldCheck size={16} style={{ color: "var(--adm-sage)", flexShrink: 0 }} />
          <span>
            Sessions use an HTTP-only secure cookie and expire after 8 hours. There is no public registration.
          </span>
        </div>
      </div>
    </div>
  );
}
