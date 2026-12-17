import { ArrowRight, Edit2, Plus, Target, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";
import { EmptyState } from "../common/EmptyState";

export function GoalsOverview({
  goals = [],
  onAddGoal,
  onEditGoal,
  onContributeGoal,
  onDeleteGoal,
}) {
  const { user } = useAuth();
  const currency = user?.currency || "INR";
  const topGoals = goals.slice(0, 3);

  return (
    <article className="card">
      <div className="card-header">
        <div>
          <h2>My Goals</h2>
          <p>Track savings targets and progress</p>
        </div>
        <Link to="/goals" className="text-link-btn">
          All goals <ArrowRight size={14} />
        </Link>
      </div>

      {topGoals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No savings goals yet"
          description="Set a target for an emergency fund, gadget, or trip and track progress."
          action={
            <button type="button" className="primary-btn" onClick={onAddGoal}>
              <Plus size={16} /> Create Goal
            </button>
          }
        />
      ) : (
        <div className="goals-stack">
          {topGoals.map((goal) => (
            <div key={goal._id} className="goal-mini-card">
              <div className="goal-mini-top">
                <div className="goal-mini-info">
                  <div className="goal-icon-box">
                    <Target size={17} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <strong>{goal.name}</strong>
                    <span>
                      {formatCurrency(goal.currentAmount, currency)} /{" "}
                      {formatCurrency(goal.targetAmount, currency)}
                    </span>
                  </div>
                </div>
                <span className="goal-pct">{goal.progress}%</span>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min(100, goal.progress)}%` }}
                />
              </div>

              <div className="card-footer-meta">
                <span>
                  {goal.completed
                    ? "Target reached!"
                    : `${formatCurrency(goal.remaining, currency)} remaining`}
                </span>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    type="button"
                    className="icon-btn-sm"
                    onClick={() => onContributeGoal(goal)}
                    aria-label={`Add savings to ${goal.name}`}
                    title="Add savings"
                  >
                    <Plus size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn-sm"
                    onClick={() => onEditGoal(goal)}
                    aria-label={`Edit ${goal.name}`}
                    title="Edit goal"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn-sm danger"
                    onClick={() => onDeleteGoal(goal)}
                    aria-label={`Delete ${goal.name}`}
                    title="Delete goal"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          <button type="button" className="add-goal-dashed" onClick={onAddGoal}>
            <Plus size={16} /> Add New Goal
          </button>
        </div>
      )}
    </article>
  );
}
