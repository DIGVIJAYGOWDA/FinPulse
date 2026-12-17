import { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { TransactionModal } from "../transactions/TransactionModal";
import { useAuth } from "../../hooks/useAuth";
import { createTransaction, updateTransaction } from "../../services/transactionService";
import { getAnalyticsSummary } from "../../services/analyticsService";
import { getBudgets } from "../../services/budgetService";
import { getGoals } from "../../services/goalService";

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const [meta, setMeta] = useState({
    transactionCount: 0,
    budgets: [],
    goals: [],
  });

  const triggerRefresh = useCallback(() => {
    setRefreshVersion((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getAnalyticsSummary(), getBudgets(), getGoals()])
      .then(([summaryRes, budgetsRes, goalsRes]) => {
        if (!active) return;
        setMeta({
          transactionCount: summaryRes?.summary?.transactionCount || 0,
          budgets: budgetsRes?.budgets || [],
          goals: goalsRes?.goals || [],
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [refreshVersion]);

  const alerts = useMemo(() => {
    const list = [];
    if (user?.notifications?.budgetAlerts !== false) {
      meta.budgets.forEach((b) => {
        if (b.status === "exceeded") {
          list.push({
            severity: "danger",
            title: `${b.category} budget exceeded`,
            message: `Used ${b.utilization}% of your ${b.period} limit.`,
          });
        } else if (b.status === "warning") {
          list.push({
            severity: "warning",
            title: `${b.category} budget at ${b.utilization}%`,
            message: "Approaching your spending limit.",
          });
        }
      });
    }
    if (user?.notifications?.goalMilestones !== false) {
      meta.goals.forEach((g) => {
        if (g.completed) {
          list.push({
            severity: "success",
            title: `Goal achieved: ${g.name}`,
            message: "You reached 100% of your target savings.",
          });
        }
      });
    }
    return list.slice(0, 5);
  }, [meta.budgets, meta.goals, user?.notifications]);

  const handleOpenAddTransaction = useCallback(() => {
    setEditingTx(null);
    setIsTxModalOpen(true);
  }, []);

  const handleOpenEditTransaction = useCallback((tx) => {
    setEditingTx(tx);
    setIsTxModalOpen(true);
  }, []);

  const handleSaveTransaction = async (payload, id) => {
    if (id) {
      await updateTransaction(id, payload);
    } else {
      await createTransaction(payload);
    }
    triggerRefresh();
  };

  const handleLogout = async () => {
    await logout();
    navigate("/auth", { replace: true });
  };

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
        transactionCount={meta.transactionCount}
      />

      <div className="main-content">
        <Navbar
          onMenuOpen={() => setIsSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenAddTransaction={handleOpenAddTransaction}
          alerts={alerts}
        />

        <main className="content-wrap">
          <Outlet
            context={{
              searchQuery,
              setSearchQuery,
              refreshVersion,
              triggerRefresh,
              openAddTransaction: handleOpenAddTransaction,
              openEditTransaction: handleOpenEditTransaction,
            }}
          />
        </main>
      </div>

      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => {
          setIsTxModalOpen(false);
          setEditingTx(null);
        }}
        onSubmit={handleSaveTransaction}
        initialTransaction={editingTx}
      />
    </div>
  );
}
