import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  PieChart,
  Settings,
  Tags,
  Target,
  TrendingUp,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const primaryNav = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/budgets", label: "Budgets", icon: PieChart },
  { to: "/categories", label: "Categories", icon: Tags },
  { to: "/goals", label: "My Goals", icon: Target },
];

export function Sidebar({ isOpen, onClose, onLogout, transactionCount }) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? "open" : ""}`} aria-label="Primary navigation">
        <div className="sidebar-header">
          <div className="brand">
            <span className="brand-mark">
              <TrendingUp size={18} strokeWidth={2.5} />
            </span>
            <span>
              Fin<span className="brand-accent">Pulse</span>
            </span>
          </div>
          <button
            type="button"
            className="icon-btn-sm sidebar-close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section-label">Menu</div>
        <nav className="sidebar-nav">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.label === "Transactions" && typeof transactionCount === "number" && transactionCount > 0 && (
                  <span className="nav-badge">{transactionCount}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-spacer" />

        <div className="sidebar-bottom">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
          >
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>

          <button type="button" className="nav-item logout-btn" onClick={onLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
