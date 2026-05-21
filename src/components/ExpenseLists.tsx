/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  SlidersHorizontal,
  Trash2,
  Edit3,
  Download,
  Calendar,
  AlertCircle,
  TrendingDown,
  ChevronDown,
} from 'lucide-react';
import { Expense, CATEGORIES } from '../types';
import { useExpenses } from '../context/ExpenseContext';
import CategoryIcon from './CategoryIcon';

interface ExpenseListsProps {
  expenses: Expense[];
  onEditExpense: (exp: Expense) => void;
}

type SortField = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export default function ExpenseLists({ expenses, onEditExpense }: ExpenseListsProps) {
  const { deleteExpense, currency } = useExpenses();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortOption, setSortOption] = useState<SortField>('date-desc');
  const [showFilters, setShowFilters] = useState(false);

  // Filter & Search Logic
  const filteredList = useMemo(() => {
    let result = [...expenses];

    // Search query match
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (e) => e.title.toLowerCase().includes(q) || (e.notes && e.notes.toLowerCase().includes(q))
      );
    }

    // Category filter quick match
    if (categoryFilter !== 'all') {
      result = result.filter((e) => e.category === categoryFilter);
    }

    // Sort order application
    result.sort((a, b) => {
      if (sortOption === 'date-desc') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      if (sortOption === 'date-asc') {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      if (sortOption === 'amount-desc') {
        return b.amount - a.amount;
      }
      if (sortOption === 'amount-asc') {
        return a.amount - b.amount;
      }
      return 0;
    });

    return result;
  }, [expenses, searchTerm, categoryFilter, sortOption]);

  // Aggregate stats of current filtered selection
  const filteredTotal = useMemo(() => {
    return filteredList.reduce((acc, curr) => acc + curr.amount, 0);
  }, [filteredList]);

  // Download / Export actions
  const exportToCSV = () => {
    if (filteredList.length === 0) return;
    const headers = ['ID', 'Title', 'Amount', 'Currency', 'Category', 'Date', 'Notes'];
    const rows = filteredList.map((e) => [
      e.id,
      `"${e.title.replace(/"/g, '""')}"`,
      e.amount,
      currency,
      e.category,
      e.date,
      e.notes ? `"${e.notes.replace(/"/g, '""')}"` : '',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    // Custom name with datetime stamp
    const stamp = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `ExpenseReport_${stamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = () => {
    if (filteredList.length === 0) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredList, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    const stamp = new Date().toISOString().split('T')[0];
    dlAnchorElem.setAttribute('download', `ExpenseReport_${stamp}.json`);
    document.body.appendChild(dlAnchorElem);
    dlAnchorElem.click();
    document.body.removeChild(dlAnchorElem);
  };

  const currentCategoryDetail = (catId: string) => {
    return CATEGORIES.find((c) => c.id === catId);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm overflow-hidden flex flex-col">
      {/* Search and Action Filters Header */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search expenses by keyword, note details..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-sm pl-10 pr-4 py-2 bg-slate-50 border border-slate-150 dark:bg-slate-950/20 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                showFilters || categoryFilter !== 'all' || sortOption !== 'date-desc'
                  ? 'bg-blue-50/50 border-blue-200 text-blue-600 dark:bg-blue-950/20 dark:border-blue-900/50 dark:text-blue-400'
                  : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>

            {filteredList.length > 0 && (
              <div className="relative group">
                <button
                  type="button"
                  className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export</span>
                  <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-slate-600" />
                </button>
                <div className="absolute right-0 mt-1.5 w-36 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 p-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all z-40 transform origin-top-right">
                  <button
                    onClick={exportToCSV}
                    className="w-full text-left text-xs font-medium text-slate-700 dark:text-slate-200 px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center space-x-1.5 cursor-pointer"
                  >
                    <span>CSV Spreadsheet</span>
                  </button>
                  <button
                    onClick={exportToJSON}
                    className="w-full text-left text-xs font-medium text-slate-700 dark:text-slate-200 px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center space-x-1.5 cursor-pointer"
                  >
                    <span>JSON Object</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Expandable Filter Controls Panel */}
        <AnimatePresence>
          {(showFilters || categoryFilter !== 'all' || sortOption !== 'date-desc') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Category Selection Filter */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                    Filter by Categories
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      onClick={() => setCategoryFilter('all')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                        categoryFilter === 'all'
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white'
                          : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100 dark:bg-slate-800/50 dark:text-slate-300 dark:border-slate-800'
                      }`}
                    >
                      All Presets
                    </button>
                    {CATEGORIES.map((cat) => {
                      const isSelected = categoryFilter === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setCategoryFilter(cat.id)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors flex items-center space-x-1 ${
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-slate-50 text-slate-600 border-slate-105 hover:bg-slate-100 dark:bg-slate-800/50 dark:text-slate-300 dark:border-slate-800'
                          }`}
                        >
                          <CategoryIcon name={cat.iconName} className="w-3 h-3 shrink-0" />
                          <span>{cat.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sorting Select Option */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                    Sort Ledger By
                  </label>
                  <div className="relative">
                    <select
                      value={sortOption}
                      onChange={(e) => setSortOption(e.target.value as SortField)}
                      className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-150 dark:bg-slate-950/20 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-750 dark:text-slate-200"
                    >
                      <option value="date-desc">Newest Transactions First</option>
                      <option value="date-asc">Oldest Transactions First</option>
                      <option value="amount-desc">Highest Amount First</option>
                      <option value="amount-asc">Lowest Amount First</option>
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Ledger lists rendering area */}
      <div className="flex-1 overflow-y-auto max-h-[500px]">
        {filteredList.length === 0 ? (
          <div className="px-6 py-14 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-2">
              <AlertCircle className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-500">No transactions match your search filters</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Try adjusting your query labels, resetting category selections, or logging a brand-new expense.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredList.map((exp) => {
              const catDetail = currentCategoryDetail(exp.category);
              return (
                <div
                  key={exp.id}
                  className="group px-5 py-4 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all"
                >
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <div className={`p-2.0 rounded-xl shrink-0 ${catDetail?.bgColor} border`}>
                      {catDetail && <CategoryIcon name={catDetail.iconName} className="w-4.5 h-4.5" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {exp.title}
                        </span>
                        {exp.notes && (
                          <span className="hidden sm:inline-block text-[10px] bg-slate-50 border border-slate-100 text-slate-500 dark:bg-slate-800/50 dark:border-slate-850 dark:text-slate-400 px-1.5 py-0.5 rounded truncate max-w-[124px]">
                            {exp.notes}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center text-slate-400 dark:text-slate-500 text-[11px] font-medium space-x-1.5 mt-0.5">
                        <Calendar className="w-3 h-3 text-slate-400/80" />
                        <span>
                          {new Date(exp.date).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            timeZone: 'UTC',
                          })}
                        </span>
                        <span>•</span>
                        <span className="capitalize">{catDetail?.name}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 pl-3 shrink-0">
                    {/* Sum Amount */}
                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                        {currency}
                        {exp.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>

                    {/* Quick Trigger button utilities */}
                    <div className="flex items-center space-x-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEditExpense(exp)}
                        className="p-1.5 hover:bg-slate-100 hover:text-blue-500 dark:hover:bg-slate-800 text-slate-400 rounded-lg transition-colors cursor-pointer"
                        title="Edit entry"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteExpense(exp.id)}
                        className="p-1.5 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800 text-slate-400 rounded-lg transition-colors cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer aggregation strip */}
      {filteredList.length > 0 && (
        <div className="px-5 py-3.5 bg-slate-50/50 dark:bg-slate-950/20 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs font-semibold">
          <span className="text-slate-500">Showing {filteredList.length} logs matching criteria</span>
          <div className="text-right">
            <span className="text-slate-400 mr-1 font-medium">Filtered Outlay:</span>
            <span className="text-slate-900 dark:text-white font-bold font-mono">
              {currency}
              {filteredTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
