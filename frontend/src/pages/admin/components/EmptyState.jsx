import React from "react";
import { Inbox, Plus } from "lucide-react";

export default function EmptyState({
  icon: Icon = Inbox,
  title = "No records found",
  description = "Get started by creating your first entry.",
  actionText,
  onAction,
}) {
  return (
    <div className="adm-empty-state">
      <div className="adm-empty-icon">
        <Icon size={24} />
      </div>
      <h3 className="adm-empty-title">{title}</h3>
      <p className="adm-empty-desc">{description}</p>
      {actionText && onAction && (
        <button className="adm-btn adm-btn-primary adm-btn-sm" onClick={onAction}>
          <Plus size={15} />
          {actionText}
        </button>
      )}
    </div>
  );
}
