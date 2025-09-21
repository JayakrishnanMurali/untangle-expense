"use client";
import { AddTransaction } from "@/components/common/add-transaction";
import { TransactionCharts } from "@/components/common/transaction-charts";
import { SubscriptionManager } from "@/components/common/subscription-manager";
import { GoalTracker } from "@/components/common/goal-tracker";
import { Transaction, Subscription, Goal } from "@/types/types";
import { DUMMY_TRANSACTIONS } from "@/constant/constant";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

export default function Home() {
  const [transactions, setTransactions] =
    useState<Transaction[]>(DUMMY_TRANSACTIONS);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [currentBalance, setCurrentBalance] = useState(25000); // Starting balance

  const handleAddTransaction = (
    transaction: Omit<Transaction, "id" | "createdAt" | "updatedAt">
  ) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTransactions((prev) => [...prev, newTransaction]);

    // Update balance
    if (transaction.type === "income") {
      setCurrentBalance(prev => prev + transaction.amount);
    } else {
      setCurrentBalance(prev => prev - transaction.amount);
    }
  };

  const handleAddSubscription = (subscription: Omit<Subscription, "id" | "createdAt" | "updatedAt">) => {
    const newSubscription: Subscription = {
      ...subscription,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setSubscriptions(prev => [...prev, newSubscription]);
  };

  const handleDeleteSubscription = (id: string) => {
    setSubscriptions(prev => prev.filter(sub => sub.id !== id));
  };

  const handleToggleSubscription = (id: string) => {
    setSubscriptions(prev => prev.map(sub =>
      sub.id === id ? { ...sub, isActive: !sub.isActive } : sub
    ));
  };

  const handleAddGoal = (goal: Omit<Goal, "id" | "createdAt" | "updatedAt">) => {
    const newGoal: Goal = {
      ...goal,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setGoals(prev => [...prev, newGoal]);
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(prev => prev.filter(goal => goal.id !== id));
  };

  const handleUpdateGoal = (id: string, updates: Partial<Goal>) => {
    setGoals(prev => prev.map(goal =>
      goal.id === id ? { ...goal, ...updates } : goal
    ));
  };

  const IS_EMPTY = transactions.length === 0;

  return (
    <main className="min-h-screen bg-background relative overflow-hidden">
      {/* Background gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-background/80 pointer-events-none" />
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-1/4 h-1/4 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="container mx-auto px-6 py-12 max-w-7xl">
          <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-16 gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4">
                <div className="w-2 h-2 bg-primary rounded-full mr-2 animate-pulse" />
                <span className="text-primary text-sm font-medium">Financial Dashboard</span>
              </div>
              <h1 className="font-bold text-5xl lg:text-6xl text-foreground mb-4 tracking-tight">
                <span className="text-gradient">Untangle</span> my expenses
              </h1>
              <p className="text-muted-foreground text-xl leading-relaxed max-w-2xl">
                Transform your financial chaos into crystal-clear insights with elegant analytics and intuitive tracking
              </p>
            </div>
            <div className="lg:flex-shrink-0">
              <AddTransaction onSave={handleAddTransaction} />
            </div>
          </header>

          <section className="space-y-8">
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
                <TabsTrigger value="goals">Goals</TabsTrigger>
                <TabsTrigger value="insights">Insights</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="glass-card rounded-2xl p-8 backdrop-blur-xl border border-border/50">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="font-bold text-2xl text-foreground mb-2 flex items-center gap-3">
                        <div className="w-8 h-8 supabase-gradient rounded-lg flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                        </div>
                        Financial Overview
                      </h2>
                      <p className="text-muted-foreground text-lg">
                        Monitor your transactions and spending patterns with precision
                      </p>
                    </div>
                    <div className="hidden lg:flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      Real-time insights
                    </div>
                  </div>

                  {IS_EMPTY ? (
                    <div className="py-16">
                      <div className="text-center max-w-lg mx-auto">
                        <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-8 relative">
                          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-emerald-500/10 rounded-2xl blur-xl" />
                          <svg
                            className="w-10 h-10 text-primary relative z-10"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                            />
                          </svg>
                        </div>
                        <h3 className="text-2xl font-bold text-foreground mb-4">
                          Ready to start your financial journey?
                        </h3>
                        <p className="text-muted-foreground mb-8 text-lg leading-relaxed">
                          Add your first transaction to unlock powerful insights and visualization tools that will transform how you understand your money
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                          <AddTransaction onSave={handleAddTransaction} />
                          <span className="text-sm text-muted-foreground">or start with sample data</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <TransactionCharts transactions={transactions} currentBalance={currentBalance} />
                  )}
                </div>
              </TabsContent>

              <TabsContent value="subscriptions">
                <SubscriptionManager
                  subscriptions={subscriptions}
                  onAddSubscription={handleAddSubscription}
                  onDeleteSubscription={handleDeleteSubscription}
                  onToggleSubscription={handleToggleSubscription}
                />
              </TabsContent>

              <TabsContent value="goals">
                <GoalTracker
                  goals={goals}
                  onAddGoal={handleAddGoal}
                  onDeleteGoal={handleDeleteGoal}
                  onUpdateGoal={handleUpdateGoal}
                />
              </TabsContent>

              <TabsContent value="insights">
                <div className="text-center py-16">
                  <h3 className="text-2xl font-bold text-foreground mb-4">
                    Advanced Insights Coming Soon
                  </h3>
                  <p className="text-muted-foreground">
                    We're working on advanced analytics and insights to help you make better financial decisions.
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </section>
        </div>
      </div>
    </main>
  );
}
