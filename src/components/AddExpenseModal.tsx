import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GlassCard, NeonButton } from './UI';
import { Plus, Camera, Brain } from 'lucide-react';
import { scanReceipt } from '../services/aiService';
import { useAuth } from '../contexts/AuthContext';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { token } = useAuth();
  const [isScanning, setIsScanning] = useState(false);
  const [newExpense, setNewExpense] = useState({
    amount: '',
    category: 'Food',
    merchant: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
    payment_method: 'Credit Card'
  });

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...newExpense, amount: parseFloat(newExpense.amount) })
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to add expense');
      }

      setNewExpense({
        amount: '',
        category: 'Food',
        merchant: '',
        date: new Date().toISOString().split('T')[0],
        notes: '',
        payment_method: 'Credit Card'
      });
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Add expense error:", error);
      alert(error.message);
    }
  };

  const handleScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      setIsScanning(true);
      try {
        const base64 = reader.result as string;
        const data = await scanReceipt(base64);
        setNewExpense({
          ...newExpense,
          amount: data.amount?.toString() || '',
          merchant: data.merchant || '',
          category: data.category || 'Food',
          date: data.date || new Date().toISOString().split('T')[0]
        });
      } catch (error) {
        console.error("Scanning failed", error);
        alert("Failed to scan receipt. Please try again.");
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg"
          >
            <GlassCard className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold">New Transaction</h3>
                <div className="relative">
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                    onChange={handleScan}
                  />
                  <button className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-emerald-400">
                    {isScanning ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                        <Brain size={20} />
                      </motion.div>
                    ) : (
                      <Camera size={20} />
                    )}
                  </button>
                </div>
              </div>

              <form onSubmit={handleAddExpense} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-white/40 uppercase mb-2">Amount</label>
                    <input 
                      type="number" 
                      required
                      step="0.01"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-emerald-500/50 outline-none"
                      value={newExpense.amount}
                      onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white/40 uppercase mb-2">Category</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-emerald-500/50 outline-none"
                      value={newExpense.category}
                      onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                    >
                      {['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'Other'].map(c => (
                        <option key={c} value={c} className="bg-[#1a1a1a]">{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/40 uppercase mb-2">Merchant</label>
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-emerald-500/50 outline-none"
                    value={newExpense.merchant}
                    onChange={(e) => setNewExpense({...newExpense, merchant: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/40 uppercase mb-2">Date</label>
                  <input 
                    type="date" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-emerald-500/50 outline-none"
                    value={newExpense.date}
                    onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                  />
                </div>
                <div className="pt-4 flex gap-4">
                  <NeonButton className="flex-1">Save Transaction</NeonButton>
                  <button 
                    type="button"
                    onClick={onClose}
                    className="px-6 py-3 rounded-2xl font-semibold text-white/40 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
