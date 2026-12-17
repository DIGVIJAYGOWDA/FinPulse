const Goal = require("../models/Goal");
const { AppError } = require("../middleware/errorHandler");
const {
  ensureValidObjectId,
  parsePositiveAmount,
  parseNonNegativeAmount,
} = require("../utils/validation");

const enrichGoal = (goalDoc) => {
  const goal = goalDoc.toObject ? goalDoc.toObject() : goalDoc;
  const progress =
    goal.targetAmount > 0
      ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 1000) / 10)
      : 0;
  const remaining = Math.max(0, Math.round((goal.targetAmount - goal.currentAmount) * 100) / 100);
  const completed = goal.currentAmount >= goal.targetAmount;
  return { ...goal, progress, remaining, completed };
};

exports.list = async (req, res, next) => {
  try {
    const goals = await Goal.find({ user: req.user.id }).sort({ createdAt: -1 });
    const enriched = goals.map(enrichGoal);

    const totalTarget = enriched.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalSaved = enriched.reduce((sum, g) => sum + g.currentAmount, 0);
    const overallProgress =
      totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 1000) / 10) : 0;

    res.json({
      success: true,
      goals: enriched,
      summary: {
        totalTarget: Math.round(totalTarget * 100) / 100,
        totalSaved: Math.round(totalSaved * 100) / 100,
        overallProgress,
        count: enriched.length,
        completedCount: enriched.filter((g) => g.completed).length,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, targetAmount, currentAmount, category, deadline, color } = req.body;
    const trimmedName = String(name || "").trim();
    if (!trimmedName || targetAmount === undefined) {
      throw new AppError("Goal name and target amount are required", 400);
    }

    const parsedTarget = parsePositiveAmount(targetAmount, "Target amount");
    const parsedCurrent =
      currentAmount !== undefined && currentAmount !== ""
        ? parseNonNegativeAmount(currentAmount, "Current saved amount")
        : 0;

    let parsedDeadline = null;
    if (deadline) {
      parsedDeadline = new Date(deadline);
      if (Number.isNaN(parsedDeadline.getTime())) {
        throw new AppError("Invalid deadline date", 400);
      }
    }

    const goal = await Goal.create({
      user: req.user.id,
      name: trimmedName,
      targetAmount: parsedTarget,
      currentAmount: parsedCurrent,
      category: String(category || "Savings").trim(),
      deadline: parsedDeadline,
      color: color || "emerald",
    });

    res.status(201).json({ success: true, goal: enrichGoal(goal) });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = ensureValidObjectId(req.params.id, "goal ID");
    const goal = await Goal.findOne({ _id: id, user: req.user.id });
    if (!goal) {
      throw new AppError("Goal not found", 404);
    }

    const { name, targetAmount, currentAmount, category, deadline, color } = req.body;

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (trimmedName.length < 2) throw new AppError("Goal name must be at least 2 characters", 400);
      goal.name = trimmedName;
    }
    if (targetAmount !== undefined) {
      goal.targetAmount = parsePositiveAmount(targetAmount, "Target amount");
    }
    if (currentAmount !== undefined) {
      goal.currentAmount = parseNonNegativeAmount(currentAmount, "Current saved amount");
    }
    if (category !== undefined) {
      goal.category = String(category).trim() || "Savings";
    }
    if (deadline !== undefined) {
      if (!deadline) {
        goal.deadline = null;
      } else {
        const parsedDeadline = new Date(deadline);
        if (Number.isNaN(parsedDeadline.getTime())) {
          throw new AppError("Invalid deadline date", 400);
        }
        goal.deadline = parsedDeadline;
      }
    }
    if (color !== undefined) {
      goal.color = String(color).trim() || "emerald";
    }

    await goal.save();
    res.json({ success: true, goal: enrichGoal(goal) });
  } catch (error) {
    next(error);
  }
};

exports.contribute = async (req, res, next) => {
  try {
    const id = ensureValidObjectId(req.params.id, "goal ID");
    const amount = parsePositiveAmount(req.body.amount, "Contribution amount");

    const goal = await Goal.findOneAndUpdate(
      { _id: id, user: req.user.id },
      { $inc: { currentAmount: amount } },
      { returnDocument: "after", runValidators: true }
    );

    if (!goal) {
      throw new AppError("Goal not found", 404);
    }

    res.json({ success: true, goal: enrichGoal(goal) });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = ensureValidObjectId(req.params.id, "goal ID");
    const goal = await Goal.findOneAndDelete({ _id: id, user: req.user.id });
    if (!goal) {
      throw new AppError("Goal not found", 404);
    }
    res.json({ success: true, message: "Goal deleted" });
  } catch (error) {
    next(error);
  }
};
