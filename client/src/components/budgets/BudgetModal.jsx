import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Modal } from "../common/Modal";
import { ErrorBanner } from "../common/ErrorBanner";
import { getAllCategories } from "../../utils/categories";
import { extractErrorMessage, getCurrencySymbol } from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";

function BudgetForm({ initialBudget, onSubmit, onClose }) {
  const { user } = useAuth();
  const isEditing = Boolean(initialBudget?._id);
  const currencySymbol = getCurrencySymbol(user?.currency);
  const categories = getAllCategories(user?.customCategories, "expense");

  const [category, setCategory] = useState(initialBudget?.category || categories[0] || "Groceries");
  const [limit, setLimit] = useState(
    initialBudget?.limit !== undefined ? String(initialBudget.limit) : ""
  );
  const [period, setPeriod] = useState(initialBudget?.period || "monthly");
  const [notes, setNotes] = useState(initialBudget?.notes || "");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const parsedLimit = Number(limit);
    if (!category.trim()) {
      setError("Please select a category.");
      return;
    }
    if (!Number.isFinite(parsedLimit) || parsedLimit < 1) {
      setError("Spending limit must be at least 1.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(
        {
          category: category.trim(),
          limit: parsedLimit,
          period,
          notes: notes.trim(),
        },
        initialBudget?._id
      );
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to save budget."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <ErrorBanner message={error} onDismiss={() => setError("")} />

      <label className="field-label">
        Category
        <select
          className="field-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </label>

      <div className="form-grid-2">
        <label className="field-label">
          Spending Limit ({currencySymbol})
          <input
            className="field-input"
            type="number"
            min="1"
            step="1"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            placeholder="5000"
            required
            autoFocus
          />
        </label>

        <label className="field-label">
          Budget Cycle
          <select
            className="field-select"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
          </select>
        </label>
      </div>

      <label className="field-label">
        Notes (Optional)
        <input
          className="field-input"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={200}
          placeholder="e.g. Keep dining under target"
        />
      </label>

      <button
        type="submit"
        className="primary-btn"
        style={{ width: "100%", marginTop: 6 }}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Saving..." : isEditing ? "Save Budget" : "Create Budget"}
        <ArrowUpRight size={17} />
      </button>
    </form>
  );
}

export function BudgetModal({ isOpen, onClose, onSubmit, initialBudget = null }) {
  const isEditing = Boolean(initialBudget?._id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      eyebrow={isEditing ? "Edit Limit" : "Plan Ahead"}
      title={isEditing ? "Update Budget" : "Create Budget"}
    >
      {isOpen && (
        <BudgetForm
          key={initialBudget?._id || "new-budget"}
          initialBudget={initialBudget}
          onSubmit={onSubmit}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
