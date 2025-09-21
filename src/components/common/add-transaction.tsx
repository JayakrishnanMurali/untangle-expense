"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TRANSACTION_CATEGORIES } from "@/constant/constant";
import { CalendarIcon, PlusIcon } from "lucide-react";
import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Transaction } from "@/types/types";
import { useState } from "react";

interface AddTransactionProps {
  onSave: (
    transaction: Omit<Transaction, "id" | "createdAt" | "updatedAt">
  ) => void;
}

export const AddTransaction = ({ onSave }: AddTransactionProps) => {
  const [open, setOpen] = useState(false);
  const formSchema = z.object({
    amount: z
      .number({ message: "Amount is required" })
      .min(0.01, "Amount must be greater than 0"),
    date: z.date({
      message: "Date is required",
    }),
    description: z.string().optional(),
    category: z.enum(TRANSACTION_CATEGORIES, {
      message: "Please select a category",
    }),
    type: z.enum(["income", "expense"], {
      message: "Please select a transaction type",
    }),
    createdAt: z.date(),
    updatedAt: z.date(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      amount: undefined,
      date: undefined,
      description: "",
      category: undefined,
      type: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Convert the form values to the transaction format
    const transaction: Omit<Transaction, "id" | "createdAt" | "updatedAt"> = {
      amount: values.amount,
      date: values.date.toISOString(),
      description: values.description || undefined,
      category: values.category || null,
      type: values.type,
    };

    onSave(transaction);
    form.reset();
    setOpen(false); // Close the dialog after successful submission
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="supabase-gradient hover:opacity-90 text-white shadow-lg simple-hover border-0 px-6 py-3 text-base font-semibold">
          <PlusIcon className="size-4 mr-2" />
          Add Transaction
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] glass-card border-border/50 backdrop-blur-xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <DialogHeader className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 supabase-gradient rounded-lg flex items-center justify-center">
                  <PlusIcon className="w-4 h-4 text-white" />
                </div>
                <DialogTitle className="text-2xl font-bold text-foreground">
                  Add New Transaction
                </DialogTitle>
              </div>
              <DialogDescription className="text-muted-foreground text-base leading-relaxed">
                Track your income and expenses to unlock powerful insights and
                visualize your financial patterns with precision.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 my-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Enter amount"
                        autoCorrect="off"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) =>
                          field.onChange(parseFloat(e.target.value) || 0)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select transaction type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="income">Income</SelectItem>
                        <SelectItem value="expense">Expense</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || ""}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TRANSACTION_CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category.charAt(0).toUpperCase() +
                              category.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter description"
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date() || date < new Date("1900-01-01")
                          }
                          captionLayout="dropdown"
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter className="gap-3 pt-6 border-t border-border/50 mt-6">
              <DialogClose asChild>
                <Button variant="outline" className="simple-hover px-6 py-2.5">
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="submit"
                className="supabase-gradient hover:opacity-90 text-white simple-hover px-6 py-2.5 font-semibold"
              >
                Add Transaction
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
