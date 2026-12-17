import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Modal } from "../common/Modal";
import { ErrorBanner } from "../common/ErrorBanner";
import {
  extractErrorMessage,
  getCurrencySymbol,
  toDateInputValue,
} from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";

function GoalForm({ initialGoal, onSubmit, onClose }) {
  const { user } = useAuth();
  const isEditing = Boolean(initialGoal?._id);
  const currencySymbol = getCurrencySymbol(user?.currency);

  const [name, setName] = useState(initialGoal?.name || "");
  const [targetAmount, setTargetAmount] = useState(
    initialGoal?.targetAmount !== undefined ? String(initialGoal.targetAmount) : ""
  );
  const [currentAmount, setCurrentAmount] = useState(
    initialGoal?.currentAmount !== undefined ? String(initialGoal.currentAmount) : "0"
  );
  const [category, setCategory] = useState(initialGoal?.category || "Emergency Fund");
  const [deadline, setDeadline] = useState(
    initialGoal?.deadline ? toDateInputValue(initialGoal.deadline) : ""
  );
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const parsedTarget = Number(targetAmount);
    const parsedCurrent = Number(currentAmount || 0);

    if (name.trim().length < 2) {
      setError("Goal name must be at least 2 characters.");
      return;
    }
    if (!Number.isFinite(parsedTarget) || parsedTarget < 1) {
      setError("Target amount must be greater than zero.");
      return;
    }
    if (!Number.isFinite(parsedCurrent) || parsedCurrent < 0) {
      setError("Current saved amount cannot be negative.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(
        {
          name: name.trim(),
          targetAmount: parsedTarget,
          currentAmount: parsedCurrent,
          category: category.trim() || "Savings",
          deadline: deadline || null,
        },
        initialGoal?._id
      );
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to save goal."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <ErrorBanner message={error} onDismiss={() => setError("")} />

      <label className="field-label">
        Goal Name
        <input
          className="field-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Emergency Reserve or MacBook Pro"
          maxLength={80}
          required
          autoFocus
        />
      </label>

      <div className="form-grid-2">
        <label className="field-label">
          Target Amount ({currencySymbol})
          <input
            className="field-input"
            type="number"
            min="1"
            step="0.01"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            placeholder="50000"
            required
          />
        </label>

        <label className="field-label">
          Current Saved ({currencySymbol})
          <input
            className="field-input"
            type="number"
            min="0"
            step="0.01"
            value={currentAmount}
            onChange={(e) => setCurrentAmount(e.target.value)}
            placeholder="0"
          />
        </label>
      </div>

      <div className="form-grid-2">
        <label className="field-label">
          Category
          <select
            className="field-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Emergency Fund">Emergency Fund</option>
            <option value="Tech & Gear">Tech & Gear</option>
            <option value="Travel">Travel</option>
            <option value="Home">Home</option>
            <option value="Education">Education</option>
            <option value="Investment">Investment</option>
            <option value="Savings">General Savings</option>
          </select>
        </label>

        <label className="field-label">
          Target Date (Optional)
          <input
            className="field-input"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </label>
      </div>

      <button
        type="submit"
        className="primary-btn"
        style={{ width: "100%", marginTop: 6 }}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Saving..." : isEditing ? "Save Goal" : "Create Goal"}
        <ArrowUpRight size={17} />
      </button>
    </form>
  );
}

export function GoalModal({ isOpen, onClose, onSubmit, initialGoal = null }) {
  const isEditing = Boolean(initialGoal?._id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      eyebrow={isEditing ? "Update Goal" : "Savings Milestone"}
      title={isEditing ? "Edit Financial Goal" : "Create Financial Goal"}
    >
      {isOpen && (
        <GoalForm
          key={initialGoal?._id || "new-goal"}
          initialGoal={initialGoal}
          onSubmit={onSubmit}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
