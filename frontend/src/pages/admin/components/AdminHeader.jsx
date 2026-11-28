import React, { useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { Menu, LogOut, ChevronRight, Globe, User } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../context/ToastContext";

const breadcrumbMap = {
  "/admin": "Overview",
  "/admin/events": "Events",
  "/admin/programs": "Programmes",
  "/admin/volunteers": "Volunteers",
  "/admin/donations": "Donation Records",
  "/admin/impact": "Impact Metrics",
};

export default function AdminHeader({ onOpenMobile }) {
  const { pathname } = useLocation();
  const { admin, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const currentPage = breadcrumbMap[pathname] || "Administration";

  const handleSignOut = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      showToast("Signed out successfully", "info");
      navigate("/admin/login");
    } catch {
      showToast("Failed to end session. Please retry.", "error");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="adm-header">
      <div className="adm-header-left">
        <button
          className="adm-btn-icon adm-mobile-toggle"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <div className="adm-header-breadcrumbs">
          <span>Admin</span>
          <ChevronRight size={14} style={{ color: "var(--adm-text-subtle)" }} />
          <span className="adm-breadcrumb-active">{currentPage}</span>
        </div>
      </div>

      <div className="adm-header-right">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="adm-btn adm-btn-secondary adm-btn-sm"
          title="Open public website in new tab"
        >
          <Globe size={14} />
          <span>Live Site</span>
        </Link>

        <div style={{ width: "1px", height: "20px", background: "var(--adm-border)" }} />

        <button
          onClick={handleSignOut}
          disabled={loggingOut}
          className="adm-btn adm-btn-ghost adm-btn-sm"
          title="Sign out of administration"
        >
          <LogOut size={15} />
          <span>Sign out</span>
        </button>
      </div>
    </header>
  );
}
