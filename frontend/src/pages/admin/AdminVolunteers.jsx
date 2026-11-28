import React, { useState, useEffect } from "react";
import {
  Users,
  Search,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Download,
  Trash2,
  Eye,
  CheckCircle2,
  Clock,
  XCircle,
  X,
  Filter,
} from "lucide-react";
import api from "../../services/api";
import StatusBadge from "./components/StatusBadge";
import ConfirmModal from "./components/ConfirmModal";
import EmptyState from "./components/EmptyState";
import Pagination from "./components/Pagination";
import { useToast } from "./context/ToastContext";

export default function AdminVolunteers() {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Detail drawer / modal
  const [selectedItem, setSelectedItem] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  async function loadVolunteers() {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: String(page),
        limit: "50",
      });
      if (statusFilter !== "all") query.set("status", statusFilter);
      if (search) query.set("search", search);

      const { data } = await api.get(`/admin/volunteers?${query.toString()}`);
      setItems(data.items || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
    } catch {
      showToast("Unable to load volunteer enquiries", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVolunteers();
  }, [page, statusFilter]);

  async function updateStatus(volunteerId, newStatus) {
    setStatusUpdating(true);
    try {
      await api.patch(`/admin/volunteers/${volunteerId}`, { status: newStatus });
      showToast(`Status updated to ${newStatus}`, "success");
      setItems((prev) =>
        prev.map((v) => (v._id === volunteerId ? { ...v, status: newStatus } : v))
      );
      if (selectedItem && selectedItem._id === volunteerId) {
        setSelectedItem((prev) => ({ ...prev, status: newStatus }));
      }
    } catch {
      showToast("Failed to update status", "error");
    } finally {
      setStatusUpdating(false);
    }
  }

  function confirmDelete(item) {
    setItemToDelete(item);
    setDeleteModalOpen(true);
  }

  async function handleDelete() {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/volunteers/${itemToDelete._id}`);
      showToast("Volunteer enquiry removed", "success");
      setDeleteModalOpen(false);
      if (selectedItem?._id === itemToDelete._id) setSelectedItem(null);
      setItemToDelete(null);
      loadVolunteers();
    } catch {
      showToast("Could not remove enquiry", "error");
    } finally {
      setDeleting(false);
    }
  }

  function exportCSV() {
    if (!items.length) {
      showToast("No records to export", "info");
      return;
    }
    const headers = ["Name", "Email", "Phone", "Location", "Interests", "Availability", "Status", "Received Date"];
    const rows = items.map((i) => [
      `"${(i.name || "").replace(/"/g, '""')}"`,
      `"${(i.email || "").replace(/"/g, '""')}"`,
      `"${(i.phone || "").replace(/"/g, '""')}"`,
      `"${(i.location || "").replace(/"/g, '""')}"`,
      `"${(Array.isArray(i.interests) ? i.interests.join("; ") : "").replace(/"/g, '""')}"`,
      `"${(i.availability || "").replace(/"/g, '""')}"`,
      `"${i.status || ""}"`,
      `"${i.createdAt ? new Date(i.createdAt).toISOString() : ""}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ashram_volunteers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Volunteer list exported to CSV", "success");
  }

  const filteredItems = items.filter((item) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      item.name?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.phone?.toLowerCase().includes(q) ||
      item.location?.toLowerCase().includes(q) ||
      (Array.isArray(item.interests) && item.interests.some((it) => it.toLowerCase().includes(q)))
    );
  });

  return (
    <div>
      {/* Header */}
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Volunteer Enquiries</h1>
          <p className="adm-page-desc">
            Review incoming requests from people offering their seva, skills, and time.
          </p>
        </div>
        <div className="adm-page-actions">
          <button className="adm-btn adm-btn-secondary" onClick={exportCSV} disabled={items.length === 0}>
            <Download size={15} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="adm-toolbar">
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", flex: 1 }}>
          <div className="adm-search-input-wrap">
            <Search className="adm-search-icon" />
            <input
              type="text"
              placeholder="Search by name, email, phone, skills..."
              className="adm-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="adm-filter-tabs">
            {["all", "new", "contacted", "accepted", "declined"].map((st) => (
              <button
                key={st}
                className={`adm-filter-tab ${statusFilter === st ? "active" : ""}`}
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
              >
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="adm-card">
        {loading ? (
          <div style={{ padding: "48px", textAlign: "center", color: "var(--adm-text-muted)" }}>
            Loading volunteer records…
          </div>
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No enquiries found"
            description={
              search
                ? `No enquiries match "${search}". Try searching another name or skill.`
                : "No volunteer enquiries in this category yet. Submissions from the public volunteer form will appear here."
            }
          />
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Volunteer</th>
                  <th>Contact</th>
                  <th>Interests & Seva</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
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
                            fontSize: "0.85rem",
                            flexShrink: 0,
                          }}
                        >
                          {item.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="adm-cell-primary">{item.name}</div>
                          {item.location && (
                            <div style={{ fontSize: "0.75rem", color: "var(--adm-text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                              <MapPin size={11} /> {item.location}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: "0.82rem", color: "var(--adm-text-primary)" }}>{item.email}</div>
                      <div style={{ fontSize: "0.76rem", color: "var(--adm-text-muted)" }}>{item.phone}</div>
                    </td>
                    <td>
                      {item.interests?.length > 0 ? (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", maxWidth: "220px" }}>
                          {item.interests.slice(0, 2).map((it, idx) => (
                            <span
                              key={idx}
                              style={{
                                padding: "2px 7px",
                                borderRadius: "4px",
                                backgroundColor: "var(--adm-border-subtle)",
                                fontSize: "0.72rem",
                                color: "var(--adm-text-secondary)",
                              }}
                            >
                              {it}
                            </span>
                          ))}
                          {item.interests.length > 2 && (
                            <span style={{ fontSize: "0.7rem", color: "var(--adm-text-muted)", alignSelf: "center" }}>
                              +{item.interests.length - 2} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <span style={{ color: "var(--adm-text-subtle)", fontSize: "0.8rem" }}>General seva</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td style={{ fontSize: "0.8rem", color: "var(--adm-text-muted)", whiteSpace: "nowrap" }}>
                      {new Date(item.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "6px" }}>
                        <button
                          className="adm-btn adm-btn-secondary adm-btn-sm"
                          onClick={() => setSelectedItem(item)}
                        >
                          <Eye size={13} />
                          <span>Review</span>
                        </button>
                        <button
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => confirmDelete(item)}
                          style={{ color: "var(--adm-danger)" }}
                          title="Delete Enquiry"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          limit={50}
          onPageChange={(p) => setPage(p)}
        />
      </div>

      {/* Volunteer Detail Modal */}
      {selectedItem && (
        <div className="adm-modal-backdrop" onClick={() => setSelectedItem(null)}>
          <div className="adm-modal-box lg" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background: "var(--adm-primary-subtle)",
                    color: "var(--adm-primary)",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 700,
                    fontSize: "1rem",
                  }}
                >
                  {selectedItem.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="adm-modal-title">{selectedItem.name}</h3>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "3px" }}>
                    <StatusBadge status={selectedItem.status} />
                    <span style={{ fontSize: "0.74rem", color: "var(--adm-text-muted)" }}>
                      Received{" "}
                      {new Date(selectedItem.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </div>
              <button className="adm-btn-icon" onClick={() => setSelectedItem(null)} style={{ border: "none" }}>
                <X size={18} />
              </button>
            </div>

            <div className="adm-modal-body" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {/* Contact info grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "14px",
                  padding: "16px",
                  borderRadius: "var(--adm-radius)",
                  backgroundColor: "var(--adm-bg)",
                }}
              >
                <div>
                  <span style={{ fontSize: "0.73rem", fontWeight: 600, color: "var(--adm-text-muted)", display: "block" }}>
                    Email Address
                  </span>
                  <a
                    href={`mailto:${selectedItem.email}`}
                    style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--adm-primary)" }}
                  >
                    {selectedItem.email}
                  </a>
                </div>

                <div>
                  <span style={{ fontSize: "0.73rem", fontWeight: 600, color: "var(--adm-text-muted)", display: "block" }}>
                    Phone Number
                  </span>
                  <a
                    href={`tel:${selectedItem.phone}`}
                    style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--adm-text-primary)" }}
                  >
                    {selectedItem.phone}
                  </a>
                </div>

                {selectedItem.location && (
                  <div style={{ gridColumn: "span 2" }}>
                    <span style={{ fontSize: "0.73rem", fontWeight: 600, color: "var(--adm-text-muted)", display: "block" }}>
                      Location
                    </span>
                    <span style={{ fontSize: "0.84rem", color: "var(--adm-text-secondary)" }}>
                      {selectedItem.location}
                    </span>
                  </div>
                )}
              </div>

              {/* Interests & Availability */}
              {selectedItem.interests?.length > 0 && (
                <div>
                  <label className="adm-label">Areas of Interest & Skills</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "6px" }}>
                    {selectedItem.interests.map((it, i) => (
                      <span
                        key={i}
                        style={{
                          padding: "4px 10px",
                          borderRadius: "6px",
                          backgroundColor: "var(--adm-sage-subtle)",
                          color: "var(--adm-sage)",
                          border: "1px solid var(--adm-sage-border)",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                        }}
                      >
                        {it}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedItem.availability && (
                <div>
                  <label className="adm-label">Availability & Frequency</label>
                  <div style={{ fontSize: "0.86rem", color: "var(--adm-text-primary)", marginTop: "4px" }}>
                    {selectedItem.availability}
                  </div>
                </div>
              )}

              {/* Message */}
              <div>
                <label className="adm-label">Personal Message</label>
                <div
                  style={{
                    marginTop: "6px",
                    padding: "16px",
                    borderRadius: "var(--adm-radius)",
                    backgroundColor: "var(--adm-bg)",
                    border: "1px solid var(--adm-border)",
                    fontSize: "0.86rem",
                    color: "var(--adm-text-secondary)",
                    lineHeight: 1.6,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {selectedItem.message || "No specific message provided."}
                </div>
              </div>

              {/* Status Update Actions */}
              <div style={{ borderTop: "1px solid var(--adm-border-subtle)", paddingTop: "16px" }}>
                <span className="adm-label" style={{ display: "block", marginBottom: "8px" }}>
                  Set Follow-up Status
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  <button
                    className={`adm-btn adm-btn-sm ${selectedItem.status === "contacted" ? "adm-btn-primary" : "adm-btn-secondary"}`}
                    onClick={() => updateStatus(selectedItem._id, "contacted")}
                    disabled={statusUpdating}
                  >
                    Mark Contacted
                  </button>
                  <button
                    className={`adm-btn adm-btn-sm ${selectedItem.status === "accepted" ? "adm-btn-primary" : "adm-btn-secondary"}`}
                    onClick={() => updateStatus(selectedItem._id, "accepted")}
                    disabled={statusUpdating}
                  >
                    Accept Volunteer
                  </button>
                  <button
                    className={`adm-btn adm-btn-sm ${selectedItem.status === "declined" ? "adm-btn-danger" : "adm-btn-secondary"}`}
                    onClick={() => updateStatus(selectedItem._id, "declined")}
                    disabled={statusUpdating}
                  >
                    Decline
                  </button>
                  {selectedItem.status !== "new" && (
                    <button
                      className="adm-btn adm-btn-ghost adm-btn-sm"
                      onClick={() => updateStatus(selectedItem._id, "new")}
                      disabled={statusUpdating}
                    >
                      Reset to New
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="adm-modal-footer">
              <button
                className="adm-btn adm-btn-ghost"
                onClick={() => confirmDelete(selectedItem)}
                style={{ color: "var(--adm-danger)", marginRight: "auto" }}
              >
                <Trash2 size={15} /> Remove Enquiry
              </button>
              <button className="adm-btn adm-btn-secondary" onClick={() => setSelectedItem(null)}>
                Close
              </button>
              <a
                href={`mailto:${selectedItem.email}?subject=Thank%20you%20for%20your%20interest%20in%20volunteering%20at%20Sneh%20Ashram`}
                className="adm-btn adm-btn-primary"
              >
                <Mail size={15} />
                <span>Send Email</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Volunteer Enquiry"
        message={`Are you sure you want to remove the enquiry from "${itemToDelete?.name}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
