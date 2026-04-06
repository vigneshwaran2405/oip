import React, { useEffect, useState } from "react";
import { getDashboard } from "../api";
import socket from "../socket";

// Only these types are real ERRORS from the todo app
const ERROR_TYPES = ["error", "warning", "validation_error", "save_error", "save", "critical"];

const getSev = (type) => {
  if (!type) return "error";
  const t = type.toLowerCase();
  if (t === "critical")                   return "critical";
  if (t === "error")                      return "error";
  if (t === "save_error" || t === "save") return "error";
  if (t === "validation_error")           return "warning";
  if (t === "warning")                    return "warning";
  return "error";
};

const SEV_LABEL = {
  validation_error: "Validation",
  save_error:       "Save Error",
  save:             "Save Error",
  error:            "Error",
  warning:          "Warning",
  critical:         "Critical",
};

// Map raw log to a human-readable description
const describe = (err) => {
  const msg  = (err.message  || "").toLowerCase();
  const type = (err.errorType|| "").toLowerCase();

  if (type === "validation_error") {
    if (msg.includes("empty") || msg.includes("fields"))
      return "Login attempted with empty email or password fields";
    if (msg.includes("date") || msg.includes("time"))
      return "Task submitted with invalid or missing date / time";
    if (msg.includes("task") || msg.includes("name"))
      return "Task submitted without a task name";
    return err.message || "Form validation failed — required fields missing";
  }
  if (type === "save_error" || type === "save")
    return `Failed to save task in ${err.component || "Tasks"} — API or network error`;
  if (msg.includes("date, time & task"))
    return "Task form missing date, time or task name";
  if (msg.includes("not logged in"))
    return "Action attempted while user is not logged in";
  if (msg.includes("connection error"))
    return "Network error — could not reach the server";
  if (msg.includes("update failed"))
    return "Task update failed — server returned an error";
  if (msg.includes("delete failed"))
    return "Task delete failed — server returned an error";
  if (msg.includes("invalid credentials") || msg.includes("invalid"))
    return "Login failed — invalid email or password";
  return err.message || "Unknown error occurred";
};

export default function ErrorsPage() {
  const [errors,    setErrors]    = useState([]);
  const [search,    setSearch]    = useState("");
  const [filterSev, setFilterSev] = useState("all");
  const [sortDir,   setSortDir]   = useState("desc");
  const [page,      setPage]      = useState(1);
  const PER_PAGE = 15;

  useEffect(() => {
    getDashboard().then(res => {
      const all = (res.data.errors || []).filter(e =>
        ERROR_TYPES.includes((e.errorType || "").toLowerCase())
      );
      setErrors(all);
    });

    socket.on("new-error", err => {
      if (ERROR_TYPES.includes((err.errorType || "").toLowerCase())) {
        setErrors(prev => [err, ...prev]);
      }
    });
    return () => socket.off("new-error");
  }, []);

  const filtered = errors
    .filter(e => {
      const sev = getSev(e.errorType);
      if (filterSev !== "all" && sev !== filterSev) return false;
      const q = search.toLowerCase();
      return (
        (e.message   || "").toLowerCase().includes(q) ||
        (e.user      || "").toLowerCase().includes(q) ||
        (e.component || "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const d = new Date(b.time) - new Date(a.time);
      return sortDir === "desc" ? d : -d;
    });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paged      = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const counts = {
    all:      errors.length,
    critical: errors.filter(e => getSev(e.errorType) === "critical").length,
    error:    errors.filter(e => getSev(e.errorType) === "error").length,
    warning:  errors.filter(e => getSev(e.errorType) === "warning").length,
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Error Logs</h1>
          <p className="page-subtitle">Validation failures, save errors and warnings from TaskFlow</p>
        </div>
        <div className="live-badge"><span className="live-dot" />Real-time</div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="err-summary-row">
        {[
          { key:"critical", icon:"🔴", label:"Critical",  color:"red"    },
          { key:"error",    icon:"⚡", label:"Errors",    color:"amber"  },
          { key:"warning",  icon:"🟡", label:"Warnings",  color:"purple" },
          { key:"all",      icon:"📋", label:"Total",     color:"cyan"   },
        ].map(c => (
          <div key={c.key} className={`stat-card stat-card--${c.color}`} style={{ cursor:"pointer" }} onClick={() => { setFilterSev(c.key); setPage(1); }}>
            <div className="stat-icon">{c.icon}</div>
            <div className="stat-info">
              <p className="stat-label">{c.label}</p>
              <h2 className="stat-value">{counts[c.key]}</h2>
            </div>
            <div className="stat-glow" />
          </div>
        ))}
      </div>

      {/* FILTER TABS */}
      <div className="filter-tabs">
        {[
          { key:"all",      label:"All Errors" },
          { key:"critical", label:"Critical"   },
          { key:"error",    label:"Errors"     },
          { key:"warning",  label:"Warnings"   },
        ].map(f => (
          <button
            key={f.key}
            className={`filter-tab ${filterSev === f.key ? "active" : ""} sev-tab-${f.key}`}
            onClick={() => { setFilterSev(f.key); setPage(1); }}
          >
            {f.label}
            <span className="tab-count">{counts[f.key] ?? counts.all}</span>
          </button>
        ))}
      </div>

      {/* TOOLBAR */}
      <div className="table-toolbar">
        <div className="search-box">
          <span className="search-icon">⌕</span>
          <input
            placeholder="Search by message, user, component..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
          {search && <button className="clear-search" onClick={() => setSearch("")}>✕</button>}
        </div>
        <button className="sort-btn" onClick={() => setSortDir(d => d === "desc" ? "asc" : "desc")}>
          {sortDir === "desc" ? "↓ Newest first" : "↑ Oldest first"}
        </button>
      </div>

      {/* TABLE */}
      {paged.length === 0 ? (
        <div className="empty-full">
          <div className="empty-icon">✓</div>
          <h3>No errors found</h3>
          <p>Your TaskFlow app is running cleanly.</p>
        </div>
      ) : (
        <div className="errors-table-wrap">
          <table className="errors-table">
            <thead>
              <tr>
                <th>Severity</th>
                <th>Timestamp</th>
                <th>User</th>
                <th>Component</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((err, i) => {
                const sev = getSev(err.errorType);
                return (
                  <tr key={i} className={`err-row err-row--${sev}`}>
                    <td>
                      <span className={`sev-badge sev-${sev}`}>
                        {SEV_LABEL[err.errorType?.toLowerCase()] || err.errorType || "Error"}
                      </span>
                    </td>
                    <td className="mono-cell">{new Date(err.time).toLocaleString()}</td>
                    <td>{err.user || "—"}</td>
                    <td><span className="component-chip">{err.component || "—"}</span></td>
                    <td className="message-cell">{describe(err)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>
          <div className="page-numbers">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button key={n} className={n === page ? "active" : ""} onClick={() => setPage(n)}>{n}</button>
            ))}
          </div>
          <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next ›</button>
        </div>
      )}
    </div>
  );
}