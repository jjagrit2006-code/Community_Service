import React, { useState, useEffect } from "react";
import {
  Activity,
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Sparkles,
  X,
  TrendingUp,
} from "lucide-react";
import api from "../../services/api";
import StatusBadge from "./components/StatusBadge";
import ConfirmModal from "./components/ConfirmModal";
import EmptyState from "./components/EmptyState";
import { useToast } from "./context/ToastContext";

export default function AdminImpact() {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [form, setForm] = useState({
    label: "",
    value: "",
    unit: "+",
    description: "",
    sortOrder: 0,
    public: true,
  });

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadMetrics() {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/impact?limit=50");
      setItems(data.items || []);
    } catch {
      showToast("Unable to load impact metrics", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMetrics();
  }, []);

  function openCreateModal() {
    setEditingItem(null);
    setForm({
      label: "",
      value: "",
      unit: "+",
      description: "",
      sortOrder: (items.length + 1) * 10,
      public: true,
    });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({
      label: item.label || "",
      value: item.value ?? "",
      unit: item.unit || "",
      description: item.description || "",
      sortOrder: item.sortOrder ?? 0,
      public: item.public ?? true,
    });
    setModalOpen(true);
  }

  async function togglePublic(item) {
    const newStatus = !item.public;
    try {
      await api.patch(`/admin/impact/${item._id}`, { public: newStatus });
      setItems((prev) =>
        prev.map((i) => (i._id === item._id ? { ...i, public: newStatus } : i))
      );
      showToast(newStatus ? "Metric is now public" : "Metric hidden", "success");
    } catch {
      showToast("Failed to update visibility", "error");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        value: Number(form.value) || 0,
        sortOrder: Number(form.sortOrder) || 0,
        public: Boolean(form.public),
      };

      if (editingItem) {
        await api.patch(`/admin/impact/${editingItem._id}`, payload);
        showToast("Metric updated successfully", "success");
      } else {
        await api.post("/admin/impact", payload);
        showToast("Metric added successfully", "success");
      }

      setModalOpen(false);
      loadMetrics();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save metric", "error");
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
      await api.delete(`/admin/impact/${itemToDelete._id}`);
      showToast("Metric removed", "success");
      setDeleteModalOpen(false);
      setItemToDelete(null);
      loadMetrics();
    } catch {
      showToast("Could not remove metric", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Impact Metrics & Figures</h1>
          <p className="adm-page-desc">
            Highlight tangible community outcomes, children supported, and meals served on the website.
          </p>
        </div>
        <div className="adm-page-actions">
          <button className="adm-btn adm-btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>Add Metric</span>
          </button>
        </div>
      </div>

      {/* Live Public Website Preview Banner */}
      <div className="adm-card" style={{ marginBottom: "28px" }}>
        <div className="adm-card-header">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Sparkles size={16} style={{ color: "var(--adm-primary)" }} />
            <h3 className="adm-card-title">Live Website Counter Preview</h3>
          </div>
          <span style={{ fontSize: "0.75rem", color: "var(--adm-text-muted)" }}>
            Rendered as seen by visitors
          </span>
        </div>
        <div style={{ padding: "28px 24px", backgroundColor: "#f1ede5" }}>
          {items.filter((i) => i.public).length === 0 ? (
            <p style={{ textAlign: "center", margin: 0, color: "var(--adm-text-muted)", fontSize: "0.85rem" }}>
              No metrics are currently marked as public.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${Math.min(items.filter((i) => i.public).length, 4)}, 1fr)`,
                maxWidth: "880px",
                margin: "0 auto",
              }}
              className="impact-grid"
            >
              {items
                .filter((i) => i.public)
                .map((item, idx) => (
                  <div
                    key={item._id}
                    style={{
                      display: "grid",
                      gap: "6px",
                      justifyItems: "center",
                      padding: "10px 20px",
                      textAlign: "center",
                      borderLeft: idx > 0 ? "1px solid #dcd5c9" : "none",
                    }}
                  >
                    <strong
                      style={{
                        color: "var(--sage, #2d5a43)",
                        fontFamily: "var(--serif, serif)",
                        fontSize: "2.4rem",
                        fontWeight: 600,
                        letterSpacing: "-0.05em",
                      }}
                    >
                      {item.value}
                      {item.unit}
                    </strong>
                    <span style={{ color: "#555d55", fontSize: "0.85rem", fontWeight: 600 }}>{item.label}</span>
                    {item.description && (
                      <span style={{ color: "#777e77", fontSize: "0.75rem" }}>{item.description}</span>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Metrics Table */}
      <div className="adm-card">
        <div className="adm-card-header">
          <div>
            <h3 className="adm-card-title">All Metrics</h3>
            <p className="adm-card-subtitle">{items.length} configured figures</p>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: "48px", textAlign: "center", color: "var(--adm-text-muted)" }}>
            Loading impact metrics…
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No metrics created"
            description="Add impact figures like 'Children supported' or 'Community meals' to display your progress."
            actionText="Add First Metric"
            onAction={openCreateModal}
          />
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Label</th>
                  <th>Value & Unit</th>
                  <th>Description</th>
                  <th>Sort Order</th>
                  <th>Public Visibility</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div className="adm-cell-primary">{item.label}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--adm-primary)" }}>
                        {item.value} {item.unit}
                      </div>
                    </td>
                    <td style={{ fontSize: "0.82rem", color: "var(--adm-text-muted)" }}>
                      {item.description || "—"}
                    </td>
                    <td style={{ fontSize: "0.82rem", color: "var(--adm-text-muted)" }}>
                      #{item.sortOrder ?? 0}
                    </td>
                    <td>
                      <button
                        onClick={() => togglePublic(item)}
                        style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
                        title={item.public ? "Click to hide from website" : "Click to publish on website"}
                      >
                        <StatusBadge
                          status={item.public ? "published" : "draft"}
                          label={item.public ? "Published" : "Hidden"}
                        />
                      </button>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "6px" }}>
                        <button
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => openEditModal(item)}
                          title="Edit Metric"
                        >
                          <Edit2 size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => confirmDelete(item)}
                          style={{ color: "var(--adm-danger)" }}
                          title="Remove Metric"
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
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="adm-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <h3 className="adm-modal-title">
                {editingItem ? "Edit Impact Metric" : "Add Impact Metric"}
              </h3>
              <button className="adm-btn-icon" onClick={() => setModalOpen(false)} style={{ border: "none" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="adm-modal-body">
                <div className="adm-form-grid">
                  {/* Label */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Metric Label *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Children supported, Community meals served"
                      className="adm-input"
                      value={form.label}
                      onChange={(e) => setForm({ ...form, label: e.target.value })}
                    />
                  </div>

                  {/* Value */}
                  <div className="adm-form-group">
                    <label className="adm-label">Numerical Value *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="240"
                      className="adm-input"
                      value={form.value}
                      onChange={(e) => setForm({ ...form, value: e.target.value })}
                    />
                  </div>

                  {/* Suffix / Unit */}
                  <div className="adm-form-group">
                    <label className="adm-label">Suffix / Unit (e.g. +)</label>
                    <input
                      type="text"
                      placeholder="+, %, kg"
                      className="adm-input"
                      value={form.unit}
                      onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    />
                  </div>

                  {/* Description */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Description / Subtitle</label>
                    <input
                      type="text"
                      placeholder="e.g. Growing through learning and compassionate care"
                      className="adm-input"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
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

                  {/* Public Visibility Checkbox */}
                  <div className="adm-form-group" style={{ justifyContent: "center" }}>
                    <label className="adm-checkbox-label" style={{ marginTop: "16px" }}>
                      <input
                        type="checkbox"
                        checked={form.public}
                        onChange={(e) => setForm({ ...form, public: e.target.checked })}
                      />
                      <span>Show on public website</span>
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
                  {submitting ? "Saving…" : editingItem ? "Update Metric" : "Add Metric"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Impact Metric"
        message={`Are you sure you want to remove "${itemToDelete?.label}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
