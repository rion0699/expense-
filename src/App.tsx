/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  PlusCircle,
  Settings,
  RotateCcw,
  Trash2,
  Calendar,
  AlertTriangle,
  Moon,
  Sun,
  TrendingUp,
  CreditCard,
  DollarSign,
  Activity,
  ArrowUpRight,
} from 'lucide-react';

import { ExpenseProvider, useExpenses } from './context/ExpenseContext';
import { Expense, CATEGORIES, Budget } from './types';
import ExpenseCharts from './components/ExpenseCharts';
import ExpenseFormModal from './components/ExpenseFormModal';
import BudgetSettings from './components/BudgetSettings';
import ExpenseLists from './components/ExpenseLists';

function ExpenseAppDashboard() {
  const { expenses, budgets, currency, setCurrency, resetAll, clearAll } = useExpenses();

  // Selected Month (default to 2026-05 based on the user's environment date)
  const [selectedMonth, setSelectedMonth] = useState('2026-05');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isBudgetOpen, setIsBudgetOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Sync mode state with DOM
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Handle opening modal in Edit mode
  const handleEditExpense = (expense: Expense) => {
    setExpenseToEdit(expense);
    setIsFormOpen(true);
  };

  // Handle opening modal in Add mode
  const handleAddExpensesClick = () => {
    setExpenseToEdit(null);
    setIsFormOpen(true);
  };

  // 1. Filter expenses exclusively for the active month (YYYY-MM)
  const monthlyExpenses = useMemo(() => {
    return expenses.filter((e) => e.date.startsWith(selectedMonth));
  }, [expenses, selectedMonth]);

  // 2. Calculations for card statistics
  const totalSpent = useMemo(() => {
    return monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);
  }, [monthlyExpenses]);

  const totalBudget = useMemo(() => {
    return budgets.reduce((sum, b) => sum + b.amount, 0);
  }, [budgets]);

  // Highest spending category of the month
  const highestCategoryDetail = useMemo(() => {
    const categoriesSum: Record<string, number> = {};
    monthlyExpenses.forEach((e) => {
      categoriesSum[e.category] = (categoriesSum[e.category] || 0) + e.amount;
    });

    let topCatId = '';
    let topVal = 0;

    Object.entries(categoriesSum).forEach(([cat, val]) => {
      if (val > topVal) {
        topVal = val;
        topCatId = cat;
      }
    });

    const presetDet = CATEGORIES.find((c) => c.id === topCatId);
    return presetDet ? { name: presetDet.name, amount: topVal, color: presetDet.fillColor } : null;
  }, [monthlyExpenses]);

  // Compute Daily Average Outlay velocity
  const dailyAverageOutlay = useMemo(() => {
    if (monthlyExpenses.length === 0) return 0;

    const [yearStr, monthStr] = selectedMonth.split('-');
    const yearNum = parseInt(yearStr);
    const monthNum = parseInt(monthStr);

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthStr = String(now.getMonth() + 1).padStart(2, '0');
    const todayStr = `${currentYear}-${currentMonthStr}`;

    let divisorDays = 30;

    if (selectedMonth === todayStr) {
      // If it is the current system month, divide by current day of month
      divisorDays = now.getDate();
    } else {
      // Otherwise divide by complete month days count
      divisorDays = new Date(yearNum, monthNum, 0).getDate();
    }

    return totalSpent / Math.max(divisorDays, 1);
  }, [monthlyExpenses, selectedMonth, totalSpent]);

  // General monthly budget consume ratio
  const budgetRatio = useMemo(() => {
    if (totalBudget === 0) return 0;
    return (totalSpent / totalBudget) * 105; // Cap values or display direct proportions
  }, [totalSpent, totalBudget]);

  const budgetRatioActualPercent = useMemo(() => {
    if (totalBudget === 0) return 0;
    return (totalSpent / totalBudget) * 100;
  }, [totalSpent, totalBudget]);

  // Create list of months to pick from for tracking back
  const monthOptions = useMemo(() => {
    // Generate range spanning past 6 months to current
    const options: string[] = [];
    const d = new Date();
    for (let i = 0; i < 8; i++) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      options.push(`${year}-${month}`);
      d.setMonth(d.getMonth() - 1);
    }
    return options.reverse();
  }, []);

  const formatMonthLabel = (mString: string) => {
    const [y, mStr] = mString.split('-');
    const dateObj = new Date(parseInt(y), parseInt(mStr) - 1, 1);
    return dateObj.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* 1. Header Navigation Control Strip */}
      <header className="sticky top-0 z-45 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-905 p-4 transition-all h-16 flex items-center">
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/10">
              <CreditCard className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                Daily Expense Tracker
              </h1>
              <span className="text-[10px] font-medium text-slate-400 mt-0.5 block">Budget & Spend Analytics</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Currency Selector */}
            <div className="relative">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-slate-50 border border-slate-150 dark:bg-slate-800 dark:border-slate-700/80 text-xs font-semibold py-1.5 px-2.5 rounded-xl cursor-pointer text-slate-700 dark:text-slate-200 focus:outline-none"
                title="Select Currency"
              >
                <option value="$">USD ($)</option>
                <option value="€">EUR (€)</option>
                <option value="£">GBP (£)</option>
                <option value="¥">JPY (¥)</option>
                <option value="₹">INR (₹)</option>
              </select>
            </div>

            {/* Dark Mode toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 border border-slate-150 dark:border-slate-800 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-705 dark:hover:text-slate-205 bg-white dark:bg-slate-900 transition-colors cursor-pointer"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Dashboard Content Frame */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-6">
        {/* Actions Controls Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/85 p-5 rounded-2xl shadow-sm">
          {/* Active Period picker */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30 rounded-xl">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tracking Period</span>
              <div className="relative mt-0.5">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="text-sm font-bold text-slate-800 dark:text-white bg-transparent pr-6 focus:outline-none cursor-pointer"
                >
                  {monthOptions.map((opt) => (
                    <option key={opt} value={opt} className="dark:bg-slate-900">
                      {formatMonthLabel(opt)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Setup CTA buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsBudgetOpen(true)}
              className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700/85 text-slate-700 dark:text-slate-200 rounded-xl font-semibold text-xs transition-colors cursor-pointer shadow-sm"
            >
              <Settings className="w-4 h-4" />
              <span>Configure Budgets</span>
            </button>
            <button
              onClick={handleAddExpensesClick}
              className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs transition-colors cursor-pointer shadow-sm active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4 text-white" />
              <span>Record Expense</span>
            </button>
          </div>
        </div>

        {/* 3. Stats Analytics Ribbons */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Card 1: Total Spent */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Outlay</span>
              <div className="w-7 h-7 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-[22px] font-extrabold text-slate-900 dark:text-white font-mono leading-none">
                {currency}
                {totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <p className="text-[10px] text-slate-400 mt-1 font-medium">Accumulated outlay</p>
            </div>
          </div>

          {/* Card 2: Cumulative Monthly Resource limits */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Allocated Limit</span>
              <div className="w-7 h-7 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-lg flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-[22px] font-extrabold text-slate-900 dark:text-white font-mono leading-none">
                {totalBudget > 0 ? (
                  <span>
                    {currency}
                    {totalBudget.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                ) : (
                  <span className="text-slate-400 italic font-medium text-lg">Not Configured</span>
                )}
              </span>

              {totalBudget > 0 ? (
                <div className="mt-2.5 flex items-center space-x-1.5">
                  <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        budgetRatioActualPercent >= 100
                          ? 'bg-rose-500'
                          : budgetRatioActualPercent >= 80
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(budgetRatioActualPercent, 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold font-mono text-slate-400 shrink-0">
                    {budgetRatioActualPercent.toFixed(0)}%
                  </span>
                </div>
              ) : (
                <p className="text-[10px] text-slate-400 mt-1.5 font-medium">Budget progress gauges</p>
              )}
            </div>
          </div>

          {/* Card 3: Outlay Pace Velocity */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Daily Velocity</span>
              <div className="w-7 h-7 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-lg flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-[22px] font-extrabold text-slate-900 dark:text-white font-mono leading-none">
                {currency}
                {dailyAverageOutlay.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <p className="text-[10px] text-slate-400 mt-1 font-medium">Outlay speed speed average</p>
            </div>
          </div>

          {/* Card 4: Peak Expense Outlet */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm">
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide font-medium">Heaviest Category</span>
              <div className="w-7 h-7 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-lg flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              {highestCategoryDetail ? (
                <div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white truncate block">
                    {highestCategoryDetail.name}
                  </span>
                  <span className="text-base font-bold font-mono text-rose-500 block leading-tight mt-1">
                    {currency}
                    {highestCategoryDetail.amount.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                </div>
              ) : (
                <div>
                  <span className="text-slate-400 italic font-medium text-lg leading-none">No Transactions</span>
                  <p className="text-[10px] text-slate-400 mt-1 font-medium">Waiting for expense logs</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4. Active Interactive Charts (Category & Trend) */}
        <ExpenseCharts selectedMonth={selectedMonth} filteredExpenses={monthlyExpenses} />

        {/* 5. Core Ledger & Transaction Database log lists */}
        <div className="space-y-3">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Transaction Ledger</h3>
            <span className="text-xs text-slate-500 font-mono select-none">Total recorded list: {expenses.length}</span>
          </div>
          <ExpenseLists expenses={monthlyExpenses} onEditExpense={handleEditExpense} />
        </div>

        {/* 6. Admin and evaluation diagnostics helper footer */}
        <footer className="pt-8 pb-12 mt-12 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row justify-between items-center text-xs gap-4 text-slate-400">
          <p className="font-medium text-center sm:text-left">
            Daily Expense Tracker Application. Managed and saved locally in your browser storage.
          </p>
          <div className="flex items-center space-x-3">
            <button
              onClick={resetAll}
              className="px-3.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-150 dark:border-slate-800 rounded-xl flex items-center space-x-1.5 cursor-pointer text-slate-500 hover:text-slate-705 dark:hover:text-amber-400 transition-colors"
              title="Reset initial data to sample values"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Seed</span>
            </button>
            <button
              onClick={clearAll}
              className="px-3.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-150 dark:border-slate-800 rounded-xl flex items-center space-x-1.5 cursor-pointer text-slate-500 hover:text-slate-705 dark:hover:text-rose-500 transition-colors"
              title="Clear all stored items"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Stored Data</span>
            </button>
          </div>
        </footer>
      </main>

      {/* 7. Hidden Dialog overlays (Forms and sliders lists config) */}
      <ExpenseFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        expenseToEdit={expenseToEdit}
      />

      <BudgetSettings
        isOpen={isBudgetOpen}
        onClose={() => setIsBudgetOpen(false)}
        filteredExpenses={monthlyExpenses}
      />
    </div>
  );
}

export default function App() {
  return (
    <ExpenseProvider>
      <ExpenseAppDashboard />
    </ExpenseProvider>
  );
}
