/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Expense, CATEGORIES } from '../types';
import { useExpenses } from '../context/ExpenseContext';
import CategoryIcon from './CategoryIcon';

interface ChartsProps {
  selectedMonth: string; // YYYY-MM
  filteredExpenses: Expense[];
}

export default function ExpenseCharts({ selectedMonth, filteredExpenses }: ChartsProps) {
  const { currency } = useExpenses();
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [hoveredTrendDay, setHoveredTrendDay] = useState<{ day: number; amount: number; x: number; y: number } | null>(null);

  // 1. Process data for Donut Chart (Category Breakdown)
  const categorySummary = useMemo(() => {
    const summary: Record<string, number> = {};
    let total = 0;

    // Initialize all existing categories to $0 so they show up in statistics or filter lists
    CATEGORIES.forEach((cat) => {
      summary[cat.id] = 0;
    });

    filteredExpenses.forEach((exp) => {
      if (summary[exp.category] !== undefined) {
        summary[exp.category] += exp.amount;
      } else {
        summary['others'] = (summary['others'] || 0) + exp.amount;
      }
      total += exp.amount;
    });

    // Generate output with percentages
    const list = CATEGORIES.map((cat) => {
      const amount = summary[cat.id] || 0;
      const percentage = total > 0 ? (amount / total) * 100 : 0;
      return {
        ...cat,
        amount,
        percentage,
      };
    })
      .filter((item) => item.amount > 0) // Only show active categories in the graph itself
      .sort((a, b) => b.amount - a.amount);

    return { list, total };
  }, [filteredExpenses]);

  // 2. Process data for Trend Chart (Daily aggregated spending for the selected month)
  const trendData = useMemo(() => {
    const daysInMonth = () => {
      if (!selectedMonth) return 30;
      const [yearStr, monthStr] = selectedMonth.split('-');
      const y = parseInt(yearStr);
      const m = parseInt(monthStr);
      return new Date(y, m, 0).getDate();
    };

    const numDays = daysInMonth();
    const dailySpending = Array.from({ length: numDays }, (_, i) => ({
      day: i + 1,
      amount: 0,
    }));

    filteredExpenses.forEach((exp) => {
      const expDate = new Date(exp.date);
      // Ensure it is on the same month
      const day = expDate.getDate();
      if (day >= 1 && day <= numDays) {
        dailySpending[day - 1].amount += exp.amount;
      }
    });

    const maxSpent = Math.max(...dailySpending.map((d) => d.amount), 50); // Fallback to 50 minimum scale

    return { dailySpending, maxSpent, numDays };
  }, [selectedMonth, filteredExpenses]);

  // Calculating segments for Donut Chart
  // Using custom stroke dash offset computation for circles of radius 60
  // Perimeter of radius 60 circle = 2 * PI * 60 = 376.99
  const radius = 60;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercentage = 0;
  const donutSegments = useMemo(() => {
    return categorySummary.list.map((item) => {
      const percent = item.percentage;
      const strokeDashoffset = circumference - (percent / 100) * circumference;
      const strokeDasharray = `${(percent / 100) * circumference} ${circumference}`;
      const rotation = (accumulatedPercentage / 100) * 360;
      accumulatedPercentage += percent;

      return {
        ...item,
        strokeDasharray,
        strokeDashoffset,
        rotation,
      };
    });
  }, [categorySummary, circumference]);

  // Handle setting category focus on interactions
  const activeCategoryDetail = useMemo(() => {
    if (hoveredCategory) {
      return categorySummary.list.find((c) => c.id === hoveredCategory) || null;
    }
    return null;
  }, [hoveredCategory, categorySummary]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* 1. Category Distribution Donut Chart Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm transition-all duration-300">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Category Breakdown</h3>
            <p className="text-xs text-slate-500">Distribution of monthly expenses</p>
          </div>
          {filteredExpenses.length > 0 && (
            <span className="text-xs font-mono font-medium px-2.5 py-1 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full border border-slate-100 dark:border-slate-700/50">
              {categorySummary.list.length} active categories
            </span>
          )}
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-2">
              <CategoryIcon name="Coins" className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-500">No data available in this month</p>
            <p className="text-xs text-slate-400 max-w-[240px] mt-1">Add transactions to generate interactive charts</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            {/* SVG Ring Container */}
            <div className="relative flex justify-center items-center h-48 sm:h-56">
              <svg width="180" height="180" className="transform -rotate-90">
                {/* Background Track Ring */}
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  className="stroke-slate-100 dark:stroke-slate-800"
                  strokeWidth="16"
                  fill="transparent"
                />

                {/* Slices of Categories */}
                {donutSegments.map((segment) => {
                  const isHovered = hoveredCategory === segment.id;
                  return (
                    <motion.circle
                      key={segment.id}
                      cx="90"
                      cy="90"
                      r={radius}
                      stroke={segment.fillColor}
                      strokeWidth={isHovered ? 21 : 16}
                      fill="transparent"
                      strokeDasharray={segment.strokeDasharray}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{
                        strokeDashoffset: segment.strokeDashoffset,
                        transition: { duration: 0.8, ease: 'easeOut' },
                      }}
                      style={{
                        transformOrigin: '90px 90px',
                        transform: `rotate(${segment.rotation}deg)`,
                        cursor: 'pointer',
                      }}
                      onMouseEnter={() => setHoveredCategory(segment.id)}
                      onMouseLeave={() => setHoveredCategory(null)}
                    />
                  );
                })}
              </svg>

              {/* Center Informational Content */}
              <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none px-4">
                <AnimatePresence mode="wait">
                  {activeCategoryDetail ? (
                    <motion.div
                      key={activeCategoryDetail.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="flex flex-col items-center"
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        {activeCategoryDetail.name}
                      </span>
                      <span className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                        {currency}
                        {activeCategoryDetail.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span className="text-xs font-mono font-semibold text-slate-500">
                        {activeCategoryDetail.percentage.toFixed(1)}%
                      </span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="total"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center"
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Total Spent
                      </span>
                      <span className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                        {currency}
                        {categorySummary.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span className="text-xs text-slate-400">This Month</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* List Legend */}
            <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
              {categorySummary.list.map((item) => {
                const isHovered = hoveredCategory === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isHovered ? 'bg-slate-50 dark:bg-slate-800/60' : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
                    }`}
                    onMouseEnter={() => setHoveredCategory(item.id)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: item.fillColor }}
                      />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                        {item.name}
                      </span>
                    </div>
                    <div className="text-right flex-shrink-0 font-mono text-xs pl-2">
                      <span className="font-semibold text-slate-955 dark:text-slate-200">
                        {currency}
                        {item.amount.toFixed(0)}
                      </span>
                      <span className="text-slate-400 text-[10px] ml-1.5">
                        {item.percentage.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Interactive Spend Trends Chart Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm transition-all duration-300">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Daily Spending Patterns</h3>
            <p className="text-xs text-slate-500">Day-by-day aggregated transaction amounts</p>
          </div>
          {filteredExpenses.length > 0 && (
            <span className="text-xs font-mono font-semibold px-2.5 py-1 bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 rounded-full border border-amber-100 dark:border-amber-900/30">
              Peak: {currency}
              {Math.max(...trendData.dailySpending.map((d) => d.amount)).toFixed(0)}
            </span>
          )}
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-2">
              <CategoryIcon name="Zap" className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-500">No trend history available</p>
            <p className="text-xs text-slate-400 mt-1">Transaction entries will populate the bar chart below</p>
          </div>
        ) : (
          <div className="relative pt-4">
            {/* SVG Trends Bar Chart Grid */}
            <div className="relative w-full h-[180px] flex items-end justify-between px-1">
              {/* Background horizontal rule grid lines */}
              <div className="absolute inset-x-0 top-0 bottom-0 flex flex-col justify-between pointer-events-none">
                <div className="border-b border-dashed border-slate-100 dark:border-slate-800 w-full h-0" />
                <div className="border-b border-dashed border-slate-100 dark:border-slate-800 w-full h-0" />
                <div className="border-b border-dashed border-slate-100 dark:border-slate-800 w-full h-0" />
                <div className="border-b border-dashed border-slate-100 dark:border-slate-800/50 w-full h-0" />
              </div>

              {trendData.dailySpending.map((data, index) => {
                const heightPercentage = (data.amount / trendData.maxSpent) * 100;
                const barHeight = `${Math.max(heightPercentage, data.amount > 0 ? 3 : 1)}%`;
                const isActive = hoveredTrendDay?.day === data.day;

                return (
                  <div
                    key={data.day}
                    className="group relative flex-1 h-full flex flex-col justify-end items-center px-0.5 cursor-pointer"
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
                      setHoveredTrendDay({
                        day: data.day,
                        amount: data.amount,
                        x: rect.left - (parentRect?.left || 0) + rect.width / 2,
                        y: 180 - (data.amount / trendData.maxSpent) * 180,
                      });
                    }}
                    onMouseLeave={() => setHoveredTrendDay(null)}
                  >
                    {/* Active hover pillar tracker */}
                    <div
                      className={`absolute inset-x-0 top-0 bottom-0 bg-slate-50/50 dark:bg-slate-800/20 transition-opacity rounded ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    {/* Colored Expense Bars */}
                    <div
                      style={{ height: barHeight }}
                      className={`w-full rounded-t-sm transition-all duration-300 relative z-10 ${
                        data.amount > 0
                          ? isActive
                            ? 'bg-blue-500 dark:bg-blue-400 shadow-md shadow-blue-500/20'
                            : 'bg-slate-400 dark:bg-slate-600 hover:bg-blue-400'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    />
                  </div>
                );
              })}

              {/* Floating Tooltip Component */}
              <AnimatePresence>
                {hoveredTrendDay && hoveredTrendDay.amount > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    style={{
                      position: 'absolute',
                      left: `${Math.max(10, Math.min(hoveredTrendDay.x - 64, trendData.numDays * 6 - 80))}px`,
                      top: `${Math.max(0, hoveredTrendDay.y - 48)}px`,
                    }}
                    className="z-30 pointer-events-none bg-slate-900 border border-slate-800 text-white px-3 py-1.5 rounded-lg shadow-xl text-center min-w-[124px]"
                  >
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Day {hoveredTrendDay.day} of Month
                    </p>
                    <p className="text-xs font-bold font-mono text-blue-300">
                      {currency}
                      {hoveredTrendDay.amount.toFixed(2)}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* X Axis Labels */}
            <div className="flex justify-between items-center text-[10px] font-mono font-medium text-slate-400 mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 px-1">
              <span>Day 1</span>
              <span>Day 10</span>
              <span>Day 20</span>
              <span>Day {trendData.numDays}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
