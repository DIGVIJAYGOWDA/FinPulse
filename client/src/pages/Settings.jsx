import { useState } from "react";
import { Bell, Check, Lock, User } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { updateUserPassword } from "../services/authService";
import { extractErrorMessage, getInitials } from "../utils/formatters";
import { ErrorBanner } from "../components/common/ErrorBanner";

export function Settings() {
  const { user, saveProfile } = useAuth();
  const [tab, setTab] = useState("profile");

  const [name, setName] = useState(user?.name || "");
  const [currency, setCurrency] = useState(user?.currency || "INR");
  const [monthlySavingsTarget, setMonthlySavingsTarget] = useState(
    String(user?.monthlySavingsTarget ?? 0)
  );
  const [budgetAlerts, setBudgetAlerts] = useState(
    user?.notifications?.budgetAlerts ?? true
  );
  const [goalMilestones, setGoalMilestones] = useState(
    user?.notifications?.goalMilestones ?? true
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      await saveProfile({
        name: name.trim(),
        currency,
        monthlySavingsTarget: Number(monthlySavingsTarget || 0),
        notifications: { budgetAlerts, goalMilestones },
      });
      setSuccess("Settings saved to your account.");
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to save settings."));
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSaving(true);
    try {
      await updateUserPassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Password updated successfully.");
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to update password."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <header className="page-header">
        <div>
          <p className="page-eyebrow">Account &amp; Workspace</p>
          <h1>Settings</h1>
          <p className="page-subtitle">
            Manage your profile, display currency, notifications, and account security.
          </p>
        </div>
      </header>

      <ErrorBanner message={error} onDismiss={() => setError("")} />

      {success && (
        <div className="banner-success" role="status">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Check size={16} />
            <span>{success}</span>
          </div>
        </div>
      )}

      <div className="settings-grid">
        <nav className="settings-tabs" aria-label="Settings sections">
          {[
            { id: "profile", label: "Profile & Currency", icon: User },
            { id: "notifications", label: "Notifications", icon: Bell },
            { id: "security", label: "Security", icon: Lock },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`settings-tab-btn ${tab === item.id ? "active" : ""}`}
                onClick={() => {
                  setTab(item.id);
                  setError("");
                  setSuccess("");
                }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <article className="card">
          {tab === "profile" && (
            <form className="form-stack" onSubmit={handleSaveProfile}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingBottom: 16,
                  borderBottom: "1px solid var(--border-color)",
                }}
              >
                <div>
                  <h2>Personal Profile</h2>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                    Your currency preference updates formatting across the entire dashboard.
                  </p>
                </div>
                <div
                  className="avatar-circle"
                  style={{ width: 48, height: 48, fontSize: 15 }}
                >
                  {getInitials(user?.name)}
                </div>
              </div>

              <div className="form-grid-2">
                <label className="field-label">
                  Full Name
                  <input
                    className="field-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </label>

                <label className="field-label">
                  Email Address
                  <input
                    className="field-input"
                    value={user?.email || ""}
                    disabled
                    style={{ opacity: 0.7 }}
                  />
                </label>

                <label className="field-label">
                  Display Currency
                  <select
                    className="field-select"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value="INR">INR (₹) — Indian Rupee</option>
                    <option value="USD">USD ($) — US Dollar</option>
                    <option value="EUR">EUR (€) — Euro</option>
                    <option value="GBP">GBP (£) — British Pound</option>
                  </select>
                </label>

                <label className="field-label">
                  Monthly Savings Target
                  <input
                    className="field-input"
                    type="number"
                    min="0"
                    value={monthlySavingsTarget}
                    onChange={(e) => setMonthlySavingsTarget(e.target.value)}
                  />
                </label>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                <button type="submit" className="primary-btn" disabled={saving}>
                  {saving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          )}

          {tab === "notifications" && (
            <form className="form-stack" onSubmit={handleSaveProfile}>
              <div>
                <h2>Notification Preferences</h2>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                  Control which live insights appear in the top navigation alert bell.
                </p>
              </div>

              <label className="toggle-row">
                <div>
                  <strong>Budget Threshold Alerts</strong>
                  <span>Notify when a category reaches 75% or exceeds 100% of its limit.</span>
                </div>
                <input
                  type="checkbox"
                  checked={budgetAlerts}
                  onChange={(e) => setBudgetAlerts(e.target.checked)}
                />
              </label>

              <label className="toggle-row">
                <div>
                  <strong>Goal Completion Milestones</strong>
                  <span>Celebrate when a savings goal hits 100% of its target.</span>
                </div>
                <input
                  type="checkbox"
                  checked={goalMilestones}
                  onChange={(e) => setGoalMilestones(e.target.checked)}
                />
              </label>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                <button type="submit" className="primary-btn" disabled={saving}>
                  {saving ? "Saving..." : "Save Preferences"}
                </button>
              </div>
            </form>
          )}

          {tab === "security" && (
            <form className="form-stack" onSubmit={handleChangePassword}>
              <div>
                <h2>Change Password</h2>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                  Use a strong password of at least 6 characters.
                </p>
              </div>

              <label className="field-label">
                Current Password
                <input
                  className="field-input"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </label>

              <div className="form-grid-2">
                <label className="field-label">
                  New Password
                  <input
                    className="field-input"
                    type="password"
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </label>

                <label className="field-label">
                  Confirm New Password
                  <input
                    className="field-input"
                    type="password"
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </label>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                <button type="submit" className="primary-btn" disabled={saving}>
                  {saving ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          )}
        </article>
      </div>
    </>
  );
}
