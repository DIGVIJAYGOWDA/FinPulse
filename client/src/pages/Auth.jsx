import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { ErrorBanner } from "../components/common/ErrorBanner";
import { extractErrorMessage } from "../utils/formatters";

export function Auth() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (mode === "register" && name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!trimmedEmail) {
      setError("Email address is required.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "register") {
        await register({ name: name.trim(), email: trimmedEmail, password });
      } else {
        await login({ email: trimmedEmail, password });
      }
      navigate("/", { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, "Authentication failed. Please verify your credentials."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <section className="auth-showcase">
        <div className="brand">
          <span className="brand-mark">
            <TrendingUp size={18} strokeWidth={2.5} />
          </span>
          <span>
            Fin<span className="brand-accent">Pulse</span>
          </span>
        </div>

        <div className="auth-showcase-content">
          <p className="page-eyebrow">Personal Finance Intelligence</p>
          <h1>Clarity over every rupee, budget, and goal.</h1>
          <p>
            Track income and expenses in real time, monitor category spending limits, and build
            long-term savings momentum from one dark-emerald workspace.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <Check size={17} />
              <span>Real-time MongoDB analytics &amp; interactive cash flow charts</span>
            </div>
            <div className="auth-feature-item">
              <Check size={17} />
              <span>Persistent category budgets with live utilization alerts</span>
            </div>
            <div className="auth-feature-item">
              <Check size={17} />
              <span>Savings goal milestones &amp; JWT-protected personal records</span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 12.5,
            color: "var(--text-secondary)",
          }}
        >
          <ShieldCheck size={16} color="var(--emerald-primary)" />
          <span>Encrypted credentials &amp; isolated user-scoped API access</span>
        </div>
      </section>

      <main className="auth-form-pane">
        <div className="auth-card">
          <p className="page-eyebrow">FinPulse Workspace</p>
          <h2 style={{ fontSize: 24, marginTop: 4 }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 6 }}>
            {mode === "login"
              ? "Sign in to access your financial dashboard."
              : "Start tracking your transactions, budgets, and goals."}
          </p>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              <LogIn size={15} /> Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={mode === "register" ? "active" : ""}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              <UserPlus size={15} /> Create Account
            </button>
          </div>

          <form className="form-stack" onSubmit={handleSubmit}>
            <ErrorBanner message={error} onDismiss={() => setError("")} />

            {mode === "register" && (
              <label className="field-label">
                Full Name
                <input
                  className="field-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  minLength={2}
                  required
                />
              </label>
            )}

            <label className="field-label">
              Email Address
              <input
                className="field-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>

            <label className="field-label">
              Password
              <div className="password-wrap">
                <input
                  className="field-input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              className="primary-btn"
              style={{ width: "100%", marginTop: 6 }}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Connecting..."
                : mode === "login"
                ? "Sign In to FinPulse"
                : "Create Account"}
              <ArrowUpRight size={17} />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
