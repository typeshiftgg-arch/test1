import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { GlassCard, NeonButton } from './UI';
import { Plus, Trash2, Calendar, CreditCard, Tag } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

export const FixedExpenses: React.FC = () => {
  const { t } = useTranslation();
  const { user, token } = useAuth();
  const [fixedExpenses, setFixedExpenses] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newFixed, setNewFixed] = useState({
    name: '',
    amount: '',
    category: 'Bills',
    due_day: '1'
  });

  useEffect(() => {
    fetchFixed();
  }, []);

  const fetchFixed = async () => {
    try {
      const res = await fetch('/api/fixed-expenses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch fixed expenses');
      const data = await res.json();
      setFixedExpenses(data || []);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/fixed-expenses', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          ...newFixed, 
          amount: parseFloat(newFixed.amount),
          due_day: parseInt(newFixed.due_day)
        })
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to add fixed expense');
      }

      setIsModalOpen(false);
      setNewFixed({ name: '', amount: '', category: 'Bills', due_day: '1' });
      fetchFixed();
    } catch (error: any) {
      console.error("Add fixed expense error:", error);
      alert(error.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this recurring expense?")) return;
    try {
      const res = await fetch(`/api/fixed-expenses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete');
      fetchFixed();
    } catch (error: any) {
      console.error("Delete error:", error);
      alert("Failed to delete expense");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black uppercase tracking-tighter">Fixed Expenses</h2>
          <p className="text-white/40 font-mono text-sm">Manage your monthly recurring bills and subscriptions</p>
        </div>
        <NeonButton onClick={() => setIsModalOpen(true)} className="flex items-center">
          <Plus size={20} className="mr-2" /> Add Recurring
        </NeonButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fixedExpenses.map((expense) => (
          <GlassCard key={expense.id} className="relative group">
            <button 
              onClick={() => handleDelete(expense.id)}
              className="absolute top-4 right-4 p-2 bg-rose-500/10 text-rose-400 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-500/20"
            >
              <Trash2 size={16} />
            </button>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center">
                <CreditCard className="text-indigo-400" size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg">{expense.name}</h3>
                <p className="text-xs text-white/40 uppercase tracking-widest">{expense.category}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs font-bold text-white/20 uppercase mb-1">Monthly Amount</p>
                  <p className="text-2xl font-black text-emerald-400">{formatCurrency(expense.amount, user?.currency)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-white/20 uppercase mb-1">Due Day</p>
                  <p className="text-lg font-bold flex items-center justify-end">
                    <Calendar size={16} className="mr-2 text-indigo-400" />
                    {expense.due_day}
                  </p>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {fixedExpenses.length === 0 && (
        <div className="py-20 text-center text-white/20 border-2 border-dashed border-white/5 rounded-3xl">
          <p className="text-xl font-bold uppercase tracking-widest">No recurring expenses</p>
          <p className="mt-2 font-mono text-sm">Add your rent, Netflix, or gym membership here</p>
        </div>
      )}

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative w-full max-w-md">
              <GlassCard className="p-8">
                <h3 className="text-2xl font-bold mb-6">Add Recurring Expense</h3>
                <form onSubmit={handleAdd} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase mb-2">Name</label>
                    <input 
                      type="text" required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500/50 outline-none"
                      value={newFixed.name}
                      onChange={(e) => setNewFixed({...newFixed, name: e.target.value})}
                      placeholder="e.g. Netflix Subscription"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase mb-2">Amount</label>
                      <input 
                        type="number" required
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500/50 outline-none"
                        value={newFixed.amount}
                        onChange={(e) => setNewFixed({...newFixed, amount: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase mb-2">Due Day (1-31)</label>
                      <input 
                        type="number" min="1" max="31" required
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500/50 outline-none"
                        value={newFixed.due_day}
                        onChange={(e) => setNewFixed({...newFixed, due_day: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase mb-2">Category</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500/50 outline-none"
                      value={newFixed.category}
                      onChange={(e) => setNewFixed({...newFixed, category: e.target.value})}
                    >
                      {['Bills', 'Subscriptions', 'Rent', 'Utilities', 'Insurance', 'Other'].map(c => (
                        <option key={c} value={c} className="bg-[#1a1a1a]">{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="pt-4 flex gap-4">
                    <NeonButton className="flex-1">Save Recurring</NeonButton>
                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 text-white/40">Cancel</button>
                  </div>
                </form>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
