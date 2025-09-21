"use client";

import { Goal, GoalType } from "@/types/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, Plus, Trash2, TrendingUp, AlertTriangle } from "lucide-react";
import { useState } from "react";

interface GoalTrackerProps {
  goals: Goal[];
  onAddGoal: (goal: Omit<Goal, "id" | "createdAt" | "updatedAt">) => void;
  onDeleteGoal: (id: string) => void;
  onUpdateGoal: (id: string, updates: Partial<Goal>) => void;
}

export const GoalTracker = ({
  goals,
  onAddGoal,
  onDeleteGoal,
  onUpdateGoal
}: GoalTrackerProps) => {
  const [showAddForm, setShowAddForm] = useState(false);

  const getGoalTypeInfo = (type: GoalType) => {
    switch (type) {
      case "savings":
        return { icon: TrendingUp, color: "text-green-600", bg: "bg-green-50 dark:bg-green-950" };
      case "spending_limit":
        return { icon: AlertTriangle, color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-950" };
      case "debt_payoff":
        return { icon: Target, color: "text-red-600", bg: "bg-red-50 dark:bg-red-950" };
    }
  };

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getTimeRemaining = (targetDate: string) => {
    const target = new Date(targetDate);
    const now = new Date();
    const diffTime = target.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { text: "Overdue", variant: "destructive" as const };
    if (diffDays === 0) return { text: "Today", variant: "destructive" as const };
    if (diffDays === 1) return { text: "1 day left", variant: "secondary" as const };
    if (diffDays <= 7) return { text: `${diffDays} days left`, variant: "secondary" as const };
    if (diffDays <= 30) return { text: `${diffDays} days left`, variant: "outline" as const };
    return { text: `${diffDays} days left`, variant: "outline" as const };
  };

  const formatGoalType = (type: GoalType) => {
    return type.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Financial Goals</h2>
          <p className="text-muted-foreground">Track your savings and spending targets</p>
        </div>
        <Button onClick={() => setShowAddForm(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Goal
        </Button>
      </div>

      {/* Goals Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {goals.map(goal => {
          const typeInfo = getGoalTypeInfo(goal.type);
          const Icon = typeInfo.icon;
          const progress = getProgressPercentage(goal.currentAmount, goal.targetAmount);
          const timeStatus = getTimeRemaining(goal.targetDate);

          return (
            <Card key={goal.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-2 rounded-lg ${typeInfo.bg}`}>
                  <Icon className={`h-5 w-5 ${typeInfo.color}`} />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDeleteGoal(goal.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{goal.name}</h3>
                  <Badge variant="outline" className="text-xs">
                    {formatGoalType(goal.type)}
                  </Badge>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{progress.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary rounded-full h-2 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      ₹{goal.currentAmount.toFixed(2)}
                    </span>
                    <span className="font-medium">
                      ₹{goal.targetAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Time Remaining */}
                <div className="flex items-center justify-between">
                  <Badge variant={timeStatus.variant} className="text-xs">
                    {timeStatus.text}
                  </Badge>
                  {goal.isCompleted && (
                    <Badge variant="default" className="text-xs">
                      Completed
                    </Badge>
                  )}
                </div>

                {goal.description && (
                  <p className="text-sm text-muted-foreground">
                    {goal.description}
                  </p>
                )}

                {/* Action needed indicator */}
                {!goal.isCompleted && progress < 50 && timeStatus.variant !== "outline" && (
                  <div className="flex items-center gap-2 p-2 bg-orange-50 dark:bg-orange-950 rounded-lg">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <span className="text-xs text-orange-700 dark:text-orange-300">
                      Needs attention
                    </span>
                  </div>
                )}
              </div>
            </Card>
          );
        })}

        {goals.length === 0 && (
          <Card className="p-12 text-center col-span-full">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No goals set yet
            </h3>
            <p className="text-muted-foreground mb-4">
              Create your first financial goal to start tracking your progress
            </p>
            <Button onClick={() => setShowAddForm(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Goal
            </Button>
          </Card>
        )}
      </div>

      {/* Summary Stats */}
      {goals.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">
                {goals.filter(g => g.isCompleted).length}
              </div>
              <div className="text-sm text-muted-foreground">Completed Goals</div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">
                {goals.filter(g => !g.isCompleted).length}
              </div>
              <div className="text-sm text-muted-foreground">Active Goals</div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">
                ₹{goals.reduce((sum, g) => sum + g.targetAmount, 0).toFixed(0)}
              </div>
              <div className="text-sm text-muted-foreground">Total Target</div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};