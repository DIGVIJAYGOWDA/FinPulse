import { useCallback, useEffect, useState } from "react";
import { getAnalyticsSummary, getAnalyticsTrends } from "../services/analyticsService";
import { getTransactions } from "../services/transactionService";
import { getGoals } from "../services/goalService";
import { getBudgets } from "../services/budgetService";
import { extractErrorMessage } from "../utils/formatters";

export const useDashboardData = (refreshVersion = 0) => {
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [trendPeriod, setTrendPeriod] = useState("monthly");
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trendsLoading, setTrendsLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async (period) => {
    const [summaryRes, trendsRes, txRes, goalsRes, budgetsRes] = await Promise.all([
      getAnalyticsSummary(),
      getAnalyticsTrends(period),
      getTransactions({ limit: 50 }),
      getGoals(),
      getBudgets(),
    ]);

    return {
      summary: summaryRes.summary,
      trends: trendsRes.trends || [],
      transactions: txRes.transactions || [],
      goals: goalsRes.goals || [],
      budgets: budgetsRes.budgets || [],
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchDashboard(trendPeriod)
      .then((res) => {
        if (!active) return;
        setSummary(res.summary);
        setTrends(res.trends);
        setTransactions(res.transactions);
        setGoals(res.goals);
        setBudgets(res.budgets);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, "Failed to load dashboard data."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchDashboard, trendPeriod, refreshVersion]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchDashboard(trendPeriod);
      setSummary(res.summary);
      setTrends(res.trends);
      setTransactions(res.transactions);
      setGoals(res.goals);
      setBudgets(res.budgets);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, [fetchDashboard, trendPeriod]);

  const changeTrendPeriod = useCallback(async (nextPeriod) => {
    setTrendPeriod(nextPeriod);
    setTrendsLoading(true);
    try {
      const res = await getAnalyticsTrends(nextPeriod);
      setTrends(res.trends || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load statistics."));
    } finally {
      setTrendsLoading(false);
    }
  }, []);

  return {
    summary,
    trends,
    trendPeriod,
    transactions,
    goals,
    budgets,
    loading,
    trendsLoading,
    error,
    reload,
    changeTrendPeriod,
  };
};
