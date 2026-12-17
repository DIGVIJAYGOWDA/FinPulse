import { useEffect, useState } from "react";
import { CheckCircle2, Edit2, Plus, Target, Trash2 } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  contributeToGoal,
  createGoal,
  deleteGoal,
  getGoals,
  updateGoal,
} from "../services/goalService";
import { extractErrorMessage, formatCurrency, formatDate } from "../utils/formatters";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { ErrorBanner } from "../components/common/ErrorBanner";
import { EmptyState } from "../components/common/EmptyState";
import { ConfirmModal } from "../components/common/ConfirmModal";
import { GoalModal } from "../components/goals/GoalModal";
import { ContributeModal } from "../components/goals/ContributeModal";

export function Goals() {
  const { user } = useAuth();
  const currency = user?.currency || "INR";
  const { refreshVersion, triggerRefresh } = useOutletContext();

  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState({
    totalTarget: 0,
    totalSaved: 0,
    overallProgress: 0,
    count: 0,
    completedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [contributingGoal, setContributingGoal] = useState(null);
  const [goalToDelete, setGoalToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    getGoals()
      .then((res) => {
        if (!active) return;
        setGoals(res.goals || []);
        if (res.summary) setSummary(res.summary);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, "Failed to load savings goals."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshVersion]);

  const handleSaveGoal = async (payload, id) => {
    if (id) {
      await updateGoal(id, payload);
    } else {
      await createGoal(payload);
    }
    triggerRefresh();
  };

  const handleContribute = async (id, amount) => {
    await contributeToGoal(id, amount);
    triggerRefresh();
  };

  const handleConfirmDelete = async () => {
    if (!goalToDelete) return;
    setIsDeleting(true);
    setError("");
    try {
      await deleteGoal(goalToDelete._id);
      setGoalToDelete(null);
      triggerRefresh();
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to delete goal."));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <header className="page-header">
        <div>
          <p className="page-eyebrow">Savings Milestones</p>
          <h1>My Goals</h1>
          <p className="page-subtitle">
            Plan long-term targets, add contributions, and track your progress.
          </p>
        </div>
        <button
          type="button"
          className="primary-btn"
          onClick={() => {
            setEditingGoal(null);
            setIsModalOpen(true);
          }}
        >
          <Plus size={17} strokeWidth={2.5} /> New Goal
        </button>
      </header>

      <section className="cards-grid-3">
        <article className="summary-card featured">
          <div className="summary-card-top">
            <div className="summary-icon-badge balance">
              <Target size={19} />
            </div>
            <span className="trend-pill">{summary.overallProgress}% overall</span>
          </div>
          <div>
            <p className="summary-label">Total Saved Toward Goals</p>
            <div className="summary-value">{formatCurrency(summary.totalSaved, currency)}</div>
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <div className="summary-icon-badge income">
              <Target size={19} />
            </div>
            <span className="trend-pill">{summary.count} active</span>
          </div>
          <div>
            <p className="summary-label">Combined Target</p>
            <div className="summary-value">{formatCurrency(summary.totalTarget, currency)}</div>
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <div className="summary-icon-badge savings">
              <CheckCircle2 size={19} />
            </div>
            <span className="trend-pill positive">Completed</span>
          </div>
          <div>
            <p className="summary-label">Goals Achieved</p>
            <div className="summary-value">
              {summary.completedCount} / {summary.count}
            </div>
          </div>
        </article>
      </section>

      <ErrorBanner message={error} onDismiss={() => setError("")} />

      {loading ? (
        <LoadingSpinner label="Loading savings goals..." />
      ) : goals.length === 0 ? (
        <article className="card">
          <EmptyState
            icon={Target}
            title="No savings goals yet"
            description="Create a goal to save for an emergency fund, new tech, travel, or investments."
            action={
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  setEditingGoal(null);
                  setIsModalOpen(true);
                }}
              >
                <Plus size={16} /> Create First Goal
              </button>
            }
          />
        </article>
      ) : (
        <section className="cards-grid-2">
          {goals.map((goal) => (
            <article key={goal._id} className="card goal-card">
              <div className="goal-card-header">
                <div className="goal-mini-info">
                  <div className="goal-icon-box">
                    <Target size={18} />
                  </div>
                  <div>
                    <strong style={{ fontSize: 16 }}>{goal.name}</strong>
                    <span>
                      {goal.category}
                      {goal.deadline ? ` · Target ${formatDate(goal.deadline)}` : ""}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    type="button"
                    className="icon-btn-sm"
                    onClick={() => {
                      setEditingGoal(goal);
                      setIsModalOpen(true);
                    }}
                    aria-label={`Edit ${goal.name}`}
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn-sm danger"
                    onClick={() => setGoalToDelete(goal)}
                    aria-label={`Delete ${goal.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="goal-amounts">
                <strong>{formatCurrency(goal.currentAmount, currency)}</strong>
                <span>of {formatCurrency(goal.targetAmount, currency)}</span>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min(100, goal.progress)}%` }}
                />
              </div>

              <div className="card-footer-meta">
                <span>
                  <strong style={{ color: "var(--emerald-primary)" }}>{goal.progress}%</strong>{" "}
                  complete ·{" "}
                  {goal.completed
                    ? "Target reached!"
                    : `${formatCurrency(goal.remaining, currency)} to go`}
                </span>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ padding: "6px 12px", fontSize: 12 }}
                  onClick={() => setContributingGoal(goal)}
                >
                  <Plus size={14} /> Add Savings
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <GoalModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingGoal(null);
        }}
        onSubmit={handleSaveGoal}
        initialGoal={editingGoal}
      />

      <ContributeModal
        goal={contributingGoal}
        onClose={() => setContributingGoal(null)}
        onContribute={handleContribute}
      />

      <ConfirmModal
        isOpen={Boolean(goalToDelete)}
        onClose={() => setGoalToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Goal"
        message={`Remove "${goalToDelete?.name}"?`}
        isSubmitting={isDeleting}
      />
    </>
  );
}
