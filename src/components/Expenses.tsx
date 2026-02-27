import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { GlassCard, NeonButton } from './UI';
import { Search, Filter, Download, Trash2, Edit2, Calendar } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

export const Expenses: React.FC = () => {
  const { t } = useTranslation();
  const { user, token } = useAuth();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const res = await fetch('/api/expenses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch expenses');
      const data = await res.json();
      setExpenses(data || []);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this transaction?")) return;
    try {
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete');
      fetchExpenses();
    } catch (error: any) {
      console.error("Delete error:", error);
      alert("Failed to delete transaction");
    }
  };

  const filteredExpenses = expenses.filter(e => {
    const matchesSearch = (e.merchant || e.category).toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === 'All' || e.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['All', 'Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'Other'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
          <input 
            type="text"
            placeholder="Search transactions..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-3 focus:border-emerald-500/50 outline-none transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
            <select 
              className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-8 py-3 focus:border-emerald-500/50 outline-none appearance-none cursor-pointer"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              {categories.map(c => <option key={c} value={c} className="bg-[#1a1a1a]">{c}</option>)}
            </select>
          </div>
          <NeonButton variant="secondary" className="flex items-center">
            <Download size={18} className="mr-2" /> Export
          </NeonButton>
        </div>
      </div>

      <GlassCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-white/40">Date</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-white/40">Merchant / Category</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-white/40">Method</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-white/40 text-right">Amount</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-white/40 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence>
                {filteredExpenses.map((expense, i) => (
                  <motion.tr 
                    key={expense.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="hover:bg-white/5 transition-colors group"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-white/60">
                        <Calendar size={14} className="mr-2" />
                        {expense.date}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-semibold text-white">{expense.merchant || 'Unknown'}</div>
                        <div className="text-xs text-emerald-400 font-medium uppercase tracking-tighter">{expense.category}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-white/60">{expense.payment_method}</td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-lg">
                      -{formatCurrency(expense.amount, user?.currency)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-colors">
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(expense.id)}
                          className="p-2 hover:bg-rose-500/20 rounded-lg text-white/40 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        {filteredExpenses.length === 0 && (
          <div className="py-20 text-center text-white/20">
            <p className="text-xl font-bold uppercase tracking-widest">No transactions found</p>
            <p className="mt-2 font-mono text-sm">Try adjusting your filters or search query</p>
          </div>
        )}
      </GlassCard>
    </div>
  );
};
