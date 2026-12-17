import { useState } from "react";
import { Plus } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDashboardData } from "../hooks/useDashboardData";
import { SummaryCards } from "../components/dashboard/SummaryCards";
import { CashFlowChart } from "../components/dashboard/CashFlowChart";
import { StatisticsChart } from "../components/dashboard/StatisticsChart";
import { RecentTransactions } from "../components/dashboard/RecentTransactions";
import { GoalsOverview } from "../components/dashboard/GoalsOverview";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { ErrorBanner } from "../components/common/ErrorBanner";
import { ConfirmModal } from "../components/common/ConfirmModal";
import { TransactionDetailsModal } from "../components/transactions/TransactionDetailsModal";
import { GoalModal } from "../components/goals/GoalModal";
import { ContributeModal } from "../components/goals/ContributeModal";
import { deleteTransaction } from "../services/transactionService";
import {
  contributeToGoal,
  createGoal,
  deleteGoal,
  updateGoal,
} from "../services/goalService";
import { extractErrorMessage } from "../utils/formatters";

export function Dashboard() {
  const { user } = useAuth();
  const {
    searchQuery,
    refreshVersion,
    triggerRefresh,
    openAddTransaction,
    openEditTransaction,
  } = useOutletContext();

  const {
    summary,
    trends,
    trendPeriod,
    transactions,
    goals,
    loading,
    trendsLoading,
    error,
    reload,
    changeTrendPeriod,
  } = useDashboardData(refreshVersion);

  const [actionError, setActionError] = useState("");
  const [selectedTx, setSelectedTx] = useState(null);
  const [txToDelete, setTxToDelete] = useState(null);
  const [isDeletingTx, setIsDeletingTx] = useState(false);

  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [contributingGoal, setContributingGoal] = useState(null);
  const [goalToDelete, setGoalToDelete] = useState(null);
  const [isDeletingGoal, setIsDeletingGoal] = useState(false);

  const firstName = (user?.name || "User").split(" ")[0];
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const handleConfirmDeleteTx = async () => {
    if (!txToDelete) return;
    setIsDeletingTx(true);
    setActionError("");
    try {
      await deleteTransaction(txToDelete._id);
      setTxToDelete(null);
      triggerRefresh();
    } catch (err) {
      setActionError(extractErrorMessage(err, "Failed to delete transaction."));
    } finally {
      setIsDeletingTx(false);
    }
  };

  const handleSaveGoal = async (payload, id) => {
    if (id) {
      await updateGoal(id, payload);
    } else {
      await createGoal(payload);
    }
    triggerRefresh();
  };

  const handleContributeGoal = async (id, amount) => {
    await contributeToGoal(id, amount);
    triggerRefresh();
  };

  const handleConfirmDeleteGoal = async () => {
    if (!goalToDelete) return;
    setIsDeletingGoal(true);
    setActionError("");
    try {
      await deleteGoal(goalToDelete._id);
      setGoalToDelete(null);
      triggerRefresh();
    } catch (err) {
      setActionError(extractErrorMessage(err, "Failed to delete goal."));
    } finally {
      setIsDeletingGoal(false);
    }
  };

  return (
    <>
      <header className="page-header">
        <div>
          <p className="page-eyebrow">{todayLabel}</p>
          <h1>Welcome back, {firstName}</h1>
          <p className="page-subtitle">
            Real-time overview of your balances, cash flow, and savings goals.
          </p>
        </div>
        <button type="button" className="primary-btn" onClick={openAddTransaction}>
          <Plus size={17} strokeWidth={2.5} /> Add Transaction
        </button>
      </header>

      <ErrorBanner message={error || actionError} onDismiss={() => setActionError("")} />

      {error && !loading && (
        <div>
          <button type="button" className="secondary-btn" onClick={reload}>
            Retry Loading Dashboard
          </button>
        </div>
      )}

      {loading && !summary ? (
        <LoadingSpinner label="Fetching your financial overview..." />
      ) : (
        <>
          <SummaryCards summary={summary} />

          <section className="dashboard-middle-grid">
            <CashFlowChart summary={summary} />
            <StatisticsChart
              trends={trends}
              period={trendPeriod}
              onPeriodChange={changeTrendPeriod}
              loading={trendsLoading}
            />
          </section>

          <section className="dashboard-lower-grid">
            <RecentTransactions
              transactions={transactions}
              globalSearch={searchQuery}
              onAddTransaction={openAddTransaction}
              onViewTransaction={setSelectedTx}
              onEditTransaction={openEditTransaction}
              onDeleteTransaction={setTxToDelete}
            />

            <GoalsOverview
              goals={goals}
              onAddGoal={() => {
                setEditingGoal(null);
                setIsGoalModalOpen(true);
              }}
              onEditGoal={(goal) => {
                setEditingGoal(goal);
                setIsGoalModalOpen(true);
              }}
              onContributeGoal={setContributingGoal}
              onDeleteGoal={setGoalToDelete}
            />
          </section>
        </>
      )}

      <TransactionDetailsModal
        transaction={selectedTx}
        onClose={() => setSelectedTx(null)}
        onEdit={openEditTransaction}
        onDelete={setTxToDelete}
      />

      <ConfirmModal
        isOpen={Boolean(txToDelete)}
        onClose={() => setTxToDelete(null)}
        onConfirm={handleConfirmDeleteTx}
        title="Delete Transaction"
        message={`Are you sure you want to delete "${txToDelete?.name}"? Your balance and analytics will update immediately.`}
        isSubmitting={isDeletingTx}
      />

      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => {
          setIsGoalModalOpen(false);
          setEditingGoal(null);
        }}
        onSubmit={handleSaveGoal}
        initialGoal={editingGoal}
      />

      <ContributeModal
        goal={contributingGoal}
        onClose={() => setContributingGoal(null)}
        onContribute={handleContributeGoal}
      />

      <ConfirmModal
        isOpen={Boolean(goalToDelete)}
        onClose={() => setGoalToDelete(null)}
        onConfirm={handleConfirmDeleteGoal}
        title="Delete Savings Goal"
        message={`Remove "${goalToDelete?.name}" from your savings goals?`}
        isSubmitting={isDeletingGoal}
      />
    </>
  );
}
