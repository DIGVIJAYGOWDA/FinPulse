export const DEFAULT_EXPENSE_CATEGORIES = [
  "Housing",
  "Groceries",
  "Food & Dining",
  "Transport",
  "Utilities",
  "Entertainment",
  "Healthcare",
  "Shopping",
  "Education",
  "Savings",
  "Other",
];

export const DEFAULT_INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Investments",
  "Business",
  "Gift",
  "Refund",
  "Other",
];

export const CATEGORY_COLORS = [
  "#00E69A",
  "#19C98A",
  "#F5C451",
  "#FF765F",
  "#38BDF8",
  "#A78BFA",
  "#FB7185",
  "#34D399",
];

export const getCategoryColor = (index) => CATEGORY_COLORS[index % CATEGORY_COLORS.length];

export const getAllCategories = (customCategories = [], type = "all") => {
  const base =
    type === "income"
      ? DEFAULT_INCOME_CATEGORIES
      : type === "expense"
      ? DEFAULT_EXPENSE_CATEGORIES
      : [...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES];

  return [...new Set([...base, ...(customCategories || [])])];
};
