import React from "react";
import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  Users,
  IndianRupee,
  Activity,
  ExternalLink,
  X,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";

export default function AdminSidebar({ mobileOpen, onCloseMobile, newVolunteersCount = 0 }) {
  const { admin } = useAuth();

  const navItems = [
    { label: "Overview", to: "/admin", icon: LayoutDashboard, end: true },
    { label: "Events", to: "/admin/events", icon: Calendar },
    { label: "Programmes", to: "/admin/programs", icon: BookOpen },
    {
      label: "Volunteers",
      to: "/admin/volunteers",
      icon: Users,
      badge: newVolunteersCount > 0 ? newVolunteersCount : null,
    },
    { label: "Donations", to: "/admin/donations", icon: IndianRupee },
    { label: "Impact Metrics", to: "/admin/impact", icon: Activity },
  ];

  return (
    <>
      {mobileOpen && <div className="adm-sidebar-overlay" onClick={onCloseMobile} />}
      <aside className={`adm-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="adm-sidebar-header">
          <Link to="/admin" className="adm-sidebar-brand" onClick={onCloseMobile}>
            <span className="adm-brand-symbol">ॐ</span>
            <div className="adm-brand-text">
              <span className="adm-brand-title">Sneh Ashram</span>
              <span className="adm-brand-subtitle">Admin Portal</span>
            </div>
          </Link>
          <button
            className="adm-btn-icon adm-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="adm-sidebar-nav">
          <span className="adm-nav-heading">Management</span>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                className={({ isActive }) => `adm-nav-link ${isActive ? "active" : ""}`}
              >
                <Icon className="adm-nav-icon" />
                <span>{item.label}</span>
                {item.badge && <span className="adm-nav-badge">{item.badge}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="adm-sidebar-footer">
          <div className="adm-user-profile">
            <div className="adm-user-avatar">
              {admin?.name ? admin.name.charAt(0).toUpperCase() : "A"}
            </div>
            <div className="adm-user-info">
              <span className="adm-user-name">{admin?.name || "Administrator"}</span>
              <span className="adm-user-role">{admin?.role || "Admin"}</span>
            </div>
          </div>

          <Link to="/" target="_blank" rel="noopener noreferrer" className="adm-sidebar-link-btn">
            <span>View Public Website</span>
            <ExternalLink size={14} />
          </Link>
        </div>
      </aside>
    </>
  );
}
