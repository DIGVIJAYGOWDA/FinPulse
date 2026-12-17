import {
  ArrowDownLeft,
  ArrowUpRight,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { formatCurrency } from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";

function ChangePill({ value, invertColor = false, fallbackLabel = "Live total" }) {
  if (value === null || value === undefined) {
    return <span className="trend-pill">{fallbackLabel}</span>;
  }

  const isUp = value >= 0;
  const isPositive = invertColor ? !isUp : isUp;

  return (
    <span className={`trend-pill ${isPositive ? "positive" : "negative"}`}>
      {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
      {isUp ? "+" : ""}
      {value}%
    </span>
  );
}

export function SummaryCards({ summary }) {
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  const balance = summary?.balance ?? 0;
  const income = summary?.income ?? 0;
  const expenses = summary?.expenses ?? 0;
  const savings = summary?.savings ?? 0;
  const savingsRate = summary?.savingsRate ?? 0;
  const changes = summary?.changes || {};

  const cards = [
    {
      key: "balance",
      label: "Total Balance",
      amount: balance,
      icon: Wallet,
      featured: true,
      change: changes.balance,
      subtext: changes.hasPreviousPeriod
        ? "Compared to last month"
        : `${summary?.transactionCount || 0} recorded transactions`,
      fallbackLabel: "Net balance",
    },
    {
      key: "income",
      label: "Total Income",
      amount: income,
      icon: ArrowDownLeft,
      badgeClass: "income",
      change: changes.income,
      subtext: `${summary?.incomeCount || 0} income entries`,
      fallbackLabel: "Total inflow",
    },
    {
      key: "expenses",
      label: "Total Expenses",
      amount: expenses,
      icon: ArrowUpRight,
      badgeClass: "expense",
      change: changes.expenses,
      invertColor: true,
      subtext: `${summary?.expenseCount || 0} expense entries`,
      fallbackLabel: "Total outflow",
    },
    {
      key: "savings",
      label: "Total Savings",
      amount: savings,
      icon: PiggyBank,
      badgeClass: "savings",
      change: changes.savings,
      subtext: `${savingsRate}% net savings rate`,
      fallbackLabel: `${savingsRate}% saved`,
    },
  ];

  return (
    <section className="summary-grid" aria-label="Financial summary">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article
            key={card.key}
            className={`summary-card ${card.featured ? "featured" : ""}`}
          >
            <div className="summary-card-top">
              <div className={`summary-icon-badge ${card.featured ? "balance" : card.badgeClass}`}>
                <Icon size={20} strokeWidth={2.2} />
              </div>
              <ChangePill
                value={card.change}
                invertColor={card.invertColor}
                fallbackLabel={card.fallbackLabel}
              />
            </div>

            <div>
              <p className="summary-label">{card.label}</p>
              <div className="summary-value">{formatCurrency(card.amount, currency)}</div>
              <p className="summary-subtext">{card.subtext}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}
