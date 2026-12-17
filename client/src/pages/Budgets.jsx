import { useEffect, useState } from "react";
import { Edit2, PieChart, Plus, Trash2, Wallet } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  createBudget,
  deleteBudget,
  getBudgets,
  updateBudget,
} from "../services/budgetService";
import { extractErrorMessage, formatCurrency } from "../utils/formatters";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { ErrorBanner } from "../components/common/ErrorBanner";
import { EmptyState } from "../components/common/EmptyState";
import { ConfirmModal } from "../components/common/ConfirmModal";
import { BudgetModal } from "../components/budgets/BudgetModal";

export function Budgets() {
  const { user } = useAuth();
  const currency = user?.currency || "INR";
  const { refreshVersion, triggerRefresh } = useOutletContext();

  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState({
    totalLimit: 0,
    totalSpent: 0,
    totalRemaining: 0,
    overallUtilization: 0,
    count: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [budgetToDelete, setBudgetToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    getBudgets()
      .then((res) => {
        if (!active) return;
        setBudgets(res.budgets || []);
        if (res.summary) setSummary(res.summary);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, "Failed to load budgets."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshVersion]);

  const handleSaveBudget = async (payload, id) => {
    if (id) {
      await updateBudget(id, payload);
    } else {
      await createBudget(payload);
    }
    triggerRefresh();
  };

  const handleConfirmDelete = async () => {
    if (!budgetToDelete) return;
    setIsDeleting(true);
    setError("");
    try {
      await deleteBudget(budgetToDelete._id);
      setBudgetToDelete(null);
      triggerRefresh();
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to delete budget."));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <header className="page-header">
        <div>
          <p className="page-eyebrow">Spending Controls</p>
          <h1>Budgets</h1>
          <p className="page-subtitle">
            Set category spending caps and track live utilization against your actual expenses.
          </p>
        </div>
        <button
          type="button"
          className="primary-btn"
          onClick={() => {
            setEditingBudget(null);
            setIsModalOpen(true);
          }}
        >
          <Plus size={17} strokeWidth={2.5} /> New Budget
        </button>
      </header>

      <section className="cards-grid-3">
        <article className="summary-card featured">
          <div className="summary-card-top">
            <div className="summary-icon-badge balance">
              <Wallet size={19} />
            </div>
            <span className="trend-pill">{summary.count} categories</span>
          </div>
          <div>
            <p className="summary-label">Total Budgeted</p>
            <div className="summary-value">{formatCurrency(summary.totalLimit, currency)}</div>
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <div className="summary-icon-badge expense">
              <PieChart size={19} />
            </div>
            <span
              className={`trend-pill ${
                summary.overallUtilization >= 100
                  ? "negative"
                  : summary.overallUtilization >= 75
                  ? ""
                  : "positive"
              }`}
            >
              {summary.overallUtilization}% used
            </span>
          </div>
          <div>
            <p className="summary-label">Actual Spent</p>
            <div className="summary-value">{formatCurrency(summary.totalSpent, currency)}</div>
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <div className="summary-icon-badge income">
              <Wallet size={19} />
            </div>
            <span
              className={`trend-pill ${summary.totalRemaining >= 0 ? "positive" : "negative"}`}
            >
              {summary.totalRemaining >= 0 ? "On track" : "Over budget"}
            </span>
          </div>
          <div>
            <p className="summary-label">Remaining Allowance</p>
            <div className="summary-value">{formatCurrency(summary.totalRemaining, currency)}</div>
          </div>
        </article>
      </section>

      <ErrorBanner message={error} onDismiss={() => setError("")} />

      {loading ? (
        <LoadingSpinner label="Calculating budget utilization..." />
      ) : budgets.length === 0 ? (
        <article className="card">
          <EmptyState
            icon={PieChart}
            title="No budgets configured"
            description="Create a monthly or weekly budget for categories like Groceries, Housing, or Dining."
            action={
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  setEditingBudget(null);
                  setIsModalOpen(true);
                }}
              >
                <Plus size={16} /> Create First Budget
              </button>
            }
          />
        </article>
      ) : (
        <section className="cards-grid-2">
          {budgets.map((budget) => {
            const fillClass =
              budget.status === "exceeded"
                ? "danger"
                : budget.status === "warning"
                ? "warning"
                : "";
            const pillClass =
              budget.status === "exceeded"
                ? "expense"
                : budget.status === "warning"
                ? "warning"
                : "income";

            return (
              <article key={budget._id} className="card budget-card">
                <div className="budget-card-header">
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <h2 style={{ fontSize: 18 }}>{budget.category}</h2>
                      <span className={`type-pill ${pillClass}`}>{budget.period}</span>
                    </div>
                    {budget.notes && (
                      <p style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 4 }}>
                        {budget.notes}
                      </p>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: 4 }}>
                    <button
                      type="button"
                      className="icon-btn-sm"
                      onClick={() => {
                        setEditingBudget(budget);
                        setIsModalOpen(true);
                      }}
                      aria-label={`Edit ${budget.category} budget`}
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm danger"
                      onClick={() => setBudgetToDelete(budget)}
                      aria-label={`Delete ${budget.category} budget`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="budget-amounts">
                  <strong>{formatCurrency(budget.spent, currency)}</strong>
                  <span>of {formatCurrency(budget.limit, currency)} limit</span>
                </div>

                <div className="progress-track">
                  <div
                    className={`progress-fill ${fillClass}`}
                    style={{ width: `${Math.min(100, budget.utilization)}%` }}
                  />
                </div>

                <div className="card-footer-meta">
                  <span>{budget.utilization}% utilized</span>
                  <strong
                    style={{
                      color:
                        budget.remaining < 0
                          ? "var(--expense-accent)"
                          : "var(--emerald-primary)",
                    }}
                  >
                    {budget.remaining < 0
                      ? `${formatCurrency(Math.abs(budget.remaining), currency)} over`
                      : `${formatCurrency(budget.remaining, currency)} left`}
                  </strong>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBudget(null);
        }}
        onSubmit={handleSaveBudget}
        initialBudget={editingBudget}
      />

      <ConfirmModal
        isOpen={Boolean(budgetToDelete)}
        onClose={() => setBudgetToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Budget"
        message={`Delete the "${budgetToDelete?.category}" budget? Your past transactions will not be affected.`}
        isSubmitting={isDeleting}
      />
    </>
  );
}
