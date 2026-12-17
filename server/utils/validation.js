const mongoose = require("mongoose");
const { AppError } = require("../middleware/errorHandler");

const ensureValidObjectId = (id, label = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return new mongoose.Types.ObjectId(id);
};

const parsePositiveAmount = (value, fieldName = "Amount") => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    throw new AppError(`${fieldName} must be a valid positive number`, 400);
  }
  return Math.round(num * 100) / 100;
};

const parseNonNegativeAmount = (value, fieldName = "Amount") => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new AppError(`${fieldName} must be a valid non-negative number`, 400);
  }
  return Math.round(num * 100) / 100;
};

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());

module.exports = {
  ensureValidObjectId,
  parsePositiveAmount,
  parseNonNegativeAmount,
  escapeRegex,
  isValidEmail,
};
