import { useEffect, useRef, useState } from "react";
import { Bell, LogOut, Menu, Plus, Search, Settings, User, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getInitials } from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";

export function Navbar({
  onMenuOpen,
  searchQuery,
  onSearchChange,
  onOpenAddTransaction,
  alerts = [],
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayName = user?.name || "FinPulse User";
  const initials = getInitials(displayName);

  const handleLogout = async () => {
    setIsProfileOpen(false);
    await logout();
    navigate("/auth", { replace: true });
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn menu-button"
          onClick={onMenuOpen}
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>

        <div className="search-input-wrap">
          <Search size={16} />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search transactions, categories..."
            aria-label="Search transactions"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="primary-btn nav-cta"
          onClick={onOpenAddTransaction}
        >
          <Plus size={17} strokeWidth={2.5} />
          <span className="add-tx-label">Add Transaction</span>
        </button>

        <div className="popover-anchor" ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setIsNotificationsOpen((prev) => !prev);
              setIsProfileOpen(false);
            }}
            aria-label="View notifications"
          >
            <Bell size={18} />
            {alerts.length > 0 && <span className="notification-dot" />}
          </button>

          {isNotificationsOpen && (
            <div className="popover" role="region" aria-label="Notifications">
              <div className="popover-header">
                <strong>Notifications</strong>
                <span>{alerts.length} alerts</span>
              </div>
              <div className="popover-list">
                {alerts.length === 0 ? (
                  <div className="popover-alert">
                    <strong>All caught up</strong>
                    <span>No budget warnings or goal updates right now.</span>
                  </div>
                ) : (
                  alerts.map((alert, idx) => (
                    <div key={idx} className={`popover-alert ${alert.severity || ""}`}>
                      <strong>{alert.title}</strong>
                      <span>{alert.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="popover-anchor" ref={profileRef}>
          <button
            type="button"
            className="avatar-btn"
            onClick={() => {
              setIsProfileOpen((prev) => !prev);
              setIsNotificationsOpen(false);
            }}
            aria-label="Open user profile menu"
          >
            <span className="avatar-circle">{initials}</span>
            <span className="avatar-meta">
              <strong>{displayName}</strong>
              <span>{user?.currency || "INR"} Account</span>
            </span>
          </button>

          {isProfileOpen && (
            <div className="popover" role="menu">
              <div className="popover-header">
                <div>
                  <strong>{displayName}</strong>
                  <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 2 }}>
                    {user?.email}
                  </div>
                </div>
              </div>
              <div className="popover-list">
                <button
                  type="button"
                  className="popover-menu-btn"
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate("/settings");
                  }}
                >
                  <User size={15} /> Profile &amp; Preferences
                </button>
                <button
                  type="button"
                  className="popover-menu-btn"
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate("/settings");
                  }}
                >
                  <Settings size={15} /> Settings
                </button>
                <button
                  type="button"
                  className="popover-menu-btn danger"
                  onClick={handleLogout}
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
