"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Transaction } from "@/types/types";
import { CreditCard } from "lucide-react";
import { memo, useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface TransactionChartsProps {
  transactions: Transaction[];
  currentBalance?: number;
}

// Chart colors for better readability
const CHART_COLORS = {
  income: "#34B27B",
  expense: "#ef4444",
  grid: "#374151",
  text: "#9ca3af",
};

// Utility function for consistent date formatting
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const TransactionChartsComponent = ({
  transactions,
  currentBalance = 0,
}: TransactionChartsProps) => {
  const chartData = useMemo(() => {
    if (transactions.length === 0)
      return { barData: [], pieData: [], lineData: [], areaData: [], monthlyData: [] };

    // Get current month's transactions
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const currentMonthTransactions = transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      return transactionDate.getMonth() === currentMonth &&
             transactionDate.getFullYear() === currentYear;
    });

    // Group by category for bar chart (current month)
    const categoryData = currentMonthTransactions.reduce((acc, transaction) => {
      const category = transaction.category || "other";
      if (!acc[category]) {
        acc[category] = { income: 0, expense: 0 };
      }
      if (transaction.type === "income") {
        acc[category].income += transaction.amount;
      } else {
        acc[category].expense += transaction.amount;
      }
      return acc;
    }, {} as Record<string, { income: number; expense: number }>);

    const barData = Object.entries(categoryData).map(([category, amounts]) => ({
      category: category.charAt(0).toUpperCase() + category.slice(1),
      income: amounts.income,
      expense: amounts.expense,
    }));

    // Pie chart data (current month)
    const monthlyIncome = currentMonthTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const monthlyExpense = currentMonthTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    const pieData = [
      { name: "Income", value: monthlyIncome, color: CHART_COLORS.income },
      { name: "Expense", value: monthlyExpense, color: CHART_COLORS.expense },
    ];

    // Monthly summary data for the last 6 months
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentYear, currentMonth - i, 1);
      const monthTransactions = transactions.filter(transaction => {
        const transactionDate = new Date(transaction.date);
        return transactionDate.getMonth() === date.getMonth() &&
               transactionDate.getFullYear() === date.getFullYear();
      });

      const monthIncome = monthTransactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
      const monthExpense = monthTransactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);

      monthlyData.push({
        month: date.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }),
        income: monthIncome,
        expense: monthExpense,
        net: monthIncome - monthExpense,
      });
    }

    // Line chart data (daily totals)
    const dailyData = transactions.reduce((acc, transaction) => {
      const date = new Date(transaction.date).toISOString().split("T")[0];
      if (!acc[date]) {
        acc[date] = { date, income: 0, expense: 0 };
      }
      if (transaction.type === "income") {
        acc[date].income += transaction.amount;
      } else {
        acc[date].expense += transaction.amount;
      }
      return acc;
    }, {} as Record<string, { date: string; income: number; expense: number }>);

    const lineData = Object.values(dailyData).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Area chart data (cumulative)
    let cumulativeIncome = 0;
    let cumulativeExpense = 0;
    const areaData = lineData.map((day) => {
      cumulativeIncome += day.income;
      cumulativeExpense += day.expense;
      return {
        ...day,
        cumulativeIncome,
        cumulativeExpense,
        net: cumulativeIncome - cumulativeExpense,
      };
    });

    return { barData, pieData, lineData, areaData, monthlyData };
  }, [transactions]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover p-3 border border-border rounded-lg shadow-md">
          <p className="font-semibold text-popover-foreground mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm text-muted-foreground">
              {entry.name}: ₹{entry.value.toFixed(2)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (transactions.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 text-slate-500">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <p className="text-lg font-medium">No data to display</p>
          <p className="text-sm">
            Add some transactions to see your financial patterns
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-card rounded-2xl p-6 border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
              <svg
                className="w-5 h-5 text-emerald-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            </div>
            <span className="text-xs text-emerald-400 font-medium">
              ↗ Income
            </span>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-bold text-foreground">
              ₹
              {chartData.pieData
                .find((d) => d.name === "Income")
                ?.value.toFixed(2) || "0.00"}
            </p>
            <p className="text-sm text-muted-foreground">This month's income</p>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
              <svg
                className="w-5 h-5 text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"
                />
              </svg>
            </div>
            <span className="text-xs text-red-400 font-medium">↘ Expense</span>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-bold text-foreground">
              ₹
              {chartData.pieData
                .find((d) => d.name === "Expense")
                ?.value.toFixed(2) || "0.00"}
            </p>
            <p className="text-sm text-muted-foreground">This month's expenses</p>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 supabase-gradient rounded-xl flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs text-primary font-medium">Net</span>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-bold text-foreground">
              ₹{currentBalance.toFixed(2)}
            </p>
            <p className="text-sm text-muted-foreground">Current balance</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 chart-wrapper">
        <div className="glass-card rounded-2xl p-8 border border-border/50 simple-hover">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
              <svg
                className="w-4 h-4 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">
                Monthly Overview
              </h3>
              <p className="text-muted-foreground">This month's income vs expenses</p>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData.pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={6}
                  dataKey="value"
                  stroke="hsl(var(--background))"
                  strokeWidth={4}
                  animationBegin={0}
                  animationDuration={0}
                >
                  {chartData.pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} animationDuration={0} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {chartData.pieData.map((entry, index) => (
              <div key={index} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-sm text-muted-foreground font-medium">
                  {entry.name}: ₹{entry.value.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-8 border border-border/50 simple-hover">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
              <svg
                className="w-4 h-4 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">
                Transaction Trends
              </h3>
              <p className="text-muted-foreground">Daily income and expenses</p>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={chartData.lineData}
                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              >
                <CartesianGrid
                  strokeDasharray="1 1"
                  stroke={CHART_COLORS.grid}
                  opacity={0.2}
                />
                <XAxis
                  dataKey="date"
                  stroke={CHART_COLORS.text}
                  fontSize={11}
                  tick={{ fill: CHART_COLORS.text }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return date.toLocaleDateString("en-GB", {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                />
                <YAxis
                  stroke={CHART_COLORS.text}
                  fontSize={11}
                  tick={{ fill: CHART_COLORS.text }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `₹${value}`}
                />
                <Tooltip content={<CustomTooltip />} animationDuration={0} />
                <Line
                  type="monotone"
                  dataKey="income"
                  stroke={CHART_COLORS.income}
                  strokeWidth={3}
                  name="Income"
                  dot={false}
                  activeDot={{
                    r: 6,
                    stroke: CHART_COLORS.income,
                    strokeWidth: 2,
                    fill: "hsl(var(--background))",
                  }}
                  animationDuration={0}
                />
                <Line
                  type="monotone"
                  dataKey="expense"
                  stroke={CHART_COLORS.expense}
                  strokeWidth={3}
                  name="Expense"
                  dot={false}
                  activeDot={{
                    r: 6,
                    stroke: CHART_COLORS.expense,
                    strokeWidth: 2,
                    fill: "hsl(var(--background))",
                  }}
                  animationDuration={0}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Additional Charts Section */}
      {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 chart-wrapper">
        <div className="glass-card rounded-2xl p-8 border border-border/50 simple-hover">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
              <svg
                className="w-4 h-4 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">
                Category Comparison
              </h3>
              <p className="text-muted-foreground">
                Income vs expenses by category
              </p>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={chartData.barData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="1 1"
                  stroke={CHART_COLORS.grid}
                  opacity={0.2}
                />
                <XAxis
                  dataKey="category"
                  stroke={CHART_COLORS.text}
                  fontSize={11}
                  tick={{ fill: CHART_COLORS.text }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  stroke={CHART_COLORS.text}
                  fontSize={11}
                  tick={{ fill: CHART_COLORS.text }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `₹${value}`}
                />
                <Tooltip content={<CustomTooltip />} animationDuration={0} />
                <Bar
                  dataKey="income"
                  fill={CHART_COLORS.income}
                  name="Income"
                  radius={[6, 6, 0, 0]}
                  opacity={0.8}
                  animationDuration={0}
                />
                <Bar
                  dataKey="expense"
                  fill={CHART_COLORS.expense}
                  name="Expense"
                  radius={[6, 6, 0, 0]}
                  opacity={0.8}
                  animationDuration={0}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-8 border border-border/50 simple-hover">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
              <svg
                className="w-4 h-4 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">
                Net Worth Growth
              </h3>
              <p className="text-muted-foreground">
                Cumulative balance over time
              </p>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart
                data={chartData.areaData}
                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              >
                <defs>
                  <linearGradient id="netGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="1 1"
                  stroke={CHART_COLORS.grid}
                  opacity={0.2}
                />
                <XAxis
                  dataKey="date"
                  stroke={CHART_COLORS.text}
                  fontSize={11}
                  tick={{ fill: CHART_COLORS.text }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return date.toLocaleDateString("en-GB", {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                />
                <YAxis
                  stroke={CHART_COLORS.text}
                  fontSize={11}
                  tick={{ fill: CHART_COLORS.text }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `₹${value}`}
                />
                <Tooltip content={<CustomTooltip />} animationDuration={0} />
                <Area
                  type="monotone"
                  dataKey="net"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#netGradient)"
                  name="Net Balance"
                  activeDot={{
                    r: 6,
                    stroke: "#6366f1",
                    strokeWidth: 2,
                    fill: "hsl(var(--background))",
                  }}
                  animationDuration={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div> */}

      {/* Transaction Table */}
      <div className="glass-card rounded-2xl p-8 border border-border/50">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
            <svg
              className="w-4 h-4 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-bold text-foreground">
              Recent Transactions
            </h3>
            <p className="text-muted-foreground">
              Your latest financial activity
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead className="text-muted-foreground font-semibold">
                  Date
                </TableHead>
                <TableHead className="text-muted-foreground font-semibold">
                  Description
                </TableHead>
                <TableHead className="text-muted-foreground font-semibold">
                  Category
                </TableHead>
                <TableHead className="text-muted-foreground font-semibold">
                  Type
                </TableHead>
                <TableHead className="text-right text-muted-foreground font-semibold">
                  Amount
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions
                .sort(
                  (a, b) =>
                    new Date(b.date).getTime() - new Date(a.date).getTime()
                )
                .slice(0, 10)
                .map((transaction, index) => (
                  <TableRow
                    key={transaction.id}
                    className={`border-border/30 ${
                      index % 2 === 0 ? "bg-card/30" : "bg-transparent"
                    }`}
                  >
                    <TableCell className="font-medium text-foreground">
                      {formatDate(transaction.date)}
                    </TableCell>
                    <TableCell className="text-foreground">
                      {transaction.description || "No description"}
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-muted/50 text-muted-foreground capitalize">
                        {transaction.category || "Other"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          transaction.type === "income"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-bold">
                      <span
                        className={`${
                          transaction.type === "income"
                            ? "text-emerald-400"
                            : "text-red-400"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}₹
                        {transaction.amount.toFixed(2)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
          {transactions.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <p className="text-lg font-medium">No transactions to display</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const TransactionCharts = memo(TransactionChartsComponent);
