/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string; // ISO date string YYYY-MM-DD
  notes?: string;
}

export interface Budget {
  category: string;
  amount: number;
}

export interface CategoryDef {
  id: string;
  name: string;
  color: string; // Tailwind color class prefix (e.g., "emerald", "amber")
  bgColor: string; // (e.g., "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400")
  fillColor: string; // Raw hex or Tailwind CSS variable
  iconName: string;
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'food',
    name: 'Food & Dining',
    color: 'emerald',
    bgColor: 'bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-900/30 dark:text-emerald-400',
    fillColor: '#10b981',
    iconName: 'Utensils',
  },
  {
    id: 'shopping',
    name: 'Shopping',
    color: 'blue',
    bgColor: 'bg-blue-50 border-blue-100 text-blue-700 dark:bg-blue-950/30 dark:border-blue-900/30 dark:text-blue-400',
    fillColor: '#3b82f6',
    iconName: 'ShoppingBag',
  },
  {
    id: 'transport',
    name: 'Transport',
    color: 'amber',
    bgColor: 'bg-amber-50 border-amber-100 text-amber-700 dark:bg-amber-950/30 dark:border-amber-900/30 dark:text-amber-400',
    fillColor: '#f59e0b',
    iconName: 'Car',
  },
  {
    id: 'entertainment',
    name: 'Entertainment',
    color: 'purple',
    bgColor: 'bg-purple-50 border-purple-100 text-purple-700 dark:bg-purple-950/30 dark:border-purple-900/30 dark:text-purple-400',
    fillColor: '#8b5cf6',
    iconName: 'Clapperboard',
  },
  {
    id: 'housing',
    name: 'Housing & Rent',
    color: 'rose',
    bgColor: 'bg-rose-50 border-rose-100 text-rose-700 dark:bg-rose-950/30 dark:border-rose-900/30 dark:text-rose-400',
    fillColor: '#f43f5e',
    iconName: 'Home',
  },
  {
    id: 'utilities',
    name: 'Bills & Utilities',
    color: 'indigo',
    bgColor: 'bg-indigo-50 border-indigo-100 text-indigo-700 dark:bg-indigo-950/30 dark:border-indigo-900/30 dark:text-indigo-400',
    fillColor: '#6366f1',
    iconName: 'Zap',
  },
  {
    id: 'health',
    name: 'Health & Wellness',
    color: 'rose',
    bgColor: 'bg-rose-50 border-rose-100 text-rose-700 dark:bg-rose-950/30 dark:border-rose-900/30 dark:text-rose-400',
    fillColor: '#f43f5e',
    iconName: 'Activity',
  },
  {
    id: 'others',
    name: 'Others',
    color: 'slate',
    bgColor: 'bg-slate-50 border-slate-100 text-slate-700 dark:bg-slate-950/30 dark:border-slate-900/30 dark:text-slate-400',
    fillColor: '#64748b',
    iconName: 'Coins',
  },
];

export interface DashboardStats {
  totalSpent: number;
  totalBudget: number;
  activeBudgetCount: number;
  highestCategory: string;
  dailyAverage: number;
}
