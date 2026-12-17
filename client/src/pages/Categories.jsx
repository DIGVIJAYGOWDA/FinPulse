import { useEffect, useState } from "react";
import { ArrowRight, Plus, Tags, Trash2 } from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useAuth } from "../hooks/useAuth";
import { getCategoryAnalytics } from "../services/analyticsService";
import { getAllCategories, getCategoryColor } from "../utils/categories";
import { extractErrorMessage, formatCurrency } from "../utils/formatters";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { ErrorBanner } from "../components/common/ErrorBanner";
import { EmptyState } from "../components/common/EmptyState";
import { Modal } from "../components/common/Modal";

function CategoryTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{item.category}</div>
      <div className="chart-tooltip-row">
        <span>Total</span>
        <strong>{formatCurrency(item.total, currency)}</strong>
      </div>
      <div className="chart-tooltip-row">
        <span>Share</span>
        <strong>{item.percentage}%</strong>
      </div>
    </div>
  );
}

export function Categories() {
  const { user, saveProfile } = useAuth();
  const currency = user?.currency || "INR";
  const navigate = useNavigate();
  const { refreshVersion } = useOutletContext();

  const [range, setRange] = useState("all");
  const [type, setType] = useState("expense");
  const [data, setData] = useState({ totalAmount: 0, categories: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);

  useEffect(() => {
    let active = true;
    getCategoryAnalytics({ range, type })
      .then((res) => {
        if (!active) return;
        setData({
          totalAmount: res.totalAmount || 0,
          categories: res.categories || [],
        });
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, "Failed to load category breakdown."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [range, type, refreshVersion]);

  const handleAddCustomCategory = async (event) => {
    event.preventDefault();
    const cleaned = newCategoryName.trim();
    if (!cleaned) return;
    setSavingCategory(true);
    setError("");
    try {
      const existing = user?.customCategories || [];
      if (!getAllCategories(existing).some((c) => c.toLowerCase() === cleaned.toLowerCase())) {
        await saveProfile({ customCategories: [...existing, cleaned] });
      }
      setNewCategoryName("");
      setIsAddOpen(false);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to save custom category."));
    } finally {
      setSavingCategory(false);
    }
  };

  const handleRemoveCustomCategory = async (catName) => {
    setError("");
    try {
      const next = (user?.customCategories || []).filter((c) => c !== catName);
      await saveProfile({ customCategories: next });
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to remove custom category."));
    }
  };

  const customCategories = user?.customCategories || [];

  return (
    <>
      <header className="page-header">
        <div>
          <p className="page-eyebrow">Spending Insights</p>
          <h1>Categories</h1>
          <p className="page-subtitle">
            Analyze category distribution and manage your custom spending groups.
          </p>
        </div>

        <button type="button" className="primary-btn" onClick={() => setIsAddOpen(true)}>
          <Plus size={17} strokeWidth={2.5} /> Add Custom Category
        </button>
      </header>

      <ErrorBanner message={error} onDismiss={() => setError("")} />

      <div className="filter-bar">
        <div className="segmented-control">
          {[
            { id: "expense", label: "Expenses" },
            { id: "income", label: "Income" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`segmented-btn ${type === opt.id ? "active" : ""}`}
              onClick={() => setType(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="segmented-control">
          {[
            { id: "all", label: "All Time" },
            { id: "30d", label: "Last 30 Days" },
            { id: "month", label: "This Month" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`segmented-btn ${range === opt.id ? "active" : ""}`}
              onClick={() => setRange(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Aggregating category analytics..." />
      ) : data.categories.length === 0 ? (
        <article className="card">
          <EmptyState
            icon={Tags}
            title={`No ${type} categories recorded`}
            description={`Record ${type} transactions to see how your money distributes across categories.`}
          />
        </article>
      ) : (
        <section className="dashboard-middle-grid">
          <article className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div className="card-header">
              <div>
                <h2>{type === "expense" ? "Expense Share" : "Income Share"}</h2>
                <p>Total: {formatCurrency(data.totalAmount, currency)}</p>
              </div>
            </div>

            <div className="donut-wrap" style={{ width: 220, height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.categories}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={66}
                    outerRadius={95}
                    paddingAngle={4}
                    cornerRadius={6}
                    stroke="none"
                  >
                    {data.categories.map((entry, idx) => (
                      <Cell key={entry.category} fill={getCategoryColor(idx)} />
                    ))}
                  </Pie>
                  <Tooltip content={<CategoryTooltip currency={currency} />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center-label">
                <strong>{data.categories.length}</strong>
                <span>Categories</span>
              </div>
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div>
                <h2>Category Breakdown</h2>
                <p>Click any category to view matching transactions</p>
              </div>
            </div>

            <div className="goals-stack">
              {data.categories.map((cat, idx) => {
                const color = getCategoryColor(idx);
                return (
                  <div key={cat.category} className="goal-mini-card">
                    <div className="goal-mini-top">
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            backgroundColor: color,
                          }}
                        />
                        <div>
                          <strong style={{ fontSize: 14 }}>{cat.category}</strong>
                          <span style={{ fontSize: 12, color: "var(--text-secondary)", marginLeft: 8 }}>
                            ({cat.count} tx)
                          </span>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <strong>{formatCurrency(cat.total, currency)}</strong>
                        <span className="trend-pill">{cat.percentage}%</span>
                        <button
                          type="button"
                          className="icon-btn-sm"
                          onClick={() =>
                            navigate(`/transactions?category=${encodeURIComponent(cat.category)}`)
                          }
                          title={`Filter transactions by ${cat.category}`}
                        >
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(100, cat.percentage)}%`,
                          background: color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </section>
      )}

      {customCategories.length > 0 && (
        <article className="card">
          <div className="card-header">
            <div>
              <h2>Your Custom Categories</h2>
              <p>Saved to your profile for transactions and budgets</p>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {customCategories.map((cat) => (
              <div
                key={cat}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "7px 12px",
                  borderRadius: 999,
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border-color)",
                  fontSize: 13,
                }}
              >
                <span>{cat}</span>
                <button
                  type="button"
                  className="icon-btn-sm danger"
                  style={{ width: 22, height: 22 }}
                  onClick={() => handleRemoveCustomCategory(cat)}
                  aria-label={`Remove ${cat}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </article>
      )}

      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        eyebrow="Organize"
        title="Add Custom Category"
      >
        <form className="form-stack" onSubmit={handleAddCustomCategory}>
          <label className="field-label">
            Category Name
            <input
              className="field-input"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="e.g. Subscriptions, Pet Care"
              maxLength={50}
              required
              autoFocus
            />
          </label>
          <button type="submit" className="primary-btn" disabled={savingCategory}>
            {savingCategory ? "Saving..." : "Save Category"}
          </button>
        </form>
      </Modal>
    </>
  );
}
