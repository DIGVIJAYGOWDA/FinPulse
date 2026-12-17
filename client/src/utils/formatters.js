const CURRENCY_LOCALES = {
  INR: { locale: "en-IN", symbol: "₹" },
  USD: { locale: "en-US", symbol: "$" },
  EUR: { locale: "de-DE", symbol: "€" },
  GBP: { locale: "en-GB", symbol: "£" },
};

export const getCurrencySymbol = (currency = "INR") =>
  CURRENCY_LOCALES[currency]?.symbol || "₹";

export const formatCurrency = (value, currency = "INR", compact = false) => {
  const num = Number(value) || 0;
  const cfg = CURRENCY_LOCALES[currency] || CURRENCY_LOCALES.INR;
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: "currency",
      currency,
      notation: compact && Math.abs(num) >= 100000 ? "compact" : "standard",
      minimumFractionDigits: compact ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${cfg.symbol}${num.toFixed(2)}`;
  }
};

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const toDateInputValue = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FP";
  return parts
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

export const extractErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message === "Network Error") return "Unable to reach the FinPulse server. Check your connection.";
  return error?.message || fallback;
};
