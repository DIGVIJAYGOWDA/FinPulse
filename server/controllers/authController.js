const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { AppError } = require("../middleware/errorHandler");
const { isValidEmail, parseNonNegativeAmount } = require("../utils/validation");

const createToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new AppError("Server authentication is not configured", 500);
  }
  return jwt.sign(
    { id: user._id.toString(), email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const trimmedName = String(name || "").trim();
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!trimmedName || !normalizedEmail || !password) {
      throw new AppError("Name, email, and password are required", 400);
    }
    if (trimmedName.length < 2) {
      throw new AppError("Name must be at least 2 characters", 400);
    }
    if (!isValidEmail(normalizedEmail)) {
      throw new AppError("Please enter a valid email address", 400);
    }
    if (String(password).length < 6) {
      throw new AppError("Password must be at least 6 characters", 400);
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw new AppError("An account with this email already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      token: createToken(user),
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !password) {
      throw new AppError("Email and password are required", 400);
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user || !(await bcrypt.compare(String(password), user.password))) {
      throw new AppError("Invalid email or password", 401);
    }

    return res.json({
      success: true,
      token: createToken(user),
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return res.json({
      success: true,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    const { name, currency, monthlySavingsTarget, customCategories, notifications } = req.body;

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (trimmedName.length < 2) {
        throw new AppError("Name must be at least 2 characters", 400);
      }
      user.name = trimmedName;
    }

    if (currency !== undefined) {
      if (!["INR", "USD", "EUR", "GBP"].includes(currency)) {
        throw new AppError("Unsupported currency code", 400);
      }
      user.currency = currency;
    }

    if (monthlySavingsTarget !== undefined) {
      user.monthlySavingsTarget = parseNonNegativeAmount(
        monthlySavingsTarget,
        "Monthly savings target"
      );
    }

    if (customCategories !== undefined) {
      if (!Array.isArray(customCategories)) {
        throw new AppError("customCategories must be an array", 400);
      }
      const cleaned = [
        ...new Set(
          customCategories
            .map((c) => String(c || "").trim())
            .filter((c) => c.length > 0 && c.length <= 50)
        ),
      ];
      user.customCategories = cleaned;
    }

    if (notifications !== undefined && typeof notifications === "object") {
      user.notifications = {
        budgetAlerts:
          notifications.budgetAlerts !== undefined
            ? Boolean(notifications.budgetAlerts)
            : user.notifications?.budgetAlerts ?? true,
        goalMilestones:
          notifications.goalMilestones !== undefined
            ? Boolean(notifications.goalMilestones)
            : user.notifications?.goalMilestones ?? true,
      };
    }

    await user.save();

    return res.json({
      success: true,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      throw new AppError("Current password and new password are required", 400);
    }
    if (String(newPassword).length < 6) {
      throw new AppError("New password must be at least 6 characters", 400);
    }

    const user = await User.findById(req.user.id).select("+password");
    if (!user) {
      throw new AppError("User not found", 404);
    }

    const isMatch = await bcrypt.compare(String(currentPassword), user.password);
    if (!isMatch) {
      throw new AppError("Current password is incorrect", 401);
    }

    user.password = await bcrypt.hash(String(newPassword), 10);
    await user.save();

    return res.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res) => {
  return res.json({
    success: true,
    message: "Signed out successfully",
  });
};
