import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Modal } from "../common/Modal";
import { ErrorBanner } from "../common/ErrorBanner";
import { getAllCategories } from "../../utils/categories";
import {
  extractErrorMessage,
  getCurrencySymbol,
  toDateInputValue,
} from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";

function TransactionForm({ initialTransaction, onSubmit, onClose }) {
  const { user } = useAuth();
  const isEditing = Boolean(initialTransaction?._id);
  const currencySymbol = getCurrencySymbol(user?.currency);

  const [type, setType] = useState(initialTransaction?.type || "expense");
  const [name, setName] = useState(initialTransaction?.name || "");
  const [amount, setAmount] = useState(
    initialTransaction?.amount !== undefined ? String(initialTransaction.amount) : ""
  );
  const [category, setCategory] = useState(initialTransaction?.category || "Groceries");
  const [date, setDate] = useState(toDateInputValue(initialTransaction?.date));
  const [notes, setNotes] = useState(initialTransaction?.notes || "");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = getAllCategories(user?.customCategories, type);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const nextList = getAllCategories(user?.customCategories, nextType);
    if (!nextList.includes(category)) {
      setCategory(nextList[0] || "Other");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const numericAmount = Number(amount);

    if (!trimmedName) {
      setError("Please enter a transaction description.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Amount must be a positive number greater than zero.");
      return;
    }
    if (!category.trim()) {
      setError("Please select a category.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(
        {
          name: trimmedName,
          amount: numericAmount,
          type,
          category: category.trim(),
          date: date || undefined,
          notes: notes.trim(),
        },
        initialTransaction?._id
      );
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to save transaction."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <ErrorBanner message={error} onDismiss={() => setError("")} />

      <div className="type-switch" role="group" aria-label="Transaction type">
        <button
          type="button"
          className={type === "expense" ? "active-expense" : ""}
          onClick={() => handleTypeChange("expense")}
        >
          Expense
        </button>
        <button
          type="button"
          className={type === "income" ? "active-income" : ""}
          onClick={() => handleTypeChange("income")}
        >
          Income
        </button>
      </div>

      <label className="field-label">
        Transaction Name
        <input
          className="field-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={type === "income" ? "e.g. Monthly Salary" : "e.g. Whole Foods Market"}
          maxLength={100}
          required
          autoFocus
        />
      </label>

      <div className="form-grid-2">
        <label className="field-label">
          Amount ({currencySymbol})
          <input
            className="field-input"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
          />
        </label>

        <label className="field-label">
          Date
          <input
            className="field-input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>
      </div>

      <label className="field-label">
        Category
        <select
          className="field-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label className="field-label">
        Notes (Optional)
        <textarea
          className="field-textarea"
          rows={2}
          maxLength={300}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add context or merchant details..."
        />
      </label>

      <button
        type="submit"
        className="primary-btn"
        style={{ width: "100%", marginTop: 6 }}
        disabled={isSubmitting}
      >
        {isSubmitting
          ? "Saving..."
          : isEditing
          ? "Update Transaction"
          : "Save Transaction"}
        <ArrowUpRight size={17} />
      </button>
    </form>
  );
}

export function TransactionModal({
  isOpen,
  onClose,
  onSubmit,
  initialTransaction = null,
}) {
  const isEditing = Boolean(initialTransaction?._id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      eyebrow={isEditing ? "Update Record" : "New Activity"}
      title={isEditing ? "Edit Transaction" : "Add Transaction"}
    >
      {isOpen && (
        <TransactionForm
          key={initialTransaction?._id || "new-tx"}
          initialTransaction={initialTransaction}
          onSubmit={onSubmit}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
