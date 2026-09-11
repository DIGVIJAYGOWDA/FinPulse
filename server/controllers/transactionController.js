const Transaction = require("../models/Transaction");

exports.list = async (req, res, next) => {
  try {
    const filter = { user: req.user.id };
    if (req.query.type) filter.type = req.query.type;
    if (req.query.category) filter.category = req.query.category;
    const transactions = await Transaction.find(filter).sort({ date: -1 });
    res.json({ success: true, transactions });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, amount, type, category, date, notes } = req.body;
    if (!name || amount === undefined || !type || !category) return res.status(400).json({ success: false, message: "Name, amount, type, and category are required" });
    const transaction = await Transaction.create({ user: req.user.id, name, amount: Number(amount), type, category, date, notes });
    res.status(201).json({ success: true, transaction });
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!transaction) return res.status(404).json({ success: false, message: "Transaction not found" });
    res.json({ success: true, message: "Transaction deleted" });
  } catch (error) { next(error); }
};
