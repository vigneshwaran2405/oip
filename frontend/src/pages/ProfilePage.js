import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../api";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "" });
  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [msg, setMsg]   = useState("");
  const [err, setErr]   = useState("");
  const [tab, setTab]   = useState("info");

  const initials = (user?.name || "A").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const joined   = user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—";

  const saveProfile = async e => {
    e.preventDefault();
    setMsg(""); setErr("");
    try {
      await API.put("/auth/profile", { name: form.name });
      setMsg("Profile updated successfully.");
      setEditing(false);
    } catch (error) {
      setErr(error.response?.data?.message || "Failed to update profile.");
    }
  };

  const changePassword = async e => {
    e.preventDefault();
    setMsg(""); setErr("");
    if (pwForm.next !== pwForm.confirm) { setErr("New passwords do not match."); return; }
    if (pwForm.next.length < 6) { setErr("Password must be at least 6 characters."); return; }
    try {
      await API.put("/auth/password", { currentPassword: pwForm.current, newPassword: pwForm.next });
      setMsg("Password changed successfully.");
      setPwForm({ current: "", next: "", confirm: "" });
    } catch (error) {
      setErr(error.response?.data?.message || "Failed to change password.");
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Profile</h1>
          <p className="page-subtitle">Manage your account settings</p>
        </div>
      </div>

      <div className="profile-layout">
        {/* LEFT PANEL */}
        <div className="profile-card">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">{initials}</div>
            <div className="avatar-ring" />
          </div>
          <h2 className="profile-name">{user?.name || "Admin"}</h2>
          <p className="profile-email">{user?.email}</p>
          <div className="profile-badge">Administrator</div>

          <div className="profile-stats">
            <div className="ps-item">
              <span className="ps-label">Member since</span>
              <span className="ps-value">{joined}</span>
            </div>
            <div className="ps-item">
              <span className="ps-label">Role</span>
              <span className="ps-value">Admin</span>
            </div>
            <div className="ps-item">
              <span className="ps-label">Status</span>
              <span className="ps-value ps-active">● Active</span>
            </div>
          </div>

          <button className="logout-full-btn" onClick={logout}>Sign Out</button>
        </div>

        {/* RIGHT PANEL */}
        <div className="profile-right">
          <div className="profile-tabs">
            <button className={`ptab ${tab === "info" ? "active" : ""}`} onClick={() => setTab("info")}>Account Info</button>
            <button className={`ptab ${tab === "security" ? "active" : ""}`} onClick={() => setTab("security")}>Security</button>
          </div>

          {msg && <div className="auth-success"><span>✓</span> {msg}</div>}
          {err && <div className="auth-error"><span className="err-icon">⚠</span> {err}</div>}

          {tab === "info" && (
            <div className="profile-section">
              <div className="section-header">
                <h3>Personal Information</h3>
                {!editing && (
                  <button className="edit-btn" onClick={() => setEditing(true)}>Edit</button>
                )}
              </div>

              {editing ? (
                <form className="profile-form" onSubmit={saveProfile}>
                  <div className="field-group">
                    <label>Full Name</label>
                    <input
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="field-group">
                    <label>Email (read-only)</label>
                    <input value={form.email} disabled className="input-disabled" />
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="save-btn">Save Changes</button>
                    <button type="button" className="cancel-btn" onClick={() => setEditing(false)}>Cancel</button>
                  </div>
                </form>
              ) : (
                <div className="info-grid">
                  <div className="info-item">
                    <span className="info-label">Full Name</span>
                    <span className="info-value">{user?.name || "—"}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Email</span>
                    <span className="info-value">{user?.email || "—"}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Role</span>
                    <span className="info-value">Administrator</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "security" && (
            <div className="profile-section">
              <div className="section-header">
                <h3>Change Password</h3>
              </div>
              <form className="profile-form" onSubmit={changePassword}>
                <div className="field-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={pwForm.current}
                    onChange={e => setPwForm({ ...pwForm, current: e.target.value })}
                  />
                </div>
                <div className="field-row">
                  <div className="field-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={pwForm.next}
                      onChange={e => setPwForm({ ...pwForm, next: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label>Confirm New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={pwForm.confirm}
                      onChange={e => setPwForm({ ...pwForm, confirm: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="save-btn">Update Password</button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}