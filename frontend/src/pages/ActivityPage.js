import React, { useEffect, useState } from "react";
import { getDashboard } from "../api";
import socket from "../socket";

// Only these types are user activity events
const ACTIVITY_TYPES = ["login", "task_added", "info", "login_success", "logout"];

const getActivityMeta = (err) => {
  const type = (err.errorType || "").toLowerCase();
  const msg  = (err.message   || "").toLowerCase();

  // LOGIN SUCCESS
  if (type === "login" && (msg.includes("logged in") || msg.includes("user logged"))) {
    return {
      icon:  "🔐",
      label: "Login",
      color: "cyan",
      badge: "login",
      description: `User signed in successfully${err.message?.includes(":") ? " — " + err.message.split(": ")[1] : ""}`,
    };
  }
  // LOGIN FAILED (warning type logged from Login.js)
  if (type === "warning" && msg.includes("failed login")) {
    return {
      icon:  "🚫",
      label: "Login Failed",
      color: "red",
      badge: "failed",
      description: err.message || "Failed login attempt",
    };
  }
  // TASK ADDED
  if (type === "task_added" || (type === "info" && msg.includes("task"))) {
    return {
      icon:  "✅",
      label: "Task Added",
      color: "green",
      badge: "task",
      description: err.message || "New task created successfully",
    };
  }
  // INFO fallback
  return {
    icon:  "ℹ️",
    label: "Info",
    color: "blue",
    badge: "info",
    description: err.message || "Application event",
  };
};

export default function ActivityPage() {
  const [events,    setEvents]    = useState([]);
  const [search,    setSearch]    = useState("");
  const [filter,    setFilter]    = useState("all");
  const [sortDir,   setSortDir]   = useState("desc");
  const [page,      setPage]      = useState(1);
  const PER_PAGE = 15;

  useEffect(() => {
    getDashboard().then(res => {
      const all = (res.data.errors || []).filter(e =>
        ACTIVITY_TYPES.includes((e.errorType || "").toLowerCase()) ||
        // also catch warning-type failed logins from Login.js
        ((e.errorType || "").toLowerCase() === "warning" && (e.message || "").toLowerCase().includes("failed login"))
      );
      setEvents(all);
    });

    socket.on("new-error", evt => {
      const t = (evt.errorType || "").toLowerCase();
      const m = (evt.message   || "").toLowerCase();
      if (
        ACTIVITY_TYPES.includes(t) ||
        (t === "warning" && m.includes("failed login"))
      ) {
        setEvents(prev => [evt, ...prev]);
      }
    });
    return () => socket.off("new-error");
  }, []);

  const filtered = events
    .filter(e => {
      if (filter === "login"  && !["login","warning"].includes((e.errorType||"").toLowerCase())) return false;
      if (filter === "task"   && (e.errorType||"").toLowerCase() !== "task_added") return false;
      if (filter === "info"   && (e.errorType||"").toLowerCase() !== "info") return false;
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
    all:   events.length,
    login: events.filter(e => ["login","warning"].includes((e.errorType||"").toLowerCase())).length,
    task:  events.filter(e => (e.errorType||"").toLowerCase() === "task_added").length,
    info:  events.filter(e => (e.errorType||"").toLowerCase() === "info").length,
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Activity Log</h1>
          <p className="page-subtitle">User logins, task creations and app events from TaskFlow</p>
        </div>
        <div className="live-badge"><span className="live-dot" />Real-time</div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="err-summary-row">
        {[
          { key:"all",   icon:"📊", label:"Total Events", color:"cyan"   },
          { key:"login", icon:"🔐", label:"Login Events", color:"blue"   },
          { key:"task",  icon:"✅", label:"Tasks Added",  color:"teal"   },
          { key:"info",  icon:"ℹ️", label:"Info Events",  color:"purple" },
        ].map(c => (
          <div key={c.key} className={`stat-card stat-card--${c.color}`} style={{ cursor:"pointer" }} onClick={() => { setFilter(c.key); setPage(1); }}>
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
          { key:"all",   label:"All Activity" },
          { key:"login", label:"Logins"       },
          { key:"task",  label:"Tasks Added"  },
          { key:"info",  label:"Info"         },
        ].map(f => (
          <button
            key={f.key}
            className={`filter-tab ${filter === f.key ? "active" : ""}`}
            onClick={() => { setFilter(f.key); setPage(1); }}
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

      {/* ACTIVITY LIST */}
      {paged.length === 0 ? (
        <div className="empty-full">
          <div className="empty-icon">📭</div>
          <h3>No activity yet</h3>
          <p>Login or add tasks in your TaskFlow app to see events here.</p>
        </div>
      ) : (
        <div className="activity-list">
          {paged.map((evt, i) => {
            const meta = getActivityMeta(evt);
            return (
              <div key={i} className={`activity-item activity--${meta.color}`}>
                <div className="activity-icon-wrap">
                  <span className="activity-icon">{meta.icon}</span>
                  {i < paged.length - 1 && <div className="activity-line" />}
                </div>
                <div className="activity-body">
                  <div className="activity-header">
                    <span className={`activity-badge activity-badge--${meta.badge}`}>{meta.label}</span>
                    <span className="activity-component">{evt.component || "TaskFlow"}</span>
                    <span className="activity-time mono-cell">
                      {new Date(evt.time).toLocaleString()}
                    </span>
                  </div>
                  <p className="activity-desc">{meta.description}</p>
                  <span className="activity-user">👤 {evt.user || "anonymous"}</span>
                </div>
              </div>
            );
          })}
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