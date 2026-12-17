const Transaction = require("../models/Transaction");
const { AppError } = require("../middleware/errorHandler");
const {
  ensureValidObjectId,
  parsePositiveAmount,
  escapeRegex,
} = require("../utils/validation");

exports.list = async (req, res, next) => {
  try {
    const filter = { user: req.user.id };

    if (req.query.type && req.query.type !== "all") {
      if (!["income", "expense"].includes(req.query.type)) {
        throw new AppError("Invalid transaction type filter", 400);
      }
      filter.type = req.query.type;
    }

    if (req.query.category && req.query.category !== "all") {
      filter.category = new RegExp(`^${escapeRegex(req.query.category.trim())}$`, "i");
    }

    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
      filter.$or = [{ name: regex }, { category: regex }, { notes: regex }];
    }

    if (req.query.startDate || req.query.endDate) {
      filter.date = {};
      if (req.query.startDate) {
        const start = new Date(req.query.startDate);
        if (Number.isNaN(start.getTime())) {
          throw new AppError("Invalid startDate format", 400);
        }
        filter.date.$gte = start;
      }
      if (req.query.endDate) {
        const end = new Date(req.query.endDate);
        if (Number.isNaN(end.getTime())) {
          throw new AppError("Invalid endDate format", 400);
        }
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    const sortOrder = req.query.sort === "oldest"
      ? { date: 1, createdAt: 1 }
      : req.query.sort === "amount_desc"
      ? { amount: -1, date: -1 }
      : req.query.sort === "amount_asc"
      ? { amount: 1, date: -1 }
      : { date: -1, createdAt: -1 };

    const usePagination = req.query.page !== undefined || (req.query.limit !== undefined && req.query.limit !== "all");
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = usePagination ? Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20)) : 0;

    const total = await Transaction.countDocuments(filter);

    let query = Transaction.find(filter).sort(sortOrder);
    if (usePagination) {
      query = query.skip((page - 1) * limit).limit(limit);
    }

    const transactions = await query;

    res.json({
      success: true,
      transactions,
      pagination: {
        total,
        page: usePagination ? page : 1,
        limit: usePagination ? limit : total,
        totalPages: usePagination ? Math.max(1, Math.ceil(total / limit)) : 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const id = ensureValidObjectId(req.params.id, "transaction ID");
    const transaction = await Transaction.findOne({ _id: id, user: req.user.id });
    if (!transaction) {
      throw new AppError("Transaction not found", 404);
    }
    res.json({ success: true, transaction });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, amount, type, category, date, notes } = req.body;
    const trimmedName = String(name || "").trim();
    const trimmedCategory = String(category || "").trim();

    if (!trimmedName || amount === undefined || !type || !trimmedCategory) {
      throw new AppError("Name, amount, type, and category are required", 400);
    }
    if (!["income", "expense"].includes(type)) {
      throw new AppError("Type must be either income or expense", 400);
    }

    const parsedAmount = parsePositiveAmount(amount, "Transaction amount");
    let parsedDate = date ? new Date(date) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError("Invalid transaction date", 400);
    }

    const transaction = await Transaction.create({
      user: req.user.id,
      name: trimmedName,
      amount: parsedAmount,
      type,
      category: trimmedCategory,
      date: parsedDate,
      notes: String(notes || "").trim(),
    });

    res.status(201).json({ success: true, transaction });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = ensureValidObjectId(req.params.id, "transaction ID");
    const transaction = await Transaction.findOne({ _id: id, user: req.user.id });
    if (!transaction) {
      throw new AppError("Transaction not found", 404);
    }

    const { name, amount, type, category, date, notes } = req.body;

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) throw new AppError("Transaction name cannot be empty", 400);
      transaction.name = trimmedName;
    }
    if (amount !== undefined) {
      transaction.amount = parsePositiveAmount(amount, "Transaction amount");
    }
    if (type !== undefined) {
      if (!["income", "expense"].includes(type)) {
        throw new AppError("Type must be either income or expense", 400);
      }
      transaction.type = type;
    }
    if (category !== undefined) {
      const trimmedCategory = String(category).trim();
      if (!trimmedCategory) throw new AppError("Category cannot be empty", 400);
      transaction.category = trimmedCategory;
    }
    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        throw new AppError("Invalid transaction date", 400);
      }
      transaction.date = parsedDate;
    }
    if (notes !== undefined) {
      transaction.notes = String(notes).trim();
    }

    await transaction.save();
    res.json({ success: true, transaction });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = ensureValidObjectId(req.params.id, "transaction ID");
    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });
    if (!transaction) {
      throw new AppError("Transaction not found", 404);
    }
    res.json({ success: true, message: "Transaction deleted" });
  } catch (error) {
    next(error);
  }
};
