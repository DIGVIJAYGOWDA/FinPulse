const Transaction = require("../models/Transaction");

exports.summary = async (req, res, next) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id });
    const income = transactions.filter((item) => item.type === "income").reduce((total, item) => total + item.amount, 0);
    const expenses = transactions.filter((item) => item.type === "expense").reduce((total, item) => total + item.amount, 0);
    const byCategory = transactions.filter((item) => item.type === "expense").reduce((result, item) => { result[item.category] = (result[item.category] || 0) + item.amount; return result; }, {});
    res.json({ success: true, summary: { balance: income - expenses, income, expenses, byCategory, transactionCount: transactions.length } });
  } catch (error) { next(error); }
};
