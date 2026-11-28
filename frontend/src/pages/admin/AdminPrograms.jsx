import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Edit2,
  Trash2,
  Check,
  X,
  Sparkles,
  ArrowUpDown,
  Tag,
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

export default function AdminPrograms() {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [form, setForm] = useState({
    title: "",
    slug: "",
    category: "",
    summary: "",
    description: "",
    imageUrl: "",
    active: true,
    sortOrder: 0,
  });

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  async function loadPrograms() {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: String(page),
        limit: "50",
      });
      if (categoryFilter !== "all") query.set("category", categoryFilter);
      if (search) query.set("search", search);

      const { data } = await api.get(`/admin/programs?${query.toString()}`);
      setItems(data.items || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
    } catch {
      showToast("Unable to load programmes", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPrograms();
  }, [page, categoryFilter]);

  // Extract unique categories
  const categories = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));

  function openCreateModal() {
    setEditingItem(null);
    setForm({
      title: "",
      slug: "",
      category: "",
      summary: "",
      description: "",
      imageUrl: "",
      active: true,
      sortOrder: (items.length + 1) * 10,
    });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({
      title: item.title || "",
      slug: item.slug || "",
      category: item.category || "",
      summary: item.summary || "",
      description: item.description || "",
      imageUrl: item.imageUrl || "",
      active: item.active ?? true,
      sortOrder: item.sortOrder ?? 0,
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

  async function toggleActive(item, e) {
    e.stopPropagation();
    const newStatus = !item.active;
    try {
      await api.patch(`/admin/programs/${item._id}`, { active: newStatus });
      setItems((prev) =>
        prev.map((p) => (p._id === item._id ? { ...p, active: newStatus } : p))
      );
      showToast(newStatus ? "Programme published" : "Programme set to draft", "success");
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
      };

      if (editingItem) {
        await api.patch(`/admin/programs/${editingItem._id}`, payload);
        showToast("Programme updated", "success");
      } else {
        await api.post("/admin/programs", payload);
        showToast("Programme created", "success");
      }

      setModalOpen(false);
      loadPrograms();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save programme", "error");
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
      await api.delete(`/admin/programs/${itemToDelete._id}`);
      showToast("Programme removed", "success");
      setDeleteModalOpen(false);
      setItemToDelete(null);
      loadPrograms();
    } catch {
      showToast("Could not remove programme", "error");
    } finally {
      setDeleting(false);
    }
  }

  const filteredItems = items.filter((item) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      item.title?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      item.summary?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      {/* Header */}
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Programmes & Initiatives</h1>
          <p className="adm-page-desc">
            Manage educational, healthcare, and community activities displayed on the public site.
          </p>
        </div>
        <div className="adm-page-actions">
          <button className="adm-btn adm-btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>Add Programme</span>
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
              placeholder="Search by title, category, summary..."
              className="adm-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="adm-filter-tabs">
            <button
              className={`adm-filter-tab ${categoryFilter === "all" ? "active" : ""}`}
              onClick={() => setCategoryFilter("all")}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`adm-filter-tab ${categoryFilter === cat ? "active" : ""}`}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="adm-card">
        {loading ? (
          <div style={{ padding: "48px", textAlign: "center", color: "var(--adm-text-muted)" }}>
            Loading programmes…
          </div>
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No programmes found"
            description={
              search
                ? `No programmes match "${search}". Try refining your search.`
                : "No programmes created yet. Add your first programme to highlight your ashram's seva."
            }
            actionText="Add New Programme"
            onAction={openCreateModal}
          />
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Programme</th>
                  <th>Category</th>
                  <th>Display Order</th>
                  <th>Visibility</th>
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
                            <BookOpen size={18} />
                          </div>
                        )}
                        <div>
                          <div className="adm-cell-primary">{item.title}</div>
                          <div
                            style={{
                              fontSize: "0.75rem",
                              color: "var(--adm-text-muted)",
                              marginTop: "2px",
                              maxWidth: "360px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {item.summary}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {item.category ? (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            padding: "3px 8px",
                            borderRadius: "4px",
                            background: "var(--adm-border-subtle)",
                            fontSize: "0.75rem",
                            color: "var(--adm-text-secondary)",
                            fontWeight: 500,
                          }}
                        >
                          <Tag size={12} />
                          {item.category}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td style={{ fontSize: "0.82rem", color: "var(--adm-text-muted)" }}>
                      #{item.sortOrder ?? 0}
                    </td>
                    <td>
                      <button
                        onClick={(e) => toggleActive(item, e)}
                        style={{
                          background: "none",
                          border: "none",
                          padding: 0,
                          cursor: "pointer",
                        }}
                        title={item.active ? "Click to set to Draft" : "Click to Publish"}
                      >
                        <StatusBadge
                          status={item.active ? "published" : "draft"}
                          label={item.active ? "Published" : "Draft"}
                        />
                      </button>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "6px" }}>
                        <button
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => openEditModal(item)}
                          title="Edit Programme"
                        >
                          <Edit2 size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => confirmDelete(item)}
                          style={{ color: "var(--adm-danger)" }}
                          title="Remove Programme"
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="adm-modal-box lg" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-header">
              <h3 className="adm-modal-title">
                {editingItem ? "Edit Programme" : "Create New Programme"}
              </h3>
              <button className="adm-btn-icon" onClick={() => setModalOpen(false)} style={{ border: "none" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="adm-modal-body">
                <div className="adm-form-grid">
                  {/* Title */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Programme Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Free Remedial Education & Literacy Circle"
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
                        placeholder="education-circle"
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

                  {/* Category */}
                  <div className="adm-form-group">
                    <label className="adm-label">Category</label>
                    <input
                      type="text"
                      placeholder="e.g. Education, Community Care, Healthcare"
                      className="adm-input"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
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
                    <span className="adm-helper-text">Lower numbers appear first</span>
                  </div>

                  {/* Active Toggle */}
                  <div className="adm-form-group" style={{ justifyContent: "center" }}>
                    <label className="adm-checkbox-label" style={{ marginTop: "18px" }}>
                      <input
                        type="checkbox"
                        checked={form.active}
                        onChange={(e) => setForm({ ...form, active: e.target.checked })}
                      />
                      <span>Visible on public website (Published)</span>
                    </label>
                  </div>

                  {/* Image URL */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Cover Image URL</label>
                    <input
                      type="url"
                      placeholder="https://example.com/photo.jpg"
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

                  {/* Summary */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Short Summary *</label>
                    <textarea
                      required
                      rows={2}
                      placeholder="One or two sentences summarizing the initiative for cards and previews..."
                      className="adm-textarea"
                      value={form.summary}
                      onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    />
                  </div>

                  {/* Description */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Full Description *</label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Detailed overview of objectives, activities, beneficiaries, and volunteer involvement..."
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
                  {submitting ? "Saving…" : editingItem ? "Update Programme" : "Publish Programme"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Programme"
        message={`Are you sure you want to remove "${itemToDelete?.title}"? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
