import React from "react";

function MetricBar({ label, value, max, unit }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="metric-bar-item">
      <div className="metric-bar-header">
        <span>{label}</span>
        <span className="metric-val">{value.toFixed(2)} {unit}</span>
      </div>
      <div className="metric-bar-track">
        <div className="metric-bar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Metrics({ metrics }) {
  if (!metrics) return null;
  const totalGB = metrics.totalMemory / 1024 / 1024 / 1024;
  const freeGB  = metrics.freeMemory  / 1024 / 1024 / 1024;
  const usedGB  = totalGB - freeGB;
  const uptimeH = metrics.uptime / 3600;

  return (
    <div className="metrics-card">
      <h2>System Metrics</h2>

      <div className="metric-row">
        <div className="metric-tile">
          <span className="metric-tile-icon">💾</span>
          <span className="metric-tile-label">Total Memory</span>
          <span className="metric-tile-value">{totalGB.toFixed(2)} GB</span>
        </div>
        <div className="metric-tile">
          <span className="metric-tile-icon">⚡</span>
          <span className="metric-tile-label">Free Memory</span>
          <span className="metric-tile-value">{freeGB.toFixed(2)} GB</span>
        </div>
        <div className="metric-tile">
          <span className="metric-tile-icon">⏱</span>
          <span className="metric-tile-label">Uptime</span>
          <span className="metric-tile-value">{uptimeH.toFixed(1)} hrs</span>
        </div>
      </div>

      <MetricBar label="Memory Usage" value={usedGB} max={totalGB} unit="GB" />
    </div>
  );
}