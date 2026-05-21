/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react';
import { CATEGORIES, Expense } from '../types';
import { useExpenses } from '../context/ExpenseContext';
import CategoryIcon from './CategoryIcon';

interface BudgetSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  filteredExpenses: Expense[];
}

export default function BudgetSettings({ isOpen, onClose, filteredExpenses }: BudgetSettingsProps) {
  const { budgets, updateBudget, currency } = useExpenses();
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [tempAmount, setTempAmount] = useState('');

  // Index active budgets quick-resolve helper
  const categoryBudgemap = useMemo(() => {
    const map: Record<string, number> = {};
    budgets.forEach((b) => {
      map[b.category] = b.amount;
    });
    return map;
  }, [budgets]);

  // Sum actual expenses for each category
  const categoryExpenses = useMemo(() => {
    const map: Record<string, number> = {};
    CATEGORIES.forEach((cat) => {
      map[cat.id] = 0;
    });
    filteredExpenses.forEach((exp) => {
      if (map[exp.category] !== undefined) {
        map[exp.category] += exp.amount;
      } else {
        map['others'] = (map['others'] || 0) + exp.amount;
      }
    });
    return map;
  }, [filteredExpenses]);

  // Track over-budget stats
  const budgetAlerts = useMemo(() => {
    const alerts: Array<{ category: string; name: string; spent: number; budget: number; percent: number }> = [];
    CATEGORIES.forEach((cat) => {
      const budget = categoryBudgemap[cat.id] || 0;
      const spent = categoryExpenses[cat.id] || 0;
      if (budget > 0) {
        const percent = (spent / budget) * 100;
        if (percent >= 80) {
          alerts.push({
            category: cat.id,
            name: cat.name,
            spent,
            budget,
            percent,
          });
        }
      }
    });
    return alerts;
  }, [categoryBudgemap, categoryExpenses]);

  const handleEditClick = (catId: string, currentVal: number) => {
    setEditingCategory(catId);
    setTempAmount(currentVal.toString());
  };

  const handleSaveBudget = (catId: string) => {
    const val = parseFloat(tempAmount);
    if (!isNaN(val) && val >= 0) {
      updateBudget(catId, val);
    }
    setEditingCategory(null);
  };

  const getProgressBarColor = (percent: number) => {
    if (percent >= 100) return 'bg-rose-500';
    if (percent >= 80) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop shader */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Dialog Card Body */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.35 }}
            className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 p-6 relative z-10 flex flex-col focus:outline-none max-h-[85vh]"
          >
            {/* Header section */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-105 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Active Monthly Budgets</h3>
                <p className="text-xs text-slate-500 mt-1">Configure limits for each spending group</p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto mt-4 pr-1 space-y-5">
              {/* Dynamic Alerts Banner */}
              {budgetAlerts.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Spending Warnings</h4>
                  {budgetAlerts.map((alert) => {
                    const isExceeded = alert.percent >= 100;
                    return (
                      <div
                        key={alert.category}
                        className={`flex items-start space-x-2.5 p-3 rounded-xl border text-xs leading-relaxed ${
                          isExceeded
                            ? 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/40 text-rose-800 dark:text-rose-300'
                            : 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/40 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {isExceeded ? (
                          <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4.5 h-4.5 text-amber-500 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          {isExceeded ? (
                            <p>
                              <strong>{alert.name}</strong> has expanded past its limit budget! Spent:{' '}
                              <strong>
                                {currency}
                                {alert.spent.toFixed(2)}
                              </strong>{' '}
                              out of{' '}
                              <strong>
                                {currency}
                                {alert.budget.toFixed(0)}
                              </strong>{' '}
                              ({alert.percent.toFixed(0)}%).
                            </p>
                          ) : (
                            <p>
                              <strong>{alert.name}</strong> has consumed{' '}
                              <strong>{alert.percent.toFixed(0)}%</strong> of its allocated resources (Spent:{' '}
                              <strong>
                                {currency}
                                {alert.spent.toFixed(2)}
                              </strong>
                              /<strong>{currency}</strong>
                              <strong>{alert.budget.toFixed(0)}</strong>).
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Slider / Category Budget adjustment logs */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Limits configuration</h4>
                {CATEGORIES.map((cat) => {
                  const budgetAmount = categoryBudgemap[cat.id] || 0;
                  const spentAmount = categoryExpenses[cat.id] || 0;
                  const percent = budgetAmount > 0 ? (spentAmount / budgetAmount) * 100 : 0;
                  const isEditing = editingCategory === cat.id;

                  return (
                    <div
                      key={cat.id}
                      className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/20 dark:bg-slate-900/30 group transition-colors"
                    >
                      <div className="flex justify-between items-center mb-2.5">
                        <div className="flex items-center space-x-2.5">
                          <div className={`p-1.5 rounded-lg ${cat.bgColor} border`}>
                            <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 block">
                              {cat.name}
                            </span>
                            <span className="text-[10px] font-mono font-semibold text-slate-400">
                              Spent: {currency}
                              {spentAmount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                            </span>
                          </div>
                        </div>

                        {/* Budget edit input controls */}
                        <div className="text-right flex items-center space-x-2">
                          {isEditing ? (
                            <div className="flex items-center space-x-1">
                              <div className="relative">
                                <span className="absolute left-2.5 top-1.5 font-mono text-xs text-slate-400">
                                  {currency}
                                </span>
                                <input
                                  type="number"
                                  autoFocus
                                  value={tempAmount}
                                  onChange={(e) => setTempAmount(e.target.value)}
                                  placeholder="0"
                                  className="w-20 pl-6 pr-1.5 py-1 text-xs border border-slate-300 dark:border-slate-750 bg-white dark:bg-slate-800 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-slate-900 dark:text-white"
                                />
                              </div>
                              <button
                                onClick={() => handleSaveBudget(cat.id)}
                                className="px-2 py-1 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded font-bold text-xs cursor-pointer hover:bg-slate-800"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleEditClick(cat.id, budgetAmount)}
                              className="text-xs text-blue-500 hover:text-blue-600 font-semibold py-1 px-2 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded transition-all cursor-pointer"
                            >
                              {budgetAmount > 0 ? (
                                <span>
                                  Limit: {currency}
                                  {budgetAmount.toFixed(0)}
                                </span>
                              ) : (
                                <span className="text-slate-400 font-normal italic">Set monthly limit</span>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Progress Bar Display */}
                      {budgetAmount > 0 ? (
                        <div className="space-y-1">
                          <div className="w-full bg-slate-100 dark:bg-slate-800/80 h-2 rounded-full overflow-hidden flex">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(percent, 100)}%` }}
                              className={`h-full rounded-full ${getProgressBarColor(percent)}`}
                            />
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-mono font-semibold text-slate-400">
                            <span>{percent.toFixed(0)}% Consumed</span>
                            <span>
                              {currency}
                              {Math.max(0, budgetAmount - spentAmount).toFixed(0)} Left
                            </span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-400 italic">No spending limit set for this group</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer buttons layout */}
            <div className="pt-4 mt-4 border-t border-slate-105 dark:border-slate-800 flex justify-end">
              <button
                onClick={onClose}
                className="text-sm font-semibold py-2 px-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 rounded-xl cursor-pointer transition-all"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
