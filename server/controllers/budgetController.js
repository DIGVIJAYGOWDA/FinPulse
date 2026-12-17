const mongoose = require("mongoose");
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");
const { AppError } = require("../middleware/errorHandler");
const { ensureValidObjectId, parsePositiveAmount } = require("../utils/validation");

const getPeriodStart = (period) => {
  const now = new Date();
  if (period === "weekly") {
    const start = new Date(now);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  return new Date(now.getFullYear(), now.getMonth(), 1);
};

exports.list = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const budgets = await Budget.find({ user: req.user.id }).sort({ createdAt: -1 });

    const monthStart = getPeriodStart("monthly");
    const weekStart = getPeriodStart("weekly");

    const [monthlySpending, weeklySpending] = await Promise.all([
      Transaction.aggregate([
        {
          $match: {
            user: userObjectId,
            type: "expense",
            date: { $gte: monthStart },
          },
        },
        {
          $group: {
            _id: { $toLower: "$category" },
            spent: { $sum: "$amount" },
          },
        },
      ]),
      Transaction.aggregate([
        {
          $match: {
            user: userObjectId,
            type: "expense",
            date: { $gte: weekStart },
          },
        },
        {
          $group: {
            _id: { $toLower: "$category" },
            spent: { $sum: "$amount" },
          },
        },
      ]),
    ]);

    const monthlyMap = new Map(monthlySpending.map((row) => [row._id, row.spent]));
    const weeklyMap = new Map(weeklySpending.map((row) => [row._id, row.spent]));

    const enriched = budgets.map((budget) => {
      const key = budget.category.trim().toLowerCase();
      const rawSpent =
        budget.period === "weekly" ? weeklyMap.get(key) || 0 : monthlyMap.get(key) || 0;
      const spent = Math.round(rawSpent * 100) / 100;
      const remaining = Math.round((budget.limit - spent) * 100) / 100;
      const utilization =
        budget.limit > 0 ? Math.round((spent / budget.limit) * 1000) / 10 : 0;
      const status =
        utilization >= 100 ? "exceeded" : utilization >= 75 ? "warning" : "healthy";

      return {
        ...budget.toObject(),
        spent,
        remaining,
        utilization,
        status,
      };
    });

    const totalLimit = enriched.reduce((sum, item) => sum + item.limit, 0);
    const totalSpent = enriched.reduce((sum, item) => sum + item.spent, 0);
    const totalRemaining = Math.round((totalLimit - totalSpent) * 100) / 100;
    const overallUtilization =
      totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 1000) / 10 : 0;

    res.json({
      success: true,
      budgets: enriched,
      summary: {
        totalLimit: Math.round(totalLimit * 100) / 100,
        totalSpent: Math.round(totalSpent * 100) / 100,
        totalRemaining,
        overallUtilization,
        count: enriched.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { category, limit, period, color, notes } = req.body;
    const trimmedCategory = String(category || "").trim();
    if (!trimmedCategory || limit === undefined) {
      throw new AppError("Category and spending limit are required", 400);
    }

    const parsedLimit = parsePositiveAmount(limit, "Spending limit");
    const validPeriod = period === "weekly" ? "weekly" : "monthly";

    const existing = await Budget.findOne({
      user: req.user.id,
      category: new RegExp(`^${trimmedCategory.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (existing) {
      throw new AppError(`A budget for "${trimmedCategory}" already exists`, 409);
    }

    const budget = await Budget.create({
      user: req.user.id,
      category: trimmedCategory,
      limit: parsedLimit,
      period: validPeriod,
      color: color || "emerald",
      notes: String(notes || "").trim(),
    });

    res.status(201).json({ success: true, budget });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = ensureValidObjectId(req.params.id, "budget ID");
    const budget = await Budget.findOne({ _id: id, user: req.user.id });
    if (!budget) {
      throw new AppError("Budget not found", 404);
    }

    const { category, limit, period, color, notes } = req.body;

    if (category !== undefined) {
      const trimmedCategory = String(category).trim();
      if (!trimmedCategory) throw new AppError("Category cannot be empty", 400);
      budget.category = trimmedCategory;
    }
    if (limit !== undefined) {
      budget.limit = parsePositiveAmount(limit, "Spending limit");
    }
    if (period !== undefined) {
      if (!["monthly", "weekly"].includes(period)) {
        throw new AppError("Period must be monthly or weekly", 400);
      }
      budget.period = period;
    }
    if (color !== undefined) budget.color = String(color).trim();
    if (notes !== undefined) budget.notes = String(notes).trim();

    await budget.save();
    res.json({ success: true, budget });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = ensureValidObjectId(req.params.id, "budget ID");
    const budget = await Budget.findOneAndDelete({ _id: id, user: req.user.id });
    if (!budget) {
      throw new AppError("Budget not found", 404);
    }
    res.json({ success: true, message: "Budget deleted" });
  } catch (error) {
    next(error);
  }
};
