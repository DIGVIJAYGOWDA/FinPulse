import { PieChart as PieIcon } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrency } from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";
import { EmptyState } from "../common/EmptyState";

const CASHFLOW_COLORS = {
  savings: "#00FFA3",
  income: "#19C98A",
  expenses: "#F5C451",
};

function CashFlowTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{item.name}</div>
      <div className="chart-tooltip-row">
        <span>Total</span>
        <strong>{formatCurrency(item.value, currency)}</strong>
      </div>
    </div>
  );
}

export function CashFlowChart({ summary }) {
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  const savings = summary?.savings ?? 0;
  const income = summary?.income ?? 0;
  const expenses = summary?.expenses ?? 0;
  const balance = summary?.balance ?? 0;

  const data = [
    { name: "Savings", value: savings, key: "savings", color: CASHFLOW_COLORS.savings },
    { name: "Income", value: income, key: "income", color: CASHFLOW_COLORS.income },
    { name: "Expenses", value: expenses, key: "expenses", color: CASHFLOW_COLORS.expenses },
  ];

  const hasData = income > 0 || expenses > 0 || savings > 0;
  const chartData = data.filter((d) => d.value > 0);

  return (
    <article className="card">
      <div className="card-header">
        <div>
          <h2>Cash Flow</h2>
          <p>Income, expenses, and net savings breakdown</p>
        </div>
      </div>

      {!hasData ? (
        <EmptyState
          icon={PieIcon}
          title="No cash flow data yet"
          description="Record your first income or expense transaction to visualize your cash flow."
        />
      ) : (
        <div className="cashflow-body">
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={4}
                  cornerRadius={7}
                  stroke="none"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CashFlowTooltip currency={currency} />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center-label">
              <strong>{formatCurrency(balance, currency, true)}</strong>
              <span>Total Balance</span>
            </div>
          </div>

          <div className="cashflow-legend">
            {data.map((item) => (
              <div key={item.key} className="cashflow-legend-item">
                <div className="cashflow-legend-top">
                  <span className="legend-dot-label">
                    <span className="legend-swatch" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                </div>
                <strong>{formatCurrency(item.value, currency)}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
