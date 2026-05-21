/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Expense, Budget } from '../types';
import { getSampleExpenses, getSampleBudgets } from '../utils/sampleData';

interface ExpenseContextType {
  expenses: Expense[];
  budgets: Budget[];
  currency: string;
  setCurrency: (c: string) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  updateExpense: (expense: Expense) => void;
  updateBudget: (category: string, amount: number) => void;
  resetAll: () => void;
  clearAll: () => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
}

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [currency, setCurrencyState] = useState<string>('$');

  // Initial load
  useEffect(() => {
    const storedExpenses = localStorage.getItem('expenses_tracker_list');
    const storedBudgets = localStorage.getItem('expenses_tracker_budgets');
    const storedCurrency = localStorage.getItem('expenses_tracker_currency');

    if (storedExpenses) {
      setExpenses(JSON.parse(storedExpenses));
    } else {
      // Seed initial sample data on first launch
      const sample = getSampleExpenses();
      setExpenses(sample);
      localStorage.setItem('expenses_tracker_list', JSON.stringify(sample));
    }

    if (storedBudgets) {
      setBudgets(JSON.parse(storedBudgets));
    } else {
      const sample = getSampleBudgets();
      setBudgets(sample);
      localStorage.setItem('expenses_tracker_budgets', JSON.stringify(sample));
    }

    if (storedCurrency) {
      setCurrencyState(storedCurrency);
    }
  }, []);

  // Save changes helper
  const saveExpenses = (newExpenses: Expense[]) => {
    setExpenses(newExpenses);
    localStorage.setItem('expenses_tracker_list', JSON.stringify(newExpenses));
  };

  const saveBudgets = (newBudgets: Budget[]) => {
    setBudgets(newBudgets);
    localStorage.setItem('expenses_tracker_budgets', JSON.stringify(newBudgets));
  };

  const setCurrency = (c: string) => {
    setCurrencyState(c);
    localStorage.setItem('expenses_tracker_currency', c);
  };

  // Add Expense
  const addExpense = (newExp: Omit<Expense, 'id'>) => {
    const expenseWithId: Expense = {
      ...newExp,
      id: Math.random().toString(36).substring(2, 11),
    };
    saveExpenses([expenseWithId, ...expenses]);
  };

  // Delete Expense
  const deleteExpense = (id: string) => {
    saveExpenses(expenses.filter((e) => e.id !== id));
  };

  // Update Expense
  const updateExpense = (updated: Expense) => {
    saveExpenses(expenses.map((e) => (e.id === updated.id ? updated : e)));
  };

  // Update individual category budget
  const updateBudget = (category: string, amount: number) => {
    let budgetExists = false;
    const nextBudgets = budgets.map((b) => {
      if (b.category === category) {
        budgetExists = true;
        return { ...b, amount: Math.max(0, amount) };
      }
      return b;
    });

    if (!budgetExists) {
      nextBudgets.push({ category, amount: Math.max(0, amount) });
    }

    saveBudgets(nextBudgets);
  };

  // Reset to original demo seed
  const resetAll = () => {
    const sampleExps = getSampleExpenses();
    const sampleBuds = getSampleBudgets();
    saveExpenses(sampleExps);
    saveBudgets(sampleBuds);
  };

  // Clear everything to starts completely empty
  const clearAll = () => {
    saveExpenses([]);
    saveBudgets([]);
  };

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        budgets,
        currency,
        setCurrency,
        addExpense,
        deleteExpense,
        updateExpense,
        updateBudget,
        resetAll,
        clearAll,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}
