import React, { useState, useEffect } from "react";
import {
  IndianRupee,
  Plus,
  Search,
  Download,
  Edit2,
  Trash2,
  Lock,
  Globe,
  CheckCircle2,
  X,
  FileText,
  CreditCard,
} from "lucide-react";
import api from "../../services/api";
import StatusBadge from "./components/StatusBadge";
import ConfirmModal from "./components/ConfirmModal";
import EmptyState from "./components/EmptyState";
import Pagination from "./components/Pagination";
import { useToast } from "./context/ToastContext";

export default function AdminDonations() {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [publicFilter, setPublicFilter] = useState("all"); // 'all' | 'public' | 'private'

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [form, setForm] = useState({
    donorName: "",
    email: "",
    amount: "",
    receivedAt: new Date().toISOString().slice(0, 10),
    method: "UPI",
    reference: "",
    notes: "",
    includeInPublicTotal: false,
  });

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  async function loadDonations() {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: String(page),
        limit: "50",
      });
      if (search) query.set("search", search);

      const { data } = await api.get(`/admin/donations?${query.toString()}`);
      setItems(data.items || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
    } catch {
      showToast("Unable to load donation records", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDonations();
  }, [page]);

  function openCreateModal() {
    setEditingItem(null);
    setForm({
      donorName: "",
      email: "",
      amount: "",
      receivedAt: new Date().toISOString().slice(0, 10),
      method: "UPI",
      reference: "",
      notes: "",
      includeInPublicTotal: false,
    });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({
      donorName: item.donorName || "",
      email: item.email || "",
      amount: item.amount ?? "",
      receivedAt: item.receivedAt ? new Date(item.receivedAt).toISOString().slice(0, 10) : "",
      method: item.method || "",
      reference: item.reference || "",
      notes: item.notes || "",
      includeInPublicTotal: Boolean(item.includeInPublicTotal),
    });
    setModalOpen(true);
  }

  async function togglePublic(item, e) {
    e.stopPropagation();
    const newStatus = !item.includeInPublicTotal;
    try {
      await api.patch(`/admin/donations/${item._id}`, { includeInPublicTotal: newStatus });
      setItems((prev) =>
        prev.map((d) => (d._id === item._id ? { ...d, includeInPublicTotal: newStatus } : d))
      );
      showToast(newStatus ? "Record included in public aggregate" : "Record kept private", "success");
    } catch {
      showToast("Failed to update privacy setting", "error");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        amount: Number(form.amount),
        receivedAt: new Date(form.receivedAt).toISOString(),
        includeInPublicTotal: Boolean(form.includeInPublicTotal),
      };

      if (editingItem) {
        await api.patch(`/admin/donations/${editingItem._id}`, payload);
        showToast("Donation record updated", "success");
      } else {
        await api.post("/admin/donations", payload);
        showToast("Donation record added", "success");
      }

      setModalOpen(false);
      loadDonations();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save record", "error");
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
      await api.delete(`/admin/donations/${itemToDelete._id}`);
      showToast("Donation record removed", "success");
      setDeleteModalOpen(false);
      setItemToDelete(null);
      loadDonations();
    } catch {
      showToast("Could not remove donation", "error");
    } finally {
      setDeleting(false);
    }
  }

  function exportCSV() {
    if (!items.length) {
      showToast("No records to export", "info");
      return;
    }
    const headers = ["Donor Name", "Email", "Amount (INR)", "Received Date", "Method", "Reference", "Public Aggregate", "Notes"];
    const rows = items.map((i) => [
      `"${(i.donorName || "Anonymous").replace(/"/g, '""')}"`,
      `"${(i.email || "").replace(/"/g, '""')}"`,
      i.amount || 0,
      `"${i.receivedAt ? new Date(i.receivedAt).toISOString().slice(0, 10) : ""}"`,
      `"${(i.method || "").replace(/"/g, '""')}"`,
      `"${(i.reference || "").replace(/"/g, '""')}"`,
      i.includeInPublicTotal ? "Yes" : "No",
      `"${(i.notes || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ashram_donations_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Donations exported to CSV", "success");
  }

  // Calculate totals from items
  const totalAmount = items.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const publicAmount = items
    .filter((i) => i.includeInPublicTotal)
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const publicCount = items.filter((i) => i.includeInPublicTotal).length;

  const filteredItems = items.filter((item) => {
    if (publicFilter === "public" && !item.includeInPublicTotal) return false;
    if (publicFilter === "private" && item.includeInPublicTotal) return false;

    if (!search) return true;
    const q = search.toLowerCase();
    return (
      item.donorName?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.method?.toLowerCase().includes(q) ||
      item.reference?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      {/* Header */}
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Donation Records</h1>
          <p className="adm-page-desc">
            Private administrative ledger. Only contributions opted-in for public aggregate contribute to the site total.
          </p>
        </div>
        <div className="adm-page-actions">
          <button className="adm-btn adm-btn-secondary" onClick={exportCSV} disabled={items.length === 0}>
            <Download size={15} />
            <span>Export CSV</span>
          </button>
          <button className="adm-btn adm-btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>Record Donation</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="adm-stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: "24px" }}>
        <div className="adm-stat-card">
          <div className="adm-stat-header">
            <span className="adm-stat-label">Total Recorded</span>
            <div className="adm-stat-icon-wrap saffron">
              <IndianRupee size={18} />
            </div>
          </div>
          <div className="adm-stat-value">₹{totalAmount.toLocaleString("en-IN")}</div>
          <div className="adm-stat-footer">
            <span>{items.length} total receipts recorded</span>
          </div>
        </div>

        <div className="adm-stat-card">
          <div className="adm-stat-header">
            <span className="adm-stat-label">Public Aggregate</span>
            <div className="adm-stat-icon-wrap sage">
              <Globe size={18} />
            </div>
          </div>
          <div className="adm-stat-value">₹{publicAmount.toLocaleString("en-IN")}</div>
          <div className="adm-stat-footer">
            <span>{publicCount} records visible in public total</span>
          </div>
        </div>

        <div className="adm-stat-card">
          <div className="adm-stat-header">
            <span className="adm-stat-label">Private Records</span>
            <div className="adm-stat-icon-wrap blue">
              <Lock size={18} />
            </div>
          </div>
          <div className="adm-stat-value">
            ₹{(totalAmount - publicAmount).toLocaleString("en-IN")}
          </div>
          <div className="adm-stat-footer">
            <span>{items.length - publicCount} confidential records</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="adm-toolbar">
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", flex: 1 }}>
          <div className="adm-search-input-wrap">
            <Search className="adm-search-icon" />
            <input
              type="text"
              placeholder="Search donor, email, reference, method..."
              className="adm-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="adm-filter-tabs">
            <button
              className={`adm-filter-tab ${publicFilter === "all" ? "active" : ""}`}
              onClick={() => setPublicFilter("all")}
            >
              All Records
            </button>
            <button
              className={`adm-filter-tab ${publicFilter === "public" ? "active" : ""}`}
              onClick={() => setPublicFilter("public")}
            >
              Public Total
            </button>
            <button
              className={`adm-filter-tab ${publicFilter === "private" ? "active" : ""}`}
              onClick={() => setPublicFilter("private")}
            >
              Private Only
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="adm-card">
        {loading ? (
          <div style={{ padding: "48px", textAlign: "center", color: "var(--adm-text-muted)" }}>
            Loading donation records…
          </div>
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={IndianRupee}
            title="No donation records found"
            description={
              search
                ? `No records match "${search}". Try checking reference or donor name.`
                : "No donation records in this view. Click Record Donation to log a receipt."
            }
            actionText="Record Donation"
            onAction={openCreateModal}
          />
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Donor</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Payment Method</th>
                  <th>Public Total</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div className="adm-cell-primary">{item.donorName || "Anonymous"}</div>
                      {item.email && (
                        <div style={{ fontSize: "0.75rem", color: "var(--adm-text-muted)" }}>
                          {item.email}
                        </div>
                      )}
                      {item.reference && (
                        <div style={{ fontSize: "0.72rem", color: "var(--adm-text-subtle)", marginTop: "2px" }}>
                          Ref: {item.reference}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--adm-sage)" }}>
                        ₹{Number(item.amount).toLocaleString("en-IN")}
                      </div>
                    </td>
                    <td style={{ fontSize: "0.82rem", whiteSpace: "nowrap" }}>
                      {new Date(item.receivedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      <span
                        style={{
                          padding: "3px 8px",
                          borderRadius: "4px",
                          backgroundColor: "var(--adm-border-subtle)",
                          fontSize: "0.76rem",
                          fontWeight: 500,
                          color: "var(--adm-text-secondary)",
                        }}
                      >
                        {item.method || "Direct"}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={(e) => togglePublic(item, e)}
                        style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
                        title={item.includeInPublicTotal ? "Included in public total. Click to make private." : "Private record. Click to include in public total."}
                      >
                        <StatusBadge
                          status={item.includeInPublicTotal ? "public" : "draft"}
                          label={item.includeInPublicTotal ? "Public" : "Private"}
                        />
                      </button>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "6px" }}>
                        <button
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => openEditModal(item)}
                          title="Edit Record"
                        >
                          <Edit2 size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          className="adm-btn adm-btn-ghost adm-btn-sm"
                          onClick={() => confirmDelete(item)}
                          style={{ color: "var(--adm-danger)" }}
                          title="Remove Record"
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
                {editingItem ? "Edit Donation Record" : "Record New Donation"}
              </h3>
              <button className="adm-btn-icon" onClick={() => setModalOpen(false)} style={{ border: "none" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="adm-modal-body">
                <div className="adm-form-grid">
                  {/* Donor Name */}
                  <div className="adm-form-group">
                    <label className="adm-label">Donor Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Chandra (leave blank for Anonymous)"
                      className="adm-input"
                      value={form.donorName}
                      onChange={(e) => setForm({ ...form, donorName: e.target.value })}
                    />
                  </div>

                  {/* Email */}
                  <div className="adm-form-group">
                    <label className="adm-label">Email Address</label>
                    <input
                      type="email"
                      placeholder="donor@example.com"
                      className="adm-input"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>

                  {/* Amount */}
                  <div className="adm-form-group">
                    <label className="adm-label">Amount (INR) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="1"
                      placeholder="5000"
                      className="adm-input"
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    />
                  </div>

                  {/* Received Date */}
                  <div className="adm-form-group">
                    <label className="adm-label">Received On *</label>
                    <input
                      type="date"
                      required
                      className="adm-input"
                      value={form.receivedAt}
                      onChange={(e) => setForm({ ...form, receivedAt: e.target.value })}
                    />
                  </div>

                  {/* Method */}
                  <div className="adm-form-group">
                    <label className="adm-label">Payment Method</label>
                    <input
                      type="text"
                      placeholder="UPI, Bank Transfer, NEFT, Cheque, Cash..."
                      className="adm-input"
                      value={form.method}
                      onChange={(e) => setForm({ ...form, method: e.target.value })}
                    />
                    <div style={{ display: "flex", gap: "5px", marginTop: "6px" }}>
                      {["UPI", "Bank Transfer", "NEFT / RTGS", "Cheque", "Cash"].map((m) => (
                        <button
                          key={m}
                          type="button"
                          className="adm-btn adm-btn-secondary adm-btn-sm"
                          style={{ padding: "2px 8px", fontSize: "0.7rem" }}
                          onClick={() => setForm((p) => ({ ...p, method: m }))}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reference */}
                  <div className="adm-form-group">
                    <label className="adm-label">Reference / UTR / Cheque No.</label>
                    <input
                      type="text"
                      placeholder="e.g. UTR1234567890"
                      className="adm-input"
                      value={form.reference}
                      onChange={(e) => setForm({ ...form, reference: e.target.value })}
                    />
                  </div>

                  {/* Public Aggregate Checkbox */}
                  <div className="adm-form-group full-width" style={{ padding: "12px", background: "var(--adm-bg)", borderRadius: "var(--adm-radius)" }}>
                    <label className="adm-checkbox-label">
                      <input
                        type="checkbox"
                        checked={form.includeInPublicTotal}
                        onChange={(e) => setForm({ ...form, includeInPublicTotal: e.target.checked })}
                      />
                      <div>
                        <strong>Include in public aggregate donation total</strong>
                        <div style={{ fontSize: "0.75rem", color: "var(--adm-text-muted)", marginTop: "2px" }}>
                          Donor identity remains private. Only the monetary amount contributes to the transparent public total counter.
                        </div>
                      </div>
                    </label>
                  </div>

                  {/* Notes */}
                  <div className="adm-form-group full-width">
                    <label className="adm-label">Private Administrative Notes</label>
                    <textarea
                      rows={3}
                      placeholder="Internal remarks, purpose of seva donation, follow-up receipt details..."
                      className="adm-textarea"
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
                  {submitting ? "Saving…" : editingItem ? "Update Record" : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Donation Record"
        message={`Are you sure you want to remove this record of ₹${itemToDelete?.amount} from "${itemToDelete?.donorName || "Anonymous"}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
