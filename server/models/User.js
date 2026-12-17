const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },
    currency: {
      type: String,
      enum: ["INR", "USD", "EUR", "GBP"],
      default: "INR",
    },
    monthlySavingsTarget: {
      type: Number,
      default: 0,
      min: [0, "Monthly savings target cannot be negative"],
    },
    customCategories: {
      type: [String],
      default: [],
    },
    notifications: {
      budgetAlerts: { type: Boolean, default: true },
      goalMilestones: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    currency: this.currency,
    monthlySavingsTarget: this.monthlySavingsTarget,
    customCategories: this.customCategories || [],
    notifications: this.notifications || {
      budgetAlerts: true,
      goalMilestones: true,
    },
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model("User", userSchema);
