import { useState } from "react";
import { Plus } from "lucide-react";
import { Modal } from "../common/Modal";
import { ErrorBanner } from "../common/ErrorBanner";
import { extractErrorMessage, formatCurrency, getCurrencySymbol } from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";

function ContributeForm({ goal, onContribute, onClose }) {
  const { user } = useAuth();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currencySymbol = getCurrencySymbol(user?.currency);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) {
      setError("Contribution must be a positive amount.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onContribute(goal._id, num);
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to update goal progress."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <ErrorBanner message={error} onDismiss={() => setError("")} />

      <div className="cashflow-legend-item">
        <div className="cashflow-legend-top">
          <span>Current Progress</span>
          <span>{goal.progress}%</span>
        </div>
        <strong>
          {formatCurrency(goal.currentAmount, user?.currency)} of{" "}
          {formatCurrency(goal.targetAmount, user?.currency)}
        </strong>
      </div>

      <label className="field-label">
        Amount to Add ({currencySymbol})
        <input
          className="field-input"
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="1000"
          required
          autoFocus
        />
      </label>

      <button
        type="submit"
        className="primary-btn"
        style={{ width: "100%", marginTop: 6 }}
        disabled={isSubmitting}
      >
        <Plus size={16} />
        {isSubmitting ? "Adding..." : "Add Savings"}
      </button>
    </form>
  );
}

export function ContributeModal({ goal, onClose, onContribute }) {
  return (
    <Modal
      isOpen={Boolean(goal)}
      onClose={onClose}
      eyebrow="Add Progress"
      title={goal ? `Contribute to ${goal.name}` : "Add Savings"}
    >
      {goal && (
        <ContributeForm
          key={goal._id}
          goal={goal}
          onContribute={onContribute}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
