import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Calendar,
  BookOpen,
  IndianRupee,
  ArrowUpRight,
  Plus,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Mail,
  Phone,
  MapPin,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import StatusBadge from "./components/StatusBadge";
import { useToast } from "./context/ToastContext";

export default function AdminDashboard() {
  const { admin } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  async function loadDashboard() {
    setLoading(true);
    try {
      const { data: res } = await api.get("/admin/dashboard");
      setData(res);
    } catch {
      showToast("Unable to fetch dashboard statistics", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function updateVolunteerStatus(volunteerId, newStatus) {
    setStatusUpdating(true);
    try {
      await api.patch(`/admin/volunteers/${volunteerId}`, { status: newStatus });
      showToast(`Volunteer status updated to ${newStatus}`, "success");
      if (selectedVolunteer && selectedVolunteer._id === volunteerId) {
        setSelectedVolunteer((prev) => ({ ...prev, status: newStatus }));
      }
      await loadDashboard();
    } catch {
      showToast("Failed to update status", "error");
    } finally {
      setStatusUpdating(false);
    }
  }

  const stats = data?.stats || {};
  const recentVolunteers = data?.recentVolunteers || [];
  const upcomingEvents = data?.upcomingEvents || [];

  const firstName = admin?.name ? admin.name.split(" ")[0] : "Administrator";
  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div>
      {/* Top Welcome & Actions */}
      <div className="adm-page-header">
        <div>
          <span style={{ fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.08em", color: "var(--adm-primary)", textTransform: "uppercase" }}>
            Ashram Administration
          </span>
          <h1 className="adm-page-title">Namaste, {firstName}</h1>
          <p className="adm-page-desc">
            {currentDate} • Overview of community seva, events, and volunteer engagement.
          </p>
        </div>
        <div className="adm-page-actions">
          <button className="adm-btn adm-btn-secondary adm-btn-sm" onClick={loadDashboard} disabled={loading}>
            <RefreshCw size={14} className={loading ? "spin" : ""} />
            <span>Refresh</span>
          </button>
          <Link to="/admin/events?action=new" className="adm-btn adm-btn-primary adm-btn-sm">
            <Plus size={15} />
            <span>New Event</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="adm-stat-grid">
        {/* Volunteer Enquiries */}
        <div className="adm-stat-card">
          <div className="adm-stat-header">
            <span className="adm-stat-label">Volunteer Enquiries</span>
            <div className="adm-stat-icon-wrap saffron">
              <Users size={18} />
            </div>
          </div>
          <div className="adm-stat-value">
            {stats.newVolunteers ?? "0"}
            <span style={{ fontSize: "0.85rem", fontWeight: 500, color: "var(--adm-text-muted)", marginLeft: "6px" }}>
              new / {stats.totalVolunteers ?? "—"} total
            </span>
          </div>
          <div className="adm-stat-footer">
            <span>Requires response</span>
            <Link to="/admin/volunteers" className="adm-stat-link">
              Review all <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="adm-stat-card">
          <div className="adm-stat-header">
            <span className="adm-stat-label">Upcoming Events</span>
            <div className="adm-stat-icon-wrap sage">
              <Calendar size={18} />
            </div>
          </div>
          <div className="adm-stat-value">{stats.upcomingEvents ?? "0"}</div>
          <div className="adm-stat-footer">
            <span>Scheduled community gatherings</span>
            <Link to="/admin/events" className="adm-stat-link">
              Manage <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        {/* Active Programmes */}
        <div className="adm-stat-card">
          <div className="adm-stat-header">
            <span className="adm-stat-label">Active Programmes</span>
            <div className="adm-stat-icon-wrap blue">
              <BookOpen size={18} />
            </div>
          </div>
          <div className="adm-stat-value">
            {stats.activePrograms ?? "0"}
            <span style={{ fontSize: "0.85rem", fontWeight: 500, color: "var(--adm-text-muted)", marginLeft: "6px" }}>
              / {stats.totalPrograms ?? "—"} total
            </span>
          </div>
          <div className="adm-stat-footer">
            <span>Published on website</span>
            <Link to="/admin/programs" className="adm-stat-link">
              Programmes <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        {/* Recorded Donations */}
        <div className="adm-stat-card">
          <div className="adm-stat-header">
            <span className="adm-stat-label">Recorded Donations</span>
            <div className="adm-stat-icon-wrap saffron">
              <IndianRupee size={18} />
            </div>
          </div>
          <div className="adm-stat-value">
            ₹{Number(stats.donationTotal || 0).toLocaleString("en-IN")}
          </div>
          <div className="adm-stat-footer">
            <span>{stats.donationCount ?? 0} private records</span>
            <Link to="/admin/donations" className="adm-stat-link">
              View records <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "24px" }} className="adm-dashboard-columns">
        {/* Left Column: Volunteer Action Center */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div className="adm-card">
            <div className="adm-card-header">
              <div>
                <h2 className="adm-card-title">Recent Volunteer Interest</h2>
                <p className="adm-card-subtitle">
                  Community members offering their time and skills for seva.
                </p>
              </div>
              <Link to="/admin/volunteers" className="adm-btn adm-btn-secondary adm-btn-sm">
                View All ({stats.totalVolunteers ?? recentVolunteers.length})
              </Link>
            </div>

            <div className="adm-table-wrap">
              {recentVolunteers.length === 0 ? (
                <div style={{ padding: "36px 20px", textAlign: "center", color: "var(--adm-text-muted)", fontSize: "0.85rem" }}>
                  No volunteer enquiries received yet.
                </div>
              ) : (
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Volunteer</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th style={{ textAlign: "right" }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentVolunteers.map((vol) => (
                      <tr key={vol._id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <div
                              style={{
                                width: "32px",
                                height: "32px",
                                borderRadius: "50%",
                                background: "var(--adm-primary-subtle)",
                                color: "var(--adm-primary)",
                                display: "grid",
                                placeItems: "center",
                                fontWeight: 700,
                                fontSize: "0.8rem",
                                flexShrink: 0,
                              }}
                            >
                              {vol.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="adm-cell-primary">{vol.name}</div>
                              <div style={{ fontSize: "0.75rem", color: "var(--adm-text-muted)" }}>
                                {vol.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={vol.status} />
                        </td>
                        <td style={{ fontSize: "0.78rem" }}>
                          {new Date(vol.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button
                            className="adm-btn adm-btn-ghost adm-btn-sm"
                            onClick={() => setSelectedVolunteer(vol)}
                            style={{ padding: "4px 8px" }}
                          >
                            <Eye size={14} />
                            <span>Details</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Upcoming Events & Seva Notes */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Upcoming Events Spotlight */}
          <div className="adm-card">
            <div className="adm-card-header">
              <div>
                <h2 className="adm-card-title">Upcoming Gatherings</h2>
                <p className="adm-card-subtitle">Scheduled community events and seva days.</p>
              </div>
              <Link to="/admin/events" className="adm-btn adm-btn-ghost adm-btn-sm">
                Manage
              </Link>
            </div>

            <div style={{ padding: "16px 20px" }}>
              {upcomingEvents.length === 0 ? (
                <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--adm-text-muted)" }}>
                  No upcoming events scheduled.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {upcomingEvents.map((ev) => (
                    <div
                      key={ev._id}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "12px",
                        padding: "12px",
                        borderRadius: "var(--adm-radius)",
                        backgroundColor: "var(--adm-bg)",
                        border: "1px solid var(--adm-border-subtle)",
                      }}
                    >
                      <div
                        style={{
                          padding: "6px 10px",
                          borderRadius: "6px",
                          background: "var(--adm-sage-subtle)",
                          color: "var(--adm-sage)",
                          textAlign: "center",
                          minWidth: "48px",
                          flexShrink: 0,
                        }}
                      >
                        <div style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase" }}>
                          {new Date(ev.startsAt).toLocaleDateString("en-IN", { month: "short" })}
                        </div>
                        <div style={{ fontSize: "1.1rem", fontWeight: 800 }}>
                          {new Date(ev.startsAt).getDate()}
                        </div>
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--adm-text-primary)" }}>
                          {ev.title}
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "var(--adm-text-muted)", marginTop: "2px" }}>
                          {ev.location}
                        </div>
                      </div>

                      <StatusBadge status={ev.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Ashram Transparency Note */}
          <div
            className="adm-card"
            style={{
              background: "linear-gradient(135deg, #fff7ed 0%, #ffffff 100%)",
              borderColor: "var(--adm-primary-border)",
            }}
          >
            <div style={{ padding: "20px 24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <span style={{ fontSize: "1.2rem", color: "var(--adm-primary)" }}>ॐ</span>
                <span style={{ fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--adm-primary)" }}>
                  Privacy & Transparency
                </span>
              </div>
              <h3 style={{ margin: "0 0 6px", fontSize: "0.98rem", fontWeight: 700, color: "var(--adm-text-primary)" }}>
                Ashram Donation Records
              </h3>
              <p style={{ margin: "0 0 14px", fontSize: "0.82rem", color: "var(--adm-text-secondary)", lineHeight: 1.5 }}>
                All donation records are private by default. Only records explicitly marked for the public aggregate are shown to site visitors.
              </p>
              <div style={{ display: "flex", gap: "10px" }}>
                <Link to="/admin/donations" className="adm-btn adm-btn-secondary adm-btn-sm">
                  View Ledger
                </Link>
                <Link to="/admin/impact" className="adm-btn adm-btn-ghost adm-btn-sm">
                  Impact Metrics
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Volunteer Detail Modal */}
      {selectedVolunteer && (
        <div className="adm-modal-backdrop" onClick={() => setSelectedVolunteer(null)}>
          <div className="adm-modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "520px" }}>
            <div className="adm-modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: "var(--adm-primary-subtle)",
                    color: "var(--adm-primary)",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 700,
                  }}
                >
                  {selectedVolunteer.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="adm-modal-title">{selectedVolunteer.name}</h3>
                  <StatusBadge status={selectedVolunteer.status} />
                </div>
              </div>
              <button className="adm-btn-icon" onClick={() => setSelectedVolunteer(null)} style={{ border: "none" }}>
                <X size={18} />
              </button>
            </div>

            <div className="adm-modal-body" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.84rem", color: "var(--adm-text-secondary)" }}>
                  <Mail size={16} style={{ color: "var(--adm-text-muted)" }} />
                  <a href={`mailto:${selectedVolunteer.email}`} style={{ color: "var(--adm-primary)" }}>
                    {selectedVolunteer.email}
                  </a>
                </div>
                {selectedVolunteer.phone && (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.84rem", color: "var(--adm-text-secondary)" }}>
                    <Phone size={16} style={{ color: "var(--adm-text-muted)" }} />
                    <a href={`tel:${selectedVolunteer.phone}`} style={{ color: "var(--adm-text-primary)" }}>
                      {selectedVolunteer.phone}
                    </a>
                  </div>
                )}
              </div>

              {selectedVolunteer.location && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.84rem", color: "var(--adm-text-secondary)" }}>
                  <MapPin size={16} style={{ color: "var(--adm-text-muted)" }} />
                  <span>{selectedVolunteer.location}</span>
                </div>
              )}

              {selectedVolunteer.interests?.length > 0 && (
                <div>
                  <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--adm-text-muted)", marginBottom: "6px" }}>
                    Areas of Interest
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {selectedVolunteer.interests.map((interest, i) => (
                      <span
                        key={i}
                        style={{
                          padding: "3px 8px",
                          borderRadius: "4px",
                          backgroundColor: "var(--adm-border-subtle)",
                          fontSize: "0.75rem",
                          fontWeight: 500,
                        }}
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedVolunteer.availability && (
                <div>
                  <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--adm-text-muted)", marginBottom: "4px" }}>
                    Availability
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "var(--adm-text-primary)" }}>
                    {selectedVolunteer.availability}
                  </div>
                </div>
              )}

              {selectedVolunteer.message && (
                <div>
                  <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--adm-text-muted)", marginBottom: "4px" }}>
                    Message from Volunteer
                  </div>
                  <div
                    style={{
                      padding: "12px",
                      borderRadius: "var(--adm-radius)",
                      backgroundColor: "var(--adm-bg)",
                      fontSize: "0.84rem",
                      color: "var(--adm-text-secondary)",
                      lineHeight: 1.6,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {selectedVolunteer.message}
                  </div>
                </div>
              )}

              {/* Status Action Buttons */}
              <div style={{ borderTop: "1px solid var(--adm-border-subtle)", paddingTop: "14px" }}>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--adm-text-muted)", marginBottom: "8px" }}>
                  Update Follow-up Status
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  <button
                    className={`adm-btn adm-btn-sm ${selectedVolunteer.status === "contacted" ? "adm-btn-primary" : "adm-btn-secondary"}`}
                    onClick={() => updateVolunteerStatus(selectedVolunteer._id, "contacted")}
                    disabled={statusUpdating}
                  >
                    Mark Contacted
                  </button>
                  <button
                    className={`adm-btn adm-btn-sm ${selectedVolunteer.status === "accepted" ? "adm-btn-primary" : "adm-btn-secondary"}`}
                    onClick={() => updateVolunteerStatus(selectedVolunteer._id, "accepted")}
                    disabled={statusUpdating}
                  >
                    Accept Volunteer
                  </button>
                  <button
                    className={`adm-btn adm-btn-sm ${selectedVolunteer.status === "declined" ? "adm-btn-danger" : "adm-btn-secondary"}`}
                    onClick={() => updateVolunteerStatus(selectedVolunteer._id, "declined")}
                    disabled={statusUpdating}
                  >
                    Decline
                  </button>
                  {selectedVolunteer.status !== "new" && (
                    <button
                      className="adm-btn adm-btn-ghost adm-btn-sm"
                      onClick={() => updateVolunteerStatus(selectedVolunteer._id, "new")}
                      disabled={statusUpdating}
                    >
                      Reset to New
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="adm-modal-footer">
              <button className="adm-btn adm-btn-secondary" onClick={() => setSelectedVolunteer(null)}>
                Close
              </button>
              <a
                href={`mailto:${selectedVolunteer.email}?subject=Thank%20you%20for%20reaching%20out%20to%20Sneh%20Ashram`}
                className="adm-btn adm-btn-primary"
              >
                <Mail size={15} />
                <span>Send Email</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
