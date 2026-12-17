import { useEffect, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Edit2,
  Eye,
  Plus,
  Receipt,
  RotateCcw,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { deleteTransaction, getTransactions } from "../services/transactionService";
import { getAllCategories } from "../utils/categories";
import { extractErrorMessage, formatCurrency, formatDate } from "../utils/formatters";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { ErrorBanner } from "../components/common/ErrorBanner";
import { EmptyState } from "../components/common/EmptyState";
import { ConfirmModal } from "../components/common/ConfirmModal";
import { TransactionDetailsModal } from "../components/transactions/TransactionDetailsModal";

export function Transactions() {
  const { user } = useAuth();
  const currency = user?.currency || "INR";
  const [searchParams] = useSearchParams();

  const {
    searchQuery,
    setSearchQuery,
    refreshVersion,
    triggerRefresh,
    openAddTransaction,
    openEditTransaction,
  } = useOutletContext();

  const [type, setType] = useState("all");
  const [category, setCategory] = useState(() => searchParams.get("category") || "all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTx, setSelectedTx] = useState(null);
  const [txToDelete, setTxToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const categories = getAllCategories(user?.customCategories, "all");

  useEffect(() => {
    let active = true;
    getTransactions({
      type,
      category,
      search: searchQuery,
      startDate,
      endDate,
      sort,
      page,
      limit: 12,
    })
      .then((res) => {
        if (!active) return;
        setTransactions(res.transactions || []);
        setPagination(res.pagination || { total: 0, page: 1, totalPages: 1 });
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, "Failed to load transactions."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [type, category, searchQuery, startDate, endDate, sort, page, refreshVersion]);

  const handleResetFilters = () => {
    setType("all");
    setCategory("all");
    setStartDate("");
    setEndDate("");
    setSort("newest");
    setSearchQuery("");
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!txToDelete) return;
    setIsDeleting(true);
    setError("");
    try {
      await deleteTransaction(txToDelete._id);
      setTxToDelete(null);
      triggerRefresh();
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to delete transaction."));
    } finally {
      setIsDeleting(false);
    }
  };

  const visibleIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const visibleExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <>
      <header className="page-header">
        <div>
          <p className="page-eyebrow">Money Movement</p>
          <h1>Transactions</h1>
          <p className="page-subtitle">
            Search, filter, inspect, edit, and manage all recorded transactions.
          </p>
        </div>
        <button type="button" className="primary-btn" onClick={openAddTransaction}>
          <Plus size={17} strokeWidth={2.5} /> Add Transaction
        </button>
      </header>

      <section className="cards-grid-3">
        <article className="summary-card">
          <div className="summary-card-top">
            <div className="summary-icon-badge income">
              <ArrowDownLeft size={19} />
            </div>
            <span className="trend-pill positive">Inflow</span>
          </div>
          <div>
            <p className="summary-label">Page Income Total</p>
            <div className="summary-value">{formatCurrency(visibleIncome, currency)}</div>
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <div className="summary-icon-badge expense">
              <ArrowUpRight size={19} />
            </div>
            <span className="trend-pill negative">Outflow</span>
          </div>
          <div>
            <p className="summary-label">Page Expense Total</p>
            <div className="summary-value">{formatCurrency(visibleExpenses, currency)}</div>
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <div className="summary-icon-badge savings">
              <TrendingUp size={19} />
            </div>
            <span className="trend-pill">{pagination.total} matching</span>
          </div>
          <div>
            <p className="summary-label">Page Net Flow</p>
            <div className="summary-value">
              {formatCurrency(visibleIncome - visibleExpenses, currency)}
            </div>
          </div>
        </article>
      </section>

      <ErrorBanner message={error} onDismiss={() => setError("")} />

      <article className="card">
        <div className="filter-bar">
          <div className="filter-group">
            <div className="segmented-control" role="group" aria-label="Filter by type">
              {["all", "income", "expense"].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`segmented-btn ${type === item ? "active" : ""}`}
                  onClick={() => {
                    setType(item);
                    setPage(1);
                  }}
                >
                  {item === "all" ? "All" : item === "income" ? "Income" : "Expenses"}
                </button>
              ))}
            </div>

            <select
              className="compact-select"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <input
              type="date"
              className="compact-input"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              aria-label="Start date"
              title="From date"
            />
            <input
              type="date"
              className="compact-input"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              aria-label="End date"
              title="To date"
            />
          </div>

          <div className="filter-group">
            <select
              className="compact-select"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort transactions"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="amount_desc">Highest Amount</option>
              <option value="amount_asc">Lowest Amount</option>
            </select>

            <button type="button" className="secondary-btn" onClick={handleResetFilters}>
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading transactions..." />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No transactions found"
            description="No records matched your current filters. Add a transaction or reset your filters."
            action={
              <div style={{ display: "flex", gap: 10 }}>
                <button type="button" className="secondary-btn" onClick={handleResetFilters}>
                  Clear Filters
                </button>
                <button type="button" className="primary-btn" onClick={openAddTransaction}>
                  <Plus size={16} /> Add Transaction
                </button>
              </div>
            }
          />
        ) : (
          <>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Transaction</th>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th style={{ textAlign: "right" }}>Amount</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => {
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
                              onClick={() => setSelectedTx(tx)}
                              aria-label={`View ${tx.name}`}
                              title="View details"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn-sm"
                              onClick={() => openEditTransaction(tx)}
                              aria-label={`Edit ${tx.name}`}
                              title="Edit transaction"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn-sm danger"
                              onClick={() => setTxToDelete(tx)}
                              aria-label={`Delete ${tx.name}`}
                              title="Delete transaction"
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

            {pagination.totalPages > 1 && (
              <div className="pagination-bar">
                <span>
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                </span>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="secondary-btn"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </article>

      <TransactionDetailsModal
        transaction={selectedTx}
        onClose={() => setSelectedTx(null)}
        onEdit={openEditTransaction}
        onDelete={setTxToDelete}
      />

      <ConfirmModal
        isOpen={Boolean(txToDelete)}
        onClose={() => setTxToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Transaction"
        message={`Delete "${txToDelete?.name}"? This will immediately update your dashboard totals.`}
        isSubmitting={isDeleting}
      />
    </>
  );
}
