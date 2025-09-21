import { TRANSACTION_CATEGORIES } from "@/constant/constant";

export type TransactionType = "income" | "expense";

export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

export type Transaction = {
  id: string;
  amount: number;
  date: string;
  description: string | undefined;
  category: TransactionCategory | null;
  type: TransactionType;
  createdAt: string;
  updatedAt: string;
  subscriptionId?: string; // Link to subscription if this is a recurring payment
};

export type RecurrenceType = "daily" | "weekly" | "monthly" | "quarterly" | "yearly";

export type Subscription = {
  id: string;
  name: string;
  amount: number;
  category: TransactionCategory | null;
  recurrence: RecurrenceType;
  startDate: string;
  nextPaymentDate: string;
  lastPaymentDate?: string;
  isActive: boolean;
  description?: string;
  createdAt: string;
  updatedAt: string;
};

export type GoalType = "savings" | "spending_limit" | "debt_payoff";

export type Goal = {
  id: string;
  name: string;
  type: GoalType;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category?: TransactionCategory | null;
  description?: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UserBalance = {
  currentBalance: number;
  lastUpdated: string;
};
