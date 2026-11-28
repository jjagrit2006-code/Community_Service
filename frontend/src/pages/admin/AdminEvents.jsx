import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Calendar,
  Plus,
  Search,
  LayoutGrid,
  List,
  Edit2,
  Trash2,
  ExternalLink,
  MapPin,
  Clock,
  X,
  Sparkles,
} from "lucide-react";
import api from "../../services/api";
import StatusBadge from "./components/StatusBadge";
import ConfirmModal from "./components/ConfirmModal";
import EmptyState from "./components/EmptyState";
import Pagination from "./components/Pagination";
import { useToast } from "./context/ToastContext";

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}

export default function AdminEvents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [form, setForm] = useState({
    title: "",
    slug: "",
    location: "",
    startsAt: "",
    endsAt: "",
    status: "upcoming",
    description: "",
    imageUrl: "",
  });

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  async function loadEvents() {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: String(page),
        limit: "50",
      });
      if (statusFilter !== "all") query.set("status", statusFilter);
      if (search) query.set("search", search);

      const { data } = await api.get(`/admin/events?${query.toString()}`);
      setItems(data.items || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
    } catch {
      showToast("Unable to load events", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, [page, statusFilter]);

  // Open modal if action=new is present
  useEffect(() => {
    if (searchParams.get("action") === "new") {
      openCreateModal();
      searchParams.delete("action");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams]);

  function openCreateModal() {
    setEditingItem(null);
    setForm({
      title: "",
      slug: "",
      location: "",
      startsAt: "",
      endsAt: "",
      status: "upcoming",
      description: "",
      imageUrl: "",
    });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({
      title: item.title || "",
      slug: item.slug || "",
      location: item.location || "",
      startsAt: item.startsAt ? new Date(item.startsAt).toISOString().slice(0, 16) : "",
      endsAt: item.endsAt ? new Date(item.endsAt).toISOString().slice(0, 16) : "",
      status: item.status || "upcoming",
      description: item.description || "",
      imageUrl: item.imageUrl || "",
    });
    setModalOpen(true);
  }

  function handleTitleChange(e) {
    const title = e.target.value;
    setForm((prev) => ({
      ...prev,
      title,
      slug: !editingItem ? slugify(title) : prev.slug,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : undefined,
      };

      if (editingItem) {
        await api.patch(`/admin/events/${editingItem._id}`, payload);
        showToast("Event updated successfully", "success");
      } else {
        await api.post("/admin/events", payload);
        showToast("Event created successfully", "success");
      }

      setModalOpen(false);
      loadEvents();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save event", "error");
    } finally {
      setSubmitting(false);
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
      await api.delete(`/admin/events/${itemToDelete._id}`);
      showToast("Event removed successfully", "success");
      setDeleteModalOpen(false);
      setItemToDelete(null);
      loadEvents();
    } catch {
      showToast("Could not remove event", "error");
    } finally {
      setDeleting(false);
    }
  }

  // Client-side search filtering
  const filteredItems = items.filter((item) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      item.title?.toLowerCase().includes(q) ||
      item.location?.toLowerCase().includes(q) ||
      item.slug?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      {/* Header */}
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Events Management</h1>
          <p className="adm-page-desc">
            Organize upcoming community gatherings, seva camps, and cultural events.
          </p>
        </div>
        <div className="adm-page-actions">
          <button className="adm-btn adm-btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>Add Event</span>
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
              placeholder="Search by title, location..."
              className="adm-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="adm-filter-tabs">
            {["all", "upcoming", "completed", "cancelled"].map((st) => (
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

        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <button
            className={`adm-btn-icon ${viewMode === "table" ? "active" : ""}`}
            onClick={() => setViewMode("table")}
            title="Table View"
          >
            <List size={16} />
          </button>
          <button
            className={`adm-btn-icon ${viewMode === "grid" ? "active" : ""}`}
            onClick={() => setViewMode("grid")}
            title="Card Grid View"
          >
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="adm-card">
        {loading ? (
          <div style={{ padding: "48px", textAlign: "center", color: "var(--adm-text-muted)" }}>
            Loading events…
          </div>
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No events found"
            description={
              search
                ? `No events match "${search}". Try refining your search query.`
                : "No events match this filter. Create a new event to publish it to the website."
            }
            actionText="Add New Event"
            onAction={openCreateModal}
          />
        ) : viewMode === "table" ? (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date & Time</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt=""
                            style={{
                              width: "44px",
                              height: "44px",
                              borderRadius: "6px",
                              objectFit: "cover",
                              flexShrink: 0,
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "44px",
                              height: "44px",
                              borderRadius: "6px",
                              backgroundColor: "var(--adm-border-subtle)",
                              color: "var(--adm-text-subtle)",
                              display: "grid",
                              placeItems: "center",
                              flexShrink: 0,
                            }}
                          >
                            <Calendar size={18} />
                          </div>
                        )}
                        <div>
                          <div className="adm-cell-primary">{item.title}</div>
                          <div style={{ fontSize: "0.75rem", color: "var(--adm-text-subtle)", marginTop: "2px" }}>
                            /{item.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <div style={{ fontWeight: 600, color: "var(--adm-text-primary)" }}>
                        {new Date(item.startsAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "var(--adm-text-muted)" }}>
                        {new Date(item.startsAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.82rem" }}>
                        <MapPin size={14} style={{ color: "var(--adm-text-subtle)", flexShrink: 0 }} />
                        <span style={{ maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {item.location}
                        </span>
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "6px" }}>
                        <button
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => openEditModal(item)}
                          title="Edit Event"
                        >
                          <Edit2 size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => confirmDelete(item)}
                          style={{ color: "var(--adm-danger)" }}
                          title="Remove Event"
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
        ) : (
          /* Grid View */
          <div style={{ padding: "20px" }}>
            <div className="adm-card-grid">
              {filteredItems.map((item) => (
                <div key={item._id} className="adm-resource-card">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt="" className="adm-resource-card-media" />
                  ) : (
                    <div
                      className="adm-resource-card-media"
                      style={{ display: "grid", placeItems: "center", color: "var(--adm-text-subtle)" }}
                    >
                      <Calendar size={32} />
                    </div>
                  )}
                  <div className="adm-resource-card-body">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                      <StatusBadge status={item.status} />
                      <span style={{ fontSize: "0.75rem", color: "var(--adm-text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                        <Clock size={13} />
                        {new Date(item.startsAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>

                    <h3 className="adm-resource-card-title">{item.title}</h3>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.78rem", color: "var(--adm-text-muted)", marginBottom: "10px" }}>
                      <MapPin size={13} />
                      <span>{item.location}</span>
                    </div>
                    <p className="adm-resource-card-desc">{item.description}</p>

                    <div className="adm-resource-card-footer">
                      <span style={{ fontSize: "0.74rem", color: "var(--adm-text-subtle)" }}>/{item.slug}</span>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => openEditModal(item)}>
                          <Edit2 size={13} /> Edit
                        </button>
                        <button className="adm-btn adm-btn-icon" onClick={() => confirmDelete(item)} style={{ padding: "5px" }}>
                          <Trash2 size={14} style={{ color: "var(--adm-danger)" }} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="adm-modal-box lg" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <h3 className="adm-modal-title">{editingItem ? "Edit Event" : "Create New Event"}</h3>
              <button className="adm-btn-icon" onClick={() => setModalOpen(false)} style={{ border: "none" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="adm-modal-body">
                <div className="adm-form-grid">
                  {/* Title */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Event Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Community Seva & Tree Plantation"
                      className="adm-input"
                      value={form.title}
                      onChange={handleTitleChange}
                    />
                  </div>

                  {/* Slug */}
                  <div className="adm-form-group">
                    <label className="adm-label">URL Slug *</label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input
                        type="text"
                        required
                        placeholder="community-seva-day"
                        className="adm-input"
                        value={form.slug}
                        onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                      />
                      <button
                        type="button"
                        className="adm-btn adm-btn-secondary adm-btn-sm"
                        onClick={() => setForm((p) => ({ ...p, slug: slugify(p.title) }))}
                        title="Auto generate from title"
                      >
                        <Sparkles size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="adm-form-group">
                    <label className="adm-label">Status *</label>
                    <select
                      className="adm-select"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                    >
                      <option value="upcoming">Upcoming</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  {/* StartsAt */}
                  <div className="adm-form-group">
                    <label className="adm-label">Start Date & Time *</label>
                    <input
                      type="datetime-local"
                      required
                      className="adm-input"
                      value={form.startsAt}
                      onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                    />
                  </div>

                  {/* EndsAt */}
                  <div className="adm-form-group">
                    <label className="adm-label">End Date & Time</label>
                    <input
                      type="datetime-local"
                      className="adm-input"
                      value={form.endsAt}
                      onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                    />
                  </div>

                  {/* Location */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Location *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ashram Main Hall, Haridwar Road"
                      className="adm-input"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    />
                  </div>

                  {/* Image URL */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Banner Image URL</label>
                    <input
                      type="url"
                      placeholder="https://example.com/banner.jpg"
                      className="adm-input"
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    />
                    {form.imageUrl && (
                      <div style={{ marginTop: "8px", display: "flex", alignItems: "center", gap: "10px" }}>
                        <img
                          src={form.imageUrl}
                          alt="Preview"
                          style={{ width: "64px", height: "40px", objectFit: "cover", borderRadius: "4px" }}
                          onError={(e) => (e.target.style.display = "none")}
                        />
                        <span className="adm-helper-text">Image preview</span>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Description *</label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Share details about the gathering, activities, who can join, and what to bring..."
                      className="adm-textarea"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="adm-modal-footer">
                <button
                  type="button"
                  className="adm-btn adm-btn-secondary"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" className="adm-btn adm-btn-primary" disabled={submitting}>
                  {submitting ? "Saving…" : editingItem ? "Update Event" : "Publish Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Event"
        message={`Are you sure you want to remove "${itemToDelete?.title}"? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
