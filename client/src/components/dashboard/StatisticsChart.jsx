import { BarChart3 } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";
import { EmptyState } from "../common/EmptyState";
import { LoadingSpinner } from "../common/LoadingSpinner";

function StatsTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="chart-tooltip-row">
          <span style={{ color: entry.color }}>
            {entry.dataKey === "income" ? "Income" : "Expenses"}
          </span>
          <strong>{formatCurrency(entry.value, currency)}</strong>
        </div>
      ))}
    </div>
  );
}

export function StatisticsChart({ trends = [], period, onPeriodChange, loading }) {
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  const hasActivity = trends.some((point) => point.income > 0 || point.expenses > 0);

  return (
    <article className="card">
      <div className="card-header" style={{ flexWrap: "wrap" }}>
        <div>
          <h2>Statistics</h2>
          <p>
            {period === "weekly" ? "Last 7 days cash activity" : "Last 6 months cash flow"}
          </p>
        </div>

        <div className="chart-controls">
          <div className="inline-legend">
            <span>
              <i style={{ backgroundColor: "#00E69A" }} /> Income
            </span>
            <span>
              <i style={{ backgroundColor: "#F5C451" }} /> Expenses
            </span>
          </div>

          <div className="segmented-control" role="group" aria-label="Statistics timeframe">
            <button
              type="button"
              className={`segmented-btn ${period === "monthly" ? "active" : ""}`}
              onClick={() => onPeriodChange("monthly")}
            >
              Monthly
            </button>
            <button
              type="button"
              className={`segmented-btn ${period === "weekly" ? "active" : ""}`}
              onClick={() => onPeriodChange("weekly")}
            >
              Weekly
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Updating statistics..." />
      ) : !hasActivity ? (
        <EmptyState
          icon={BarChart3}
          title="No trend history yet"
          description="Once you log transactions, your income and expense trends will appear here."
        />
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trends} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="fpIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00E69A" stopOpacity={0.32} />
                  <stop offset="100%" stopColor="#00E69A" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="fpExpenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F5C451" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#F5C451" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1E3A2E" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#91A69A", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#91A69A", fontSize: 11 }}
                tickFormatter={(val) =>
                  val >= 1000 ? `${Math.round(val / 1000)}k` : `${val}`
                }
              />
              <Tooltip content={<StatsTooltip currency={currency} />} />
              <Area
                type="monotone"
                dataKey="income"
                stroke="#00E69A"
                strokeWidth={2.5}
                fill="url(#fpIncomeGrad)"
                activeDot={{ r: 5, fill: "#00FFA3", stroke: "#06130F", strokeWidth: 2 }}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke="#F5C451"
                strokeWidth={2.5}
                fill="url(#fpExpenseGrad)"
                activeDot={{ r: 5, fill: "#F5C451", stroke: "#06130F", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}
