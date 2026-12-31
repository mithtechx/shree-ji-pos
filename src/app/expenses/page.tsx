"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import {
  Receipt,
  Plus,
  Trash2,
  Wallet,
  CreditCard,
  Repeat,
  Pause,
  Play,
  Clock,
  Search,
  ArrowUpDown,
} from 'lucide-react';

interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  payment_method: 'Cash' | 'Online';
  created_at: string;
}

interface RecurringExpense {
  id: string;
  title: string;
  amount: number;
  category: string;
  payment_method: 'Cash' | 'Online';
  is_active: boolean;
  last_run_date: string | null;
  created_at: string;
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);

  // Manual Expense State
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Store Expense');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Online'>('Cash');
  const [loading, setLoading] = useState(false);

  // Auto-Pay (Daily 12:00 AM) State
  const [autoTitle, setAutoTitle] = useState('');
  const [autoAmount, setAutoAmount] = useState('');
  const [autoCategory, setAutoCategory] = useState('Store Expense');
  const [autoPaymentMethod, setAutoPaymentMethod] = useState<'Cash' | 'Online'>('Cash');
  const [autoLoading, setAutoLoading] = useState(false);

  // Search, Filter & Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterPayment, setFilterPayment] = useState<'All' | 'Cash' | 'Online'>('All');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>('date_desc');

  useEffect(() => {
    fetchExpenses();
    fetchRecurringExpenses();
  }, []);

  const fetchExpenses = async () => {
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setExpenses(data);
    }
  };

  const fetchRecurringExpenses = async () => {
    const { data, error } = await supabase
      .from('recurring_expenses')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setRecurringExpenses(data);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) return;

    setLoading(true);
    const { error } = await supabase.from('expenses').insert([
      {
        title,
        amount: parseFloat(amount),
        category,
        payment_method: paymentMethod,
      },
    ]);

    if (!error) {
      setTitle('');
      setAmount('');
      setCategory('Store Expense');
      setPaymentMethod('Cash');
      fetchExpenses();
    } else {
      alert(`Error adding expense: ${error.message}`);
    }
    setLoading(false);
  };

  const handleAddRecurringExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!autoTitle || !autoAmount) return;

    setAutoLoading(true);
    const { error } = await supabase.from('recurring_expenses').insert([
      {
        title: autoTitle.trim(),
        amount: parseFloat(autoAmount),
        category: autoCategory,
        payment_method: autoPaymentMethod,
        is_active: true,
      },
    ]);

    if (!error) {
      setAutoTitle('');
      setAutoAmount('');
      setAutoCategory('Store Expense');
      setAutoPaymentMethod('Cash');
      fetchRecurringExpenses();
    } else {
      alert(`Error adding auto-pay expense: ${error.message}`);
    }
    setAutoLoading(false);
  };

  const handleToggleRecurring = async (item: RecurringExpense) => {
    const { error } = await supabase
      .from('recurring_expenses')
      .update({ is_active: !item.is_active })
      .eq('id', item.id);

    if (!error) {
      setRecurringExpenses((prev) =>
        prev.map((rec) =>
          rec.id === item.id ? { ...rec, is_active: !item.is_active } : rec
        )
      );
    }
  };

  const handleDeleteRecurring = async (id: string) => {
    if (!window.confirm('Delete this daily auto-pay expense?')) return;
    const { error } = await supabase.from('recurring_expenses').delete().eq('id', id);
    if (!error) {
      setRecurringExpenses((prev) => prev.filter((rec) => rec.id !== id));
    }
  };

  const handleDeleteExpense = async (id: string) => {
    const { error } = await supabase.from('expenses').delete().eq('id', id);
    if (!error) {
      setExpenses((prev) => prev.filter((exp) => exp.id !== id));
    }
  };

  // Filtered & Sorted Expenses
  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return expenses
      .filter((exp) => {
        const matchesSearch =
          !q ||
          exp.title.toLowerCase().includes(q) ||
          exp.category.toLowerCase().includes(q) ||
          (exp.payment_method || 'Cash').toLowerCase().includes(q) ||
          new Date(exp.created_at).toLocaleDateString('en-IN').includes(q);

        const matchesCategory = filterCategory === 'All' || exp.category === filterCategory;
        const matchesPayment =
          filterPayment === 'All' || (exp.payment_method || 'Cash') === filterPayment;

        return matchesSearch && matchesCategory && matchesPayment;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'date_asc':
            return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          case 'amount_desc':
            return (Number(b.amount) || 0) - (Number(a.amount) || 0);
          case 'amount_asc':
            return (Number(a.amount) || 0) - (Number(b.amount) || 0);
          case 'date_desc':
          default:
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
      });
  }, [expenses, searchQuery, filterCategory, filterPayment, sortBy]);

  const totalExpenseAmount = expenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
  const filteredTotalAmount = filteredExpenses.reduce(
    (sum, exp) => sum + (Number(exp.amount) || 0),
    0
  );
  const totalDailyAutoAmount = recurringExpenses
    .filter((rec) => rec.is_active)
    .reduce((sum, rec) => sum + (Number(rec.amount) || 0), 0);

  return (
    <div className="p-6 bg-slate-900 min-h-screen text-white space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-black flex items-center gap-2">
          <Receipt className="text-violet-500 w-7 h-7" /> Expenses Manager
        </h1>
        <div className="flex items-center gap-3">
          <div className="bg-slate-800 border border-emerald-700/50 px-4 py-2 rounded-xl text-right">
            <span className="text-xs text-emerald-400 font-bold block uppercase">
              Daily Auto-Pay (12 AM)
            </span>
            <span className="text-xl font-black text-emerald-400">
              ₹{totalDailyAutoAmount.toFixed(2)}/day
            </span>
          </div>
          <div className="bg-slate-800 border border-slate-700 px-4 py-2 rounded-xl text-right">
            <span className="text-xs text-slate-400 font-bold block uppercase">
              Total Logged Expenses
            </span>
            <span className="text-xl font-black text-red-400">
              ₹{totalExpenseAmount.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* AUTO-PAY DAILY EXPENSE SECTION */}
      <div className="bg-slate-800 p-5 rounded-2xl border border-emerald-700/40 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
            <Repeat className="w-4 h-4" /> Auto-Pay Daily Expense
          </h2>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-emerald-400" /> Auto-debits every day at 12:00 AM IST
          </span>
        </div>

        <form onSubmit={handleAddRecurringExpense} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                Auto-Pay Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Daily RD, Shop Rent Split"
                value={autoTitle}
                onChange={(e) => setAutoTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                Daily Amount (₹)
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                placeholder="0.00"
                value={autoAmount}
                onChange={(e) => setAutoAmount(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                Category
              </label>
              <select
                value={autoCategory}
                onChange={(e) => setAutoCategory(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Store Expense">Store Expense</option>
                <option value="Staff Refreshment">Staff Refreshment</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Rent & Utility">Rent & Utility</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                Payment Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAutoPaymentMethod('Cash')}
                  className={`py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 border ${
                    autoPaymentMethod === 'Cash'
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  <Wallet className="w-3.5 h-3.5" /> Cash
                </button>
                <button
                  type="button"
                  onClick={() => setAutoPaymentMethod('Online')}
                  className={`py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 border ${
                    autoPaymentMethod === 'Online'
                      ? 'bg-violet-600 text-white border-violet-500'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" /> Online
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={autoLoading}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 text-sm"
          >
            <Repeat className="w-4 h-4" /> Set Daily Auto-Pay (Debits 12:00 AM Nightly)
          </button>
        </form>

        {/* Active Auto-Pay List */}
        {recurringExpenses.length > 0 && (
          <div className="border-t border-slate-700 pt-4 space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase">Configured Auto-Pay Rules</h3>
            <div className="divide-y divide-slate-700/60 bg-slate-900 rounded-xl border border-slate-700 overflow-hidden">
              {recurringExpenses.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        rec.is_active
                          ? 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50'
                          : 'bg-slate-800 text-slate-400 border-slate-600'
                      }`}
                    >
                      {rec.is_active ? 'Active' : 'Paused'}
                    </span>
                    <div>
                      <p className="font-bold text-white">{rec.title}</p>
                      <p className="text-xs text-slate-400">
                        {rec.category} • {rec.payment_method}
                        {rec.last_run_date ? ` • Last debited: ${rec.last_run_date}` : ' • Starts tonight 12 AM'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-black text-emerald-400">
                      ₹{Number(rec.amount).toFixed(2)}/day
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleRecurring(rec)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-slate-300"
                      title={rec.is_active ? 'Pause Auto-Pay' : 'Resume Auto-Pay'}
                    >
                      {rec.is_active ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRecurring(rec.id)}
                      className="p-1.5 bg-slate-800 hover:bg-red-900/40 border border-slate-600 rounded-lg text-red-400"
                      title="Delete Auto-Pay"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Manual Expense Input Form */}
      <form onSubmit={handleAddExpense} className="bg-slate-800 p-5 rounded-2xl border border-slate-700 space-y-4">
        <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Log New Expense</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Title / Reason</label>
            <input
              type="text"
              required
              placeholder="e.g. Tea & Snacks, Electricity Bill"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Amount (₹)</label>
            <input
              type="number"
              required
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="Store Expense">Store Expense</option>
              <option value="Staff Refreshment">Staff Refreshment</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Rent & Utility">Rent & Utility</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Payment Mode</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('Cash')}
                className={`py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 border ${
                  paymentMethod === 'Cash'
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-slate-900 text-slate-400 border-slate-700'
                }`}
              >
                <Wallet className="w-3.5 h-3.5" /> Cash
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('Online')}
                className={`py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 border ${
                  paymentMethod === 'Online'
                    ? 'bg-violet-600 text-white border-violet-500'
                    : 'bg-slate-900 text-slate-400 border-slate-700'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" /> Online
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Log Expense Record
        </button>
      </form>

      {/* Search, Filter & Sort Bar */}
      <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by reason, category, mode, or date..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="All">All Categories</option>
            <option value="Store Expense">Store Expense</option>
            <option value="Staff Refreshment">Staff Refreshment</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Rent & Utility">Rent & Utility</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={filterPayment}
            onChange={(e) => setFilterPayment(e.target.value as 'All' | 'Cash' | 'Online')}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="All">All Modes</option>
            <option value="Cash">Cash</option>
            <option value="Online">Online</option>
          </select>

          <div className="relative flex items-center">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'
                )
              }
              className="bg-slate-900 border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="amount_desc">Amount: High to Low</option>
              <option value="amount_asc">Amount: Low to High</option>
            </select>
          </div>
        </div>

        {(searchQuery || filterCategory !== 'All' || filterPayment !== 'All') && (
          <div className="w-full flex items-center justify-between text-xs text-slate-400 border-t border-slate-700 pt-2.5">
            <span>
              Showing <strong className="text-white">{filteredExpenses.length}</strong> of{' '}
              {expenses.length} expenses
            </span>
            <span>
              Filtered Total:{' '}
              <strong className="text-red-400">₹{filteredTotalAmount.toFixed(2)}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Expenses Table */}
      <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-900 text-slate-400 text-xs font-bold uppercase border-b border-slate-700">
            <tr>
              <th className="p-4">Reason / Title</th>
              <th className="p-4">Category</th>
              <th className="p-4">Payment Mode</th>
              <th className="p-4">Date</th>
              <th className="p-4 text-right">Amount</th>
              <th className="p-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/60 font-medium text-slate-200">
            {filteredExpenses.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  {expenses.length === 0
                    ? 'No logged expenses found.'
                    : 'No expenses match your search or filter.'}
                </td>
              </tr>
            ) : (
              filteredExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-700/30 transition">
                  <td className="p-4 font-bold text-white">{exp.title}</td>
                  <td className="p-4 text-slate-400">{exp.category}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-bold border ${
                        exp.payment_method === 'Online'
                          ? 'bg-violet-900/40 text-violet-300 border-violet-700/50'
                          : 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50'
                      }`}
                    >
                      {exp.payment_method || 'Cash'}
                    </span>
                  </td>
                  <td className="p-4 text-slate-400">
                    {new Date(exp.created_at).toLocaleDateString('en-IN')}
                  </td>
                  <td className="p-4 text-right font-black text-red-400">
                    ₹{Number(exp.amount).toFixed(2)}
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => handleDeleteExpense(exp.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
