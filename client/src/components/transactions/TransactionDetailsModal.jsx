import { Edit2, Trash2 } from "lucide-react";
import { Modal } from "../common/Modal";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";

export function TransactionDetailsModal({
  transaction,
  onClose,
  onEdit,
  onDelete,
}) {
  const { user } = useAuth();
  if (!transaction) return null;

  const isIncome = transaction.type === "income";

  return (
    <Modal
      isOpen={Boolean(transaction)}
      onClose={onClose}
      eyebrow="Transaction Details"
      title={transaction.name}
    >
      <div className="form-stack">
        <div
          style={{
            padding: 18,
            borderRadius: 14,
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-color)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>Amount</span>
            <div
              className={`amount-text ${transaction.type}`}
              style={{ fontSize: 26, marginTop: 4 }}
            >
              {isIncome ? "+" : "-"}
              {formatCurrency(transaction.amount, user?.currency)}
            </div>
          </div>
          <span className={`type-pill ${transaction.type}`}>
            {isIncome ? "Income" : "Expense"}
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
          }}
        >
          <div className="cashflow-legend-item">
            <span style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>Category</span>
            <strong style={{ fontSize: 14 }}>{transaction.category}</strong>
          </div>
          <div className="cashflow-legend-item">
            <span style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>Date</span>
            <strong style={{ fontSize: 14 }}>{formatDate(transaction.date)}</strong>
          </div>
        </div>

        <div className="cashflow-legend-item">
          <span style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>Notes</span>
          <p style={{ fontSize: 13.5, color: "var(--text-primary)", marginTop: 4 }}>
            {transaction.notes ? transaction.notes : "No notes added for this transaction."}
          </p>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
          <button
            type="button"
            className="danger-btn"
            onClick={() => {
              onClose();
              onDelete(transaction);
            }}
          >
            <Trash2 size={15} /> Delete
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              onClose();
              onEdit(transaction);
            }}
          >
            <Edit2 size={15} /> Edit
          </button>
        </div>
      </div>
    </Modal>
  );
}
