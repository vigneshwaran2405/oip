import React from "react";

export default function StatCard({ title, value, icon, color = "cyan" }) {
  return (
    <div className={`stat-card stat-card--${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <p className="stat-label">{title}</p>
        <h2 className="stat-value">{value ?? "—"}</h2>
      </div>
      <div className="stat-glow" />
    </div>
  );
}