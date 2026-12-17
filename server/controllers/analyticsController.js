const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const Goal = require("../models/Goal");

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const calcPercentChange = (current, previous, hasPreviousData) => {
  if (!hasPreviousData || previous === 0) return null;
  const pct = ((current - previous) / Math.abs(previous)) * 100;
  return Math.round(pct * 10) / 10;
};

exports.summary = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [totalsAgg, periodAgg, categoryAgg, goalsAgg] = await Promise.all([
      Transaction.aggregate([
        { $match: { user: userObjectId } },
        {
          $group: {
            _id: "$type",
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
      ]),
      Transaction.aggregate([
        {
          $match: {
            user: userObjectId,
            date: { $gte: prevMonthStart, $lt: nextMonthStart },
          },
        },
        {
          $project: {
            type: 1,
            amount: 1,
            period: {
              $cond: [{ $gte: ["$date", currentMonthStart] }, "current", "previous"],
            },
          },
        },
        {
          $group: {
            _id: { period: "$period", type: "$type" },
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
      ]),
      Transaction.aggregate([
        { $match: { user: userObjectId, type: "expense" } },
        {
          $group: {
            _id: "$category",
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]),
      Goal.aggregate([
        { $match: { user: userObjectId } },
        {
          $group: {
            _id: null,
            totalTarget: { $sum: "$targetAmount" },
            totalSaved: { $sum: "$currentAmount" },
            count: { $sum: 1 },
            completedCount: {
              $sum: {
                $cond: [{ $gte: ["$currentAmount", "$targetAmount"] }, 1, 0],
              },
            },
          },
        },
      ]),
    ]);

    let income = 0;
    let expenses = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    for (const row of totalsAgg) {
      if (row._id === "income") {
        income = Math.round(row.total * 100) / 100;
        incomeCount = row.count;
      } else if (row._id === "expense") {
        expenses = Math.round(row.total * 100) / 100;
        expenseCount = row.count;
      }
    }

    const balance = Math.round((income - expenses) * 100) / 100;
    const savings = Math.max(0, balance);
    const savingsRate = income > 0 ? Math.round((savings / income) * 1000) / 10 : 0;

    let currentMonthIncome = 0;
    let currentMonthExpenses = 0;
    let prevMonthIncome = 0;
    let prevMonthExpenses = 0;
    let prevMonthCount = 0;

    for (const row of periodAgg) {
      if (row._id.period === "current") {
        if (row._id.type === "income") currentMonthIncome = row.total;
        if (row._id.type === "expense") currentMonthExpenses = row.total;
      } else if (row._id.period === "previous") {
        prevMonthCount += row.count;
        if (row._id.type === "income") prevMonthIncome = row.total;
        if (row._id.type === "expense") prevMonthExpenses = row.total;
      }
    }

    const currentMonthBalance = currentMonthIncome - currentMonthExpenses;
    const prevMonthBalance = prevMonthIncome - prevMonthExpenses;
    const currentMonthSavings = Math.max(0, currentMonthBalance);
    const prevMonthSavings = Math.max(0, prevMonthBalance);
    const hasPreviousPeriod = prevMonthCount > 0;

    const byCategoryMap = {};
    const categoryBreakdown = categoryAgg.map((item) => {
      const roundedTotal = Math.round(item.total * 100) / 100;
      byCategoryMap[item._id] = roundedTotal;
      return {
        category: item._id,
        total: roundedTotal,
        count: item.count,
        percentage: expenses > 0 ? Math.round((roundedTotal / expenses) * 1000) / 10 : 0,
      };
    });

    const goalStats = goalsAgg[0] || {
      totalTarget: 0,
      totalSaved: 0,
      count: 0,
      completedCount: 0,
    };

    res.json({
      success: true,
      summary: {
        balance,
        income,
        expenses,
        savings,
        savingsRate,
        transactionCount: incomeCount + expenseCount,
        incomeCount,
        expenseCount,
        monthly: {
          currentIncome: Math.round(currentMonthIncome * 100) / 100,
          currentExpenses: Math.round(currentMonthExpenses * 100) / 100,
          previousIncome: Math.round(prevMonthIncome * 100) / 100,
          previousExpenses: Math.round(prevMonthExpenses * 100) / 100,
        },
        changes: {
          hasPreviousPeriod,
          balance: calcPercentChange(currentMonthBalance, prevMonthBalance, hasPreviousPeriod),
          income: calcPercentChange(currentMonthIncome, prevMonthIncome, hasPreviousPeriod && prevMonthIncome > 0),
          expenses: calcPercentChange(currentMonthExpenses, prevMonthExpenses, hasPreviousPeriod && prevMonthExpenses > 0),
          savings: calcPercentChange(currentMonthSavings, prevMonthSavings, hasPreviousPeriod && prevMonthSavings > 0),
        },
        cashFlow: [
          { name: "Savings", value: savings, key: "savings" },
          { name: "Income", value: income, key: "income" },
          { name: "Expenses", value: expenses, key: "expenses" },
        ],
        byCategory: byCategoryMap,
        categoryBreakdown,
        goalsSummary: {
          totalTarget: Math.round(goalStats.totalTarget * 100) / 100,
          totalSaved: Math.round(goalStats.totalSaved * 100) / 100,
          count: goalStats.count,
          completedCount: goalStats.completedCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.trends = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const period = req.query.period === "weekly" ? "weekly" : "monthly";
    const now = new Date();

    if (period === "weekly") {
      const startDate = new Date(now);
      startDate.setDate(now.getDate() - 6);
      startDate.setHours(0, 0, 0, 0);

      const agg = await Transaction.aggregate([
        { $match: { user: userObjectId, date: { $gte: startDate } } },
        {
          $group: {
            _id: {
              day: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
              type: "$type",
            },
            total: { $sum: "$amount" },
          },
        },
      ]);

      const map = {};
      for (const row of agg) {
        if (!map[row._id.day]) map[row._id.day] = { income: 0, expenses: 0 };
        if (row._id.type === "income") map[row._id.day].income = Math.round(row.total * 100) / 100;
        if (row._id.type === "expense") map[row._id.day].expenses = Math.round(row.total * 100) / 100;
      }

      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const points = [];
      for (let i = 6; i >= 0; i -= 1) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const entry = map[key] || { income: 0, expenses: 0 };
        points.push({
          key,
          label: `${dayNames[d.getDay()]} ${d.getDate()}`,
          income: entry.income,
          expenses: entry.expenses,
          savings: Math.max(0, Math.round((entry.income - entry.expenses) * 100) / 100),
        });
      }

      return res.json({ success: true, period: "weekly", trends: points });
    }

    const monthsCount = Math.min(12, Math.max(3, parseInt(req.query.months, 10) || 6));
    const startMonth = new Date(now.getFullYear(), now.getMonth() - (monthsCount - 1), 1);

    const agg = await Transaction.aggregate([
      { $match: { user: userObjectId, date: { $gte: startMonth } } },
      {
        $group: {
          _id: {
            monthKey: { $dateToString: { format: "%Y-%m", date: "$date" } },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
    ]);

    const map = {};
    for (const row of agg) {
      if (!map[row._id.monthKey]) map[row._id.monthKey] = { income: 0, expenses: 0 };
      if (row._id.type === "income") map[row._id.monthKey].income = Math.round(row.total * 100) / 100;
      if (row._id.type === "expense") map[row._id.monthKey].expenses = Math.round(row.total * 100) / 100;
    }

    const points = [];
    for (let i = monthsCount - 1; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const entry = map[key] || { income: 0, expenses: 0 };
      points.push({
        key,
        label: MONTH_NAMES[d.getMonth()],
        income: entry.income,
        expenses: entry.expenses,
        savings: Math.max(0, Math.round((entry.income - entry.expenses) * 100) / 100),
      });
    }

    return res.json({ success: true, period: "monthly", trends: points });
  } catch (error) {
    next(error);
  }
};

exports.categories = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const range = req.query.range || "all";
    const typeFilter = req.query.type === "income" ? "income" : "expense";
    const now = new Date();

    const matchStage = { user: userObjectId, type: typeFilter };
    if (range === "month") {
      matchStage.date = {
        $gte: new Date(now.getFullYear(), now.getMonth(), 1),
        $lt: new Date(now.getFullYear(), now.getMonth() + 1, 1),
      };
    } else if (range === "30d") {
      const start = new Date(now);
      start.setDate(now.getDate() - 30);
      matchStage.date = { $gte: start };
    }

    const agg = await Transaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
          lastTransaction: { $max: "$date" },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const grandTotal = agg.reduce((acc, item) => acc + item.total, 0);
    const categories = agg.map((item) => ({
      category: item._id,
      total: Math.round(item.total * 100) / 100,
      count: item.count,
      percentage: grandTotal > 0 ? Math.round((item.total / grandTotal) * 1000) / 10 : 0,
      lastTransaction: item.lastTransaction,
    }));

    res.json({
      success: true,
      range,
      type: typeFilter,
      totalAmount: Math.round(grandTotal * 100) / 100,
      categories,
    });
  } catch (error) {
    next(error);
  }
};
