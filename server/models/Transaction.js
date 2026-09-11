const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ["income", "expense"], required: true },
  category: { type: String, required: true, trim: true },
  date: { type: Date, default: Date.now },
  notes: { type: String, trim: true, maxlength: 300 },
}, { timestamps: true });

module.exports = mongoose.model("Transaction", transactionSchema);
