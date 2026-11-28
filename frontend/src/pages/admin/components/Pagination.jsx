import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, totalPages, totalItems, limit, onPageChange }) {
  if (totalPages <= 1) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, totalItems);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 20px",
        borderTop: "1px solid var(--adm-border-subtle)",
        fontSize: "0.8rem",
        color: "var(--adm-text-muted)",
      }}
    >
      <span>
        Showing <strong style={{ color: "var(--adm-text-primary)" }}>{start}</strong> to{" "}
        <strong style={{ color: "var(--adm-text-primary)" }}>{end}</strong> of{" "}
        <strong style={{ color: "var(--adm-text-primary)" }}>{totalItems}</strong> entries
      </span>
      <div style={{ display: "flex", gap: "6px" }}>
        <button
          className="adm-btn adm-btn-secondary adm-btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          style={{ padding: "5px 10px" }}
        >
          <ChevronLeft size={15} /> Prev
        </button>
        <button
          className="adm-btn adm-btn-secondary adm-btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          style={{ padding: "5px 10px" }}
        >
          Next <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
