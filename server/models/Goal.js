const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Goal name is required"],
      trim: true,
      minlength: [2, "Goal name must be at least 2 characters"],
      maxlength: [80, "Goal name cannot exceed 80 characters"],
    },
    targetAmount: {
      type: Number,
      required: [true, "Target amount is required"],
      min: [1, "Target amount must be greater than zero"],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: [0, "Current saved amount cannot be negative"],
    },
    category: {
      type: String,
      trim: true,
      default: "Savings",
      maxlength: [50, "Category cannot exceed 50 characters"],
    },
    deadline: {
      type: Date,
      default: null,
    },
    color: {
      type: String,
      default: "emerald",
      trim: true,
    },
  },
  { timestamps: true }
);

goalSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Goal", goalSchema);
