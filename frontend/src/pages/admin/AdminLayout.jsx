import React, { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "./components/AdminSidebar";
import AdminHeader from "./components/AdminHeader";
import { ToastProvider } from "./context/ToastContext";
import api from "../../services/api";
import "./admin.css";

function AdminLayoutInner() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newVolunteersCount, setNewVolunteersCount] = useState(0);
  const location = useLocation();

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Fetch dashboard stats once to populate badge
  useEffect(() => {
    let isMounted = true;
    api.get("/admin/dashboard")
      .then(({ data }) => {
        if (isMounted && data?.stats?.newVolunteers !== undefined) {
          setNewVolunteersCount(data.stats.newVolunteers);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [location.pathname]);

  return (
    <div className="adm-layout">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        newVolunteersCount={newVolunteersCount}
      />
      <div className="adm-main-wrap">
        <AdminHeader onOpenMobile={() => setMobileOpen(true)} />
        <main className="adm-content-container">
          <Outlet context={{ refreshBadge: () => {} }} />
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  return (
    <ToastProvider>
      <AdminLayoutInner />
    </ToastProvider>
  );
}
