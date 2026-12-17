import { useMemo, useState } from "react";
import { ArrowRight, Edit2, Eye, Plus, Receipt, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";
import { EmptyState } from "../common/EmptyState";

export function RecentTransactions({
  transactions = [],
  globalSearch = "",
  onAddTransaction,
  onViewTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) {
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [localSearch, setLocalSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const availableCategories = useMemo(() => {
    const set = new Set(transactions.map((t) => t.category).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [transactions]);

  const effectiveSearch = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (categoryFilter !== "all" && tx.category !== categoryFilter) return false;
      if (effectiveSearch) {
        const hay = `${tx.name} ${tx.category} ${tx.notes || ""}`.toLowerCase();
        if (!hay.includes(effectiveSearch)) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, categoryFilter, effectiveSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <article className="card">
      <div className="card-header">
        <div>
          <h2>Recent Transactions</h2>
          <p>Latest inflows and outflows across your account</p>
        </div>

        <Link to="/transactions" className="text-link-btn">
          See more <ArrowRight size={14} />
        </Link>
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          <input
            type="search"
            className="compact-input"
            placeholder="Filter by name..."
            value={localSearch}
            onChange={(e) => {
              setLocalSearch(e.target.value);
              setPage(1);
            }}
            aria-label="Filter recent transactions"
          />
          <select
            className="compact-select"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by transaction type"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            className="compact-select"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
          >
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "all" ? "All Categories" : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={transactions.length === 0 ? "No transactions yet" : "No matching transactions"}
          description={
            transactions.length === 0
              ? "Add your first income or expense to start tracking your financial activity."
              : "Try clearing or adjusting your search and filters."
          }
          action={
            transactions.length === 0 && (
              <button type="button" className="primary-btn" onClick={onAddTransaction}>
                <Plus size={16} /> Add Transaction
              </button>
            )
          }
        />
      ) : (
        <>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th style={{ textAlign: "right" }}>Amount</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((tx) => {
                  const isIncome = tx.type === "income";
                  return (
                    <tr key={tx._id}>
                      <td>
                        <div className="tx-name-cell">
                          <span className={`tx-avatar ${tx.type}`}>
                            {tx.name?.[0]?.toUpperCase() || "T"}
                          </span>
                          <div>
                            <span className="tx-title">{tx.name}</span>
                            {tx.notes && <span className="tx-notes">{tx.notes}</span>}
                          </div>
                        </div>
                      </td>
                      <td>{formatDate(tx.date)}</td>
                      <td>{tx.category}</td>
                      <td>
                        <span className={`type-pill ${tx.type}`}>
                          {isIncome ? "Income" : "Expense"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <span className={`amount-text ${tx.type}`}>
                          {isIncome ? "+" : "-"}
                          {formatCurrency(tx.amount, currency)}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-btn-sm"
                            onClick={() => onViewTransaction(tx)}
                            aria-label={`View details for ${tx.name}`}
                            title="Details"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn-sm"
                            onClick={() => onEditTransaction(tx)}
                            aria-label={`Edit ${tx.name}`}
                            title="Edit"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn-sm danger"
                            onClick={() => onDeleteTransaction(tx)}
                            aria-label={`Delete ${tx.name}`}
                            title="Delete"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination-bar">
              <span>
                Page {currentPage} of {totalPages} ({filtered.length} items)
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="secondary-btn"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </article>
  );
}
