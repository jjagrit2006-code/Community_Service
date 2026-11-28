import React from "react";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmModal({
  isOpen,
  title = "Confirm Deletion",
  message = "Are you sure you want to delete this record? This action cannot be undone.",
  confirmText = "Delete",
  cancelText = "Cancel",
  isDanger = true,
  busy = false,
  onConfirm,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <div className="adm-modal-backdrop" onClick={onClose}>
      <div className="adm-modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "440px" }}>
        <div className="adm-modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {isDanger && (
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  backgroundColor: "var(--adm-danger-subtle)",
                  color: "var(--adm-danger)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <AlertTriangle size={18} />
              </div>
            )}
            <h3 className="adm-modal-title">{title}</h3>
          </div>
          <button className="adm-btn-icon" onClick={onClose} disabled={busy} style={{ border: "none" }}>
            <X size={18} />
          </button>
        </div>

        <div className="adm-modal-body">
          <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--adm-text-secondary)", lineHeight: 1.6 }}>
            {message}
          </p>
        </div>

        <div className="adm-modal-footer">
          <button type="button" className="adm-btn adm-btn-secondary" onClick={onClose} disabled={busy}>
            {cancelText}
          </button>
          <button
            type="button"
            className={`adm-btn ${isDanger ? "adm-btn-danger" : "adm-btn-primary"}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Deleting…" : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
