/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check } from 'lucide-react';
import { Expense, CATEGORIES } from '../types';
import { useExpenses } from '../context/ExpenseContext';
import CategoryIcon from './CategoryIcon';

interface ExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenseToEdit: Expense | null;
}

export default function ExpenseFormModal({ isOpen, onClose, expenseToEdit }: ExpenseFormModalProps) {
  const { addExpense, updateExpense, currency } = useExpenses();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  // Auto-populate when edit changes
  useEffect(() => {
    if (expenseToEdit) {
      setTitle(expenseToEdit.title);
      setAmount(expenseToEdit.amount.toString());
      setCategory(expenseToEdit.category);
      setDate(expenseToEdit.date);
      setNotes(expenseToEdit.notes || '');
    } else {
      setTitle('');
      setAmount('');
      setCategory('food');
      // Set to local YYYY-MM-DD today's date
      const today = new Date();
      const val = today.toISOString().split('T')[0];
      setDate(val);
      setNotes('');
    }
    setError('');
  }, [expenseToEdit, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please provide an expense title or description.');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Amount must be a positive number greater than zero.');
      return;
    }

    if (!date) {
      setError('Please select a valid date for this transaction.');
      return;
    }

    const expenseData = {
      title: title.trim(),
      amount: parsedAmount,
      category,
      date,
      notes: notes.trim() || undefined,
    };

    if (expenseToEdit) {
      updateExpense({
        ...expenseData,
        id: expenseToEdit.id,
      });
    } else {
      addExpense(expenseData);
    }

    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop blur shader */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Dialog Body Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.35 }}
            className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 p-6 relative z-10 flex flex-col focus:outline-none"
          >
            {/* Header close layout */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {expenseToEdit ? 'Edit Transaction Details' : 'Add New Expense Log'}
              </h3>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {error && (
                <div className="text-xs font-semibold px-3 py-2.5 bg-rose-50 border border-rose-100 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/40 rounded-lg">
                  {error}
                </div>
              )}

              {/* Title Input */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Description / Merchant Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sainsbury Groceries, Gas station, Dinner"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 border border-slate-250 dark:border-slate-800 bg-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white"
                />
              </div>

              {/* Amount and Date row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Amount ({currency})
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 font-mono text-xs font-semibold text-slate-400">
                      {currency}
                    </span>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full text-sm pl-8 pr-3.5 py-2 border border-slate-250 dark:border-slate-800 bg-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Transaction Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full text-sm px-3.5 py-2 border border-slate-2 front-slate-250 dark:border-slate-800 bg-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Gorgeous Grid Category Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Expenses Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CATEGORIES.map((cat) => {
                    const isSelected = category === cat.id;
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => setCategory(cat.id)}
                        className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all cursor-pointer relative ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/10'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-750 bg-slate-50/20 dark:bg-slate-950/5'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 ${cat.bgColor} border`}
                        >
                          <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 truncate w-full">
                          {cat.name}
                        </span>

                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-blue-500 text-white rounded-full flex items-center justify-center shadow-sm">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Notes Input */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Audit Notes / Remarks (Optional)
                </label>
                <textarea
                  placeholder="e.g. Itemized gift item, extra charges, tags, etc"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full text-sm px-3.5 py-2 border border-slate-250 dark:border-slate-800 bg-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white resize-none"
                />
              </div>

              {/* Actions Footer */}
              <div className="flex space-x-3 items-center pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 text-sm py-2 px-4 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 text-sm py-2 px-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-850 dark:hover:bg-slate-100 rounded-lg transition-all font-semibold cursor-pointer shadow-sm active:scale-[0.98]"
                >
                  {expenseToEdit ? 'Save Changes' : 'Record Expense'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
