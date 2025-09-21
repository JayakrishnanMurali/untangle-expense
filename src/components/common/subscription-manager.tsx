"use client";

import { Subscription, RecurrenceType, TransactionCategory } from "@/types/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Plus, Trash2, AlertCircle } from "lucide-react";
import { useState } from "react";

interface SubscriptionManagerProps {
  subscriptions: Subscription[];
  onAddSubscription: (subscription: Omit<Subscription, "id" | "createdAt" | "updatedAt">) => void;
  onDeleteSubscription: (id: string) => void;
  onToggleSubscription: (id: string) => void;
}

export const SubscriptionManager = ({
  subscriptions,
  onAddSubscription,
  onDeleteSubscription,
  onToggleSubscription
}: SubscriptionManagerProps) => {
  const [showAddForm, setShowAddForm] = useState(false);

  // Get upcoming subscriptions (next 7 days)
  const upcomingSubscriptions = subscriptions.filter(sub => {
    if (!sub.isActive) return false;
    const nextPayment = new Date(sub.nextPaymentDate);
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return nextPayment >= now && nextPayment <= sevenDaysFromNow;
  });

  const formatRecurrence = (recurrence: RecurrenceType) => {
    return recurrence.charAt(0).toUpperCase() + recurrence.slice(1);
  };

  const getNextPaymentStatus = (nextPaymentDate: string) => {
    const nextPayment = new Date(nextPaymentDate);
    const now = new Date();
    const diffTime = nextPayment.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { text: "Overdue", variant: "destructive" as const };
    if (diffDays === 0) return { text: "Today", variant: "destructive" as const };
    if (diffDays === 1) return { text: "Tomorrow", variant: "secondary" as const };
    if (diffDays <= 7) return { text: `${diffDays} days`, variant: "secondary" as const };
    return { text: `${diffDays} days`, variant: "outline" as const };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Subscriptions</h2>
          <p className="text-muted-foreground">Manage your recurring payments</p>
        </div>
        <Button onClick={() => setShowAddForm(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Subscription
        </Button>
      </div>

      {/* Upcoming Payments Alert */}
      {upcomingSubscriptions.length > 0 && (
        <Card className="p-4 border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400 mt-0.5" />
            <div>
              <h3 className="font-semibold text-orange-800 dark:text-orange-200">
                Upcoming Payments
              </h3>
              <p className="text-sm text-orange-700 dark:text-orange-300 mb-2">
                You have {upcomingSubscriptions.length} subscription(s) due in the next 7 days.
              </p>
              <div className="space-y-1">
                {upcomingSubscriptions.map(sub => (
                  <div key={sub.id} className="text-sm text-orange-700 dark:text-orange-300">
                    <span className="font-medium">{sub.name}</span> - ₹{sub.amount}
                    <span className="ml-2 text-xs">
                      ({new Date(sub.nextPaymentDate).toLocaleDateString()})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Subscriptions List */}
      <div className="grid gap-4">
        {subscriptions.map(subscription => {
          const paymentStatus = getNextPaymentStatus(subscription.nextPaymentDate);

          return (
            <Card key={subscription.id} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-foreground">
                      {subscription.name}
                    </h3>
                    <Badge variant={subscription.isActive ? "default" : "secondary"}>
                      {subscription.isActive ? "Active" : "Paused"}
                    </Badge>
                    <Badge variant={paymentStatus.variant}>
                      <Calendar className="h-3 w-3 mr-1" />
                      {paymentStatus.text}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <span className="font-medium text-lg text-foreground">
                      ₹{subscription.amount}
                    </span>
                    <span>Every {formatRecurrence(subscription.recurrence)}</span>
                    <span>Next: {new Date(subscription.nextPaymentDate).toLocaleDateString()}</span>
                    {subscription.category && (
                      <Badge variant="outline" className="capitalize">
                        {subscription.category}
                      </Badge>
                    )}
                  </div>

                  {subscription.description && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {subscription.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onToggleSubscription(subscription.id)}
                  >
                    {subscription.isActive ? "Pause" : "Resume"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDeleteSubscription(subscription.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}

        {subscriptions.length === 0 && (
          <Card className="p-12 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No subscriptions yet
            </h3>
            <p className="text-muted-foreground mb-4">
              Add your first subscription to start tracking recurring payments
            </p>
            <Button onClick={() => setShowAddForm(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Subscription
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
};