import React from "react";

export default function StatusBadge({ status, label }) {
  const s = String(status || "").toLowerCase();
  let type = "neutral";
  let displayLabel = label || s;

  if (["upcoming", "new", "pending"].includes(s)) {
    type = "warning";
  } else if (["active", "accepted", "completed", "public", "published"].includes(s)) {
    type = "success";
  } else if (["cancelled", "declined", "inactive", "draft"].includes(s)) {
    type = "danger";
  } else if (["contacted", "info"].includes(s)) {
    type = "info";
  }

  if (!label) {
    displayLabel = s.charAt(0).toUpperCase() + s.slice(1);
  }

  return (
    <span className={`adm-badge adm-badge-${type}`}>
      <span className="adm-badge-dot" />
      {displayLabel}
    </span>
  );
}
