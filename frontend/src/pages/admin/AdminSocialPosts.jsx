import React, { useState, useEffect } from "react";
import {
  Image,
  Plus,
  ExternalLink,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Calendar,
  X,
  Sparkles,
} from "lucide-react";
import api from "../../services/api";
import StatusBadge from "./components/StatusBadge";
import ConfirmModal from "./components/ConfirmModal";
import EmptyState from "./components/EmptyState";
import { useToast } from "./context/ToastContext";

export default function AdminSocialPosts() {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [form, setForm] = useState({
    imageUrl: "",
    caption: "",
    permalink: "",
    publishedAt: new Date().toISOString().slice(0, 10),
    sortOrder: 0,
    active: true,
  });

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadPosts() {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/social-posts?limit=50");
      setItems(data.items || []);
    } catch {
      showToast("Unable to load gallery posts", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  function openCreateModal() {
    setEditingItem(null);
    setForm({
      imageUrl: "",
      caption: "",
      permalink: "",
      publishedAt: new Date().toISOString().slice(0, 10),
      sortOrder: (items.length + 1) * 10,
      active: true,
    });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({
      imageUrl: item.imageUrl || "",
      caption: item.caption || "",
      permalink: item.permalink || "",
      publishedAt: item.publishedAt ? new Date(item.publishedAt).toISOString().slice(0, 10) : "",
      sortOrder: item.sortOrder ?? 0,
      active: item.active ?? true,
    });
    setModalOpen(true);
  }

  async function toggleActive(item) {
    const newStatus = !item.active;
    try {
      await api.patch(`/admin/social-posts/${item._id}`, { active: newStatus });
      setItems((prev) =>
        prev.map((p) => (p._id === item._id ? { ...p, active: newStatus } : p))
      );
      showToast(newStatus ? "Photo published to gallery" : "Photo hidden from gallery", "success");
    } catch {
      showToast("Failed to update status", "error");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        sortOrder: Number(form.sortOrder) || 0,
        publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : undefined,
        active: Boolean(form.active),
      };

      if (editingItem) {
        await api.patch(`/admin/social-posts/${editingItem._id}`, payload);
        showToast("Gallery post updated", "success");
      } else {
        await api.post("/admin/social-posts", payload);
        showToast("Photo added to gallery", "success");
      }

      setModalOpen(false);
      loadPosts();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save photo", "error");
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
      await api.delete(`/admin/social-posts/${itemToDelete._id}`);
      showToast("Photo removed from gallery", "success");
      setDeleteModalOpen(false);
      setItemToDelete(null);
      loadPosts();
    } catch {
      showToast("Could not remove photo", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Curated Social Gallery</h1>
          <p className="adm-page-desc">
            Curate photos of ashram seva, learning circles, and meals shown on the public site.
          </p>
        </div>
        <div className="adm-page-actions">
          <button className="adm-btn adm-btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>Add Photo</span>
          </button>
        </div>
      </div>

      {/* Visual Photo Grid */}
      <div className="adm-card">
        <div className="adm-card-header">
          <div>
            <h3 className="adm-card-title">Gallery Photos</h3>
            <p className="adm-card-subtitle">
              {items.filter((i) => i.active).length} visible of {items.length} total photos
            </p>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: "48px", textAlign: "center", color: "var(--adm-text-muted)" }}>
            Loading gallery photos…
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Image}
            title="No gallery photos curated"
            description="Add your first photo to display in the social seva feed on the homepage."
            actionText="Add Photo"
            onAction={openCreateModal}
          />
        ) : (
          <div style={{ padding: "24px" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                gap: "20px",
              }}
            >
              {items.map((item) => (
                <div
                  key={item._id}
                  style={{
                    backgroundColor: "var(--adm-surface)",
                    borderRadius: "var(--adm-radius)",
                    border: "1px solid var(--adm-border)",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    boxShadow: "var(--adm-shadow-xs)",
                  }}
                >
                  {/* Photo Thumbnail */}
                  <div style={{ position: "relative", height: "190px", backgroundColor: "var(--adm-border-subtle)" }}>
                    <img
                      src={item.imageUrl}
                      alt={item.caption || "Ashram Photo"}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <div style={{ position: "absolute", top: "10px", right: "10px" }}>
                      <StatusBadge
                        status={item.active ? "published" : "draft"}
                        label={item.active ? "Published" : "Hidden"}
                      />
                    </div>
                  </div>

                  {/* Body & Caption */}
                  <div style={{ padding: "14px", display: "flex", flexDirection: "column", flex: 1 }}>
                    <p
                      style={{
                        margin: "0 0 12px",
                        fontSize: "0.82rem",
                        color: "var(--adm-text-secondary)",
                        lineHeight: 1.5,
                        flex: 1,
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {item.caption || "No caption provided."}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingTop: "10px",
                        borderTop: "1px solid var(--adm-border-subtle)",
                        fontSize: "0.75rem",
                        color: "var(--adm-text-muted)",
                      }}
                    >
                      <span>
                        {item.publishedAt
                          ? new Date(item.publishedAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })
                          : "Curated"}
                      </span>

                      {item.permalink && (
                        <a
                          href={item.permalink}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            color: "var(--adm-primary)",
                            fontWeight: 600,
                          }}
                        >
                          Instagram <ExternalLink size={12} />
                        </a>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: "flex", gap: "6px", marginTop: "12px" }}>
                      <button
                        className="adm-btn adm-btn-secondary adm-btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => openEditModal(item)}
                      >
                        <Edit2 size={13} /> Edit
                      </button>
                      <button
                        className="adm-btn adm-btn-secondary adm-btn-sm"
                        onClick={() => toggleActive(item)}
                        title={item.active ? "Hide photo" : "Show photo"}
                      >
                        {item.active ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                      <button
                        className="adm-btn adm-btn-ghost adm-btn-sm"
                        onClick={() => confirmDelete(item)}
                        style={{ color: "var(--adm-danger)", padding: "6px 8px" }}
                        title="Delete photo"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="adm-modal-box lg" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <h3 className="adm-modal-title">
                {editingItem ? "Edit Gallery Photo" : "Add Photo to Gallery"}
              </h3>
              <button className="adm-btn-icon" onClick={() => setModalOpen(false)} style={{ border: "none" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="adm-modal-body">
                <div className="adm-form-grid">
                  {/* Image URL */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Image URL *</label>
                    <input
                      type="url"
                      required
                      placeholder="https://images.unsplash.com/photo-..."
                      className="adm-input"
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    />
                    {form.imageUrl && (
                      <div style={{ marginTop: "10px", display: "flex", alignItems: "center", gap: "12px" }}>
                        <img
                          src={form.imageUrl}
                          alt="Preview"
                          style={{
                            width: "90px",
                            height: "60px",
                            objectFit: "cover",
                            borderRadius: "6px",
                            border: "1px solid var(--adm-border)",
                          }}
                          onError={(e) => (e.target.style.display = "none")}
                        />
                        <span className="adm-helper-text">Live image preview</span>
                      </div>
                    )}
                  </div>

                  {/* Caption */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Caption / Description</label>
                    <textarea
                      rows={3}
                      placeholder="Illustrative photo: Children learning together in village school circle..."
                      className="adm-textarea"
                      value={form.caption}
                      onChange={(e) => setForm({ ...form, caption: e.target.value })}
                    />
                  </div>

                  {/* Instagram / Post Permalink */}
                  <div className="adm-form-group">
                    <label className="adm-label">Instagram Post Link</label>
                    <input
                      type="url"
                      placeholder="https://www.instagram.com/p/..."
                      className="adm-input"
                      value={form.permalink}
                      onChange={(e) => setForm({ ...form, permalink: e.target.value })}
                    />
                  </div>

                  {/* Published Date */}
                  <div className="adm-form-group">
                    <label className="adm-label">Date Taken / Published</label>
                    <input
                      type="date"
                      className="adm-input"
                      value={form.publishedAt}
                      onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                    />
                  </div>

                  {/* Sort Order */}
                  <div className="adm-form-group">
                    <label className="adm-label">Display Order</label>
                    <input
                      type="number"
                      className="adm-input"
                      value={form.sortOrder}
                      onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                    />
                  </div>

                  {/* Active Checkbox */}
                  <div className="adm-form-group" style={{ justifyContent: "center" }}>
                    <label className="adm-checkbox-label" style={{ marginTop: "16px" }}>
                      <input
                        type="checkbox"
                        checked={form.active}
                        onChange={(e) => setForm({ ...form, active: e.target.checked })}
                      />
                      <span>Visible in public gallery</span>
                    </label>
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
                  {submitting ? "Saving…" : editingItem ? "Update Photo" : "Add to Gallery"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Photo"
        message="Are you sure you want to remove this photo from the curated gallery? This cannot be undone."
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
