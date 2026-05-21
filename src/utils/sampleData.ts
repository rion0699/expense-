/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Expense, Budget } from '../types';

// Helper to generate a date relative to today (e.g., -5 days, YYYY-MM-DD format)
function getRelativeDateString(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const date = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${date}`;
}

export function getSampleBudgets(): Budget[] {
  return [
    { category: 'food', amount: 500 },
    { category: 'shopping', amount: 300 },
    { category: 'transport', amount: 180 },
    { category: 'entertainment', amount: 200 },
    { category: 'housing', amount: 1500 },
    { category: 'utilities', amount: 250 },
    { category: 'health', amount: 150 },
    { category: 'others', amount: 100 },
  ];
}

export function getSampleExpenses(): Expense[] {
  return [
    // Housing
    {
      id: 'h1',
      title: 'Monthly House Rent',
      amount: 1200,
      category: 'housing',
      date: getRelativeDateString(20),
      notes: 'Paid via bank transfer',
    },
    // Utilities
    {
      id: 'u1',
      title: 'Electricity Bill',
      amount: 115,
      category: 'utilities',
      date: getRelativeDateString(18),
      notes: 'Summer cooling peak',
    },
    {
      id: 'u2',
      title: 'High-speed Internet',
      amount: 60,
      category: 'utilities',
      date: getRelativeDateString(15),
      notes: 'Fibre broadband',
    },
    // Food
    {
      id: 'f1',
      title: 'Weekly Grocery Run',
      amount: 112.5,
      category: 'food',
      date: getRelativeDateString(1),
      notes: 'Whole Foods market',
    },
    {
      id: 'f2',
      title: 'Cozy Dinner with Friends',
      amount: 85.4,
      category: 'food',
      date: getRelativeDateString(3),
      notes: 'Italian Trattoria',
    },
    {
      id: 'f3',
      title: 'Specialty Espresso Coffee',
      amount: 6.75,
      category: 'food',
      date: getRelativeDateString(0),
      notes: 'Local barista spot',
    },
    {
      id: 'f4',
      title: 'Snack Shopping',
      amount: 14.2,
      category: 'food',
      date: getRelativeDateString(8),
    },
    {
      id: 'f5',
      title: 'Sushi Lunch Delivery',
      amount: 32.5,
      category: 'food',
      date: getRelativeDateString(12),
    },
    {
      id: 'f6',
      title: 'Gourmet Cheese & Bread',
      amount: 24.5,
      category: 'food',
      date: getRelativeDateString(16),
    },
    // Transport
    {
      id: 't1',
      title: 'Petrol Refuel',
      amount: 55,
      category: 'transport',
      date: getRelativeDateString(2),
      notes: 'Shell Gas Station',
    },
    {
      id: 't2',
      title: 'Underground Metro Pass',
      amount: 45,
      category: 'transport',
      date: getRelativeDateString(14),
      notes: 'Monthly commuter card',
    },
    {
      id: 't3',
      title: 'Uber Ride to Airport',
      amount: 38.2,
      category: 'transport',
      date: getRelativeDateString(10),
    },
    // Shopping
    {
      id: 's1',
      title: 'Waterproof Running Shoes',
      amount: 110,
      category: 'shopping',
      date: getRelativeDateString(5),
      notes: 'From sports outlet store',
    },
    {
      id: 's2',
      title: 'Soft Cotton Crewneck',
      amount: 35,
      category: 'shopping',
      date: getRelativeDateString(9),
    },
    {
      id: 's3',
      title: 'Rechargeable AA Batteries',
      amount: 12.99,
      category: 'shopping',
      date: getRelativeDateString(22),
    },
    // Entertainment
    {
      id: 'e1',
      title: 'Movie Ticket & Popcorn',
      amount: 22.5,
      category: 'entertainment',
      date: getRelativeDateString(4),
      notes: 'IMAX Cinema',
    },
    {
      id: 'e2',
      title: 'Netflix Standard Sub',
      amount: 15.49,
      category: 'entertainment',
      date: getRelativeDateString(15),
    },
    {
      id: 'e3',
      title: 'Live Band Concert Ticket',
      amount: 75,
      category: 'entertainment',
      date: getRelativeDateString(11),
      notes: 'Down Town music hall',
    },
    // Health
    {
      id: 'm1',
      title: 'Prescribed Vitamins',
      amount: 28.4,
      category: 'health',
      date: getRelativeDateString(6),
      notes: 'Pharmacy purchase',
    },
    {
      id: 'm2',
      title: 'Therapeutic Yoga Class',
      amount: 25,
      category: 'health',
      date: getRelativeDateString(13),
    },
    // Others
    {
      id: 'o1',
      title: 'Postal Courier Service',
      amount: 18.5,
      category: 'others',
      date: getRelativeDateString(7),
      notes: 'Sent parcel to cousin',
    },
  ];
}
