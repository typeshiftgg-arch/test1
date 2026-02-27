import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { GlassCard, NeonButton } from './UI';
import { 
  TrendingUp, Wallet, Target, Award, 
  Plus, Camera, Brain, ChevronRight,
  ArrowUpRight, ArrowDownRight, Edit2, CreditCard, Calendar,
  Users, Trophy
} from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { scanReceipt, getFinancialAdvice } from '../services/aiService';
import { AddExpenseModal } from './AddExpenseModal';

const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const Dashboard: React.FC<{ onNavigate?: (tab: string) => void }> = ({ onNavigate }) => {
  const { t } = useTranslation();
  const { user, token } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [budget, setBudget] = useState<number>(0);
  const [fixedTotal, setFixedTotal] = useState<number>(0);
  const [isEditBudgetOpen, setIsEditBudgetOpen] = useState(false);
  const [categoryBudgets, setCategoryBudgets] = useState<any[]>([]);
  const [isEditCategoryBudgetOpen, setIsEditCategoryBudgetOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Food');
  const [tempValue, setTempValue] = useState('');
  const [expenses, setExpenses] = useState<any[]>([]);
  const [coachAdvice, setCoachAdvice] = useState<string>("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [leaderboard, setLeaderboard] = useState<any[]>([
    { name: 'Aether_Nova', points: 4500, level: 12, rank: 1 },
    { name: 'Cyber_Sage', points: 3800, level: 10, rank: 2 },
    { name: 'Neon_Pulse', points: 3200, level: 9, rank: 3 },
    { name: 'User_442', points: 1250, level: 4, rank: 15, isMe: true },
  ]);

  useEffect(() => {
    fetchExpenses();
    fetchProfile();
    fetchBudget();
    fetchFixed();
  }, []);

  useEffect(() => {
    if (expenses.length > 0 && budget > 0) {
      fetchCoach();
    }
  }, [expenses, budget]);

  const fetchFixed = async () => {
    try {
      const res = await fetch('/api/fixed-expenses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch fixed expenses');
      const data = await res.json();
      const total = data.reduce((acc: number, curr: any) => acc + curr.amount, 0);
      setFixedTotal(total);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/user/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch profile');
      const data = await res.json();
      setProfile(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchBudget = async () => {
    try {
      const res = await fetch('/api/budgets/current', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch budget');
      const data = await res.json();
      setBudget(data.amount || 0);
      setCategoryBudgets(data.categories || []);
    } catch (error) {
      console.error(error);
    }
  };

  const updateBudget = async (cat: string = 'Total') => {
    await fetch('/api/budgets', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ 
        amount: parseFloat(tempValue),
        category: cat
      })
    });
    if (cat === 'Total') setIsEditBudgetOpen(false);
    else setIsEditCategoryBudgetOpen(false);
    fetchBudget();
  };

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

  const fetchCoach = async () => {
    try {
      const advice = await getFinancialAdvice(expenses, budget);
      setCoachAdvice(advice || "");
    } catch (error) {
      console.error("Coach advice failed", error);
    }
  };

  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  const budgetComparisonData = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'Other'].map(cat => {
    const catBudget = categoryBudgets.find(b => b.category === cat)?.amount || 0;
    const catSpent = expenses.filter(e => e.category === cat).reduce((acc, curr) => acc + curr.amount, 0);
    return {
      name: cat,
      Spent: catSpent,
      Budget: catBudget
    };
  });
  
  const chartData = expenses.slice(0, 7).reverse().map(e => ({
    name: e.date,
    amount: e.amount
  }));

  const categoryData = Object.entries(
    expenses.reduce((acc: any, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-8 pb-20">
      {/* Header Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <GlassCard className="bg-gradient-to-br from-emerald-500/20 to-transparent relative group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-emerald-400 text-sm font-medium uppercase tracking-wider">Fixed Expenses</p>
              <h2 className="text-3xl lg:text-4xl font-bold mt-2">{formatCurrency(fixedTotal, user?.currency)}</h2>
              <div className="flex items-center mt-2 text-emerald-400 text-sm">
                <ArrowUpRight size={16} className="mr-1" />
                <span>Monthly Recurring</span>
              </div>
            </div>
            <div className="p-3 bg-emerald-500/20 rounded-2xl">
              <CreditCard className="text-emerald-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="bg-gradient-to-br from-indigo-500/20 to-transparent relative group">
          <button 
            onClick={() => { setTempValue(budget.toString()); setIsEditBudgetOpen(true); }}
            className="absolute top-4 right-4 p-2 bg-white/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10"
          >
            <Edit2 size={14} className="text-indigo-400" />
          </button>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-indigo-400 text-sm font-medium uppercase tracking-wider">{t('monthly_budget')}</p>
              <h2 className="text-3xl lg:text-4xl font-bold mt-2">{formatCurrency(budget, user?.currency)}</h2>
              <div className="flex items-center mt-2 text-rose-400 text-sm">
                <ArrowDownRight size={16} className="mr-1" />
                <span>{budget > 0 ? Math.round((totalSpent / budget) * 100) : 0}% used</span>
              </div>
            </div>
            <div className="p-3 bg-indigo-500/20 rounded-2xl">
              <Target className="text-indigo-400" />
            </div>
          </div>
        </GlassCard>

        <GlassCard 
          className="bg-gradient-to-br from-amber-500/20 to-transparent cursor-pointer hover:scale-[1.02] transition-transform"
          onClick={() => setIsLeaderboardOpen(true)}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-amber-400 text-sm font-medium uppercase tracking-wider">Aether League</p>
              <h2 className="text-4xl font-bold mt-2">{user?.points || 1250} XP</h2>
              <div className="flex items-center mt-2 text-amber-400 text-sm">
                <Trophy size={16} className="mr-1" />
                <span>Rank #15 • Platinum Tier</span>
              </div>
              <div className="mt-3 flex items-center text-[10px] text-white/40 font-bold uppercase tracking-widest">
                <Users size={12} className="mr-1" />
                <span>View Leaderboard</span>
              </div>
            </div>
            <div className="p-3 bg-amber-500/20 rounded-2xl">
              <Award className="text-amber-400" />
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Budget Overview Section */}
      <GlassCard className="bg-gradient-to-r from-indigo-500/10 via-transparent to-emerald-500/10">
        <div className="flex flex-col md:flex-row items-center gap-8 py-4">
          <div className="relative w-48 h-48 flex-shrink-0">
            {/* Circular Progress Ring */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="80"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                className="text-white/5"
              />
              <motion.circle
                cx="96"
                cy="96"
                r="80"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 80}
                initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
                animate={{ 
                  strokeDashoffset: 2 * Math.PI * 80 * (1 - Math.min(totalSpent / (budget || 1), 1)) 
                }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className={`${totalSpent > budget ? 'text-rose-500' : 'text-emerald-400'} drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black">{budget > 0 ? Math.round((totalSpent / budget) * 100) : 0}%</span>
              <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Used</span>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
            <div className="space-y-1">
              <p className="text-xs font-bold text-white/20 uppercase tracking-widest">Monthly Budget</p>
              <p className="text-2xl font-black">{formatCurrency(budget, user?.currency)}</p>
              <div className="h-1 w-12 bg-indigo-500 rounded-full" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-white/20 uppercase tracking-widest">Total Spent</p>
              <p className="text-2xl font-black text-rose-400">{formatCurrency(totalSpent, user?.currency)}</p>
              <div className="h-1 w-12 bg-rose-500 rounded-full" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-white/20 uppercase tracking-widest">Remaining</p>
              <p className={`text-2xl font-black ${budget - totalSpent < 0 ? 'text-rose-500' : 'text-emerald-400'}`}>
                {formatCurrency(Math.max(0, budget - totalSpent), user?.currency)}
              </p>
              <div className={`h-1 w-12 rounded-full ${budget - totalSpent < 0 ? 'bg-rose-500' : 'bg-emerald-500'}`} />
            </div>
          </div>

          <div className="hidden lg:block w-px h-24 bg-white/10" />

          <div className="flex flex-col justify-center items-center md:items-end text-center md:text-right space-y-2">
            <div className="flex items-center gap-2 text-white/40">
              <Calendar size={16} />
              <span className="text-sm font-mono">{new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
            </div>
            <p className="text-xs text-white/20 max-w-[200px]">
              {totalSpent > budget 
                ? "You've exceeded your monthly limit. Time to review your spending habits."
                : "You're doing great! Keep tracking your expenses to stay within budget."}
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Category Budget Comparison Bar Chart */}
      <GlassCard className="bg-gradient-to-br from-indigo-500/5 to-emerald-500/5">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold flex items-center">
            <TrendingUp className="mr-2 text-indigo-400" />
            Budget vs. Actual Spending
          </h3>
        </div>
        <div className="h-[300px] w-full">
          {budgetComparisonData.some(d => d.Spent > 0 || d.Budget > 0) ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetComparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '12px', color: '#fff' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
                <Bar dataKey="Budget" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="Spent" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-white/20">
              <p className="text-sm font-bold uppercase tracking-widest">No Budget Data</p>
              <p className="text-[10px] font-mono mt-1 text-center">Set category budgets to visualize your progress</p>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Category Budgets Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'Other'].map(cat => {
          const catBudget = categoryBudgets.find(b => b.category === cat)?.amount || 0;
          const catSpent = expenses.filter(e => e.category === cat).reduce((acc, curr) => acc + curr.amount, 0);
          const percent = catBudget > 0 ? Math.round((catSpent / catBudget) * 100) : 0;
          
          return (
            <GlassCard key={cat} className="p-4 relative group overflow-hidden">
              <div className={`absolute top-0 left-0 w-1 h-full ${percent > 100 ? 'bg-rose-500' : 'bg-emerald-500/40'}`} />
              <button 
                onClick={() => { setSelectedCategory(cat); setTempValue(catBudget.toString()); setIsEditCategoryBudgetOpen(true); }}
                className="absolute top-2 right-2 p-1.5 bg-white/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10"
              >
                <Edit2 size={12} className="text-emerald-400" />
              </button>
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">{cat}</span>
                <span className={`text-xs font-mono font-bold ${percent > 100 ? 'text-rose-500' : 'text-emerald-400'}`}>{percent}%</span>
              </div>
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden mb-2">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(percent, 100)}%` }}
                  className={`h-full ${percent > 100 ? 'bg-rose-500' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-white/20">
                <span>{formatCurrency(catSpent, user?.currency)}</span>
                <span>/ {formatCurrency(catBudget, user?.currency)}</span>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Spending Trend */}
        <GlassCard className="h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold flex items-center">
              <TrendingUp className="mr-2 text-emerald-400" />
              Spending Trend
            </h3>
          </div>
          <div className="h-[300px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="name" stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '12px', color: '#fff' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="#10b981" 
                    strokeWidth={3} 
                    dot={{ fill: '#10b981', r: 4 }} 
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-white/20 space-y-4">
                <div className="p-4 rounded-full bg-white/5 border border-white/10">
                  <TrendingUp size={32} className="opacity-50" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold uppercase tracking-widest">No Data Points</p>
                  <p className="text-[10px] font-mono mt-1">Add transactions to see your spending trend</p>
                </div>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Categories */}
        <GlassCard className="h-[400px]">
          <h3 className="text-xl font-semibold mb-6">Category Distribution</h3>
          <div className="h-[300px] w-full">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '12px', color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-white/20 space-y-4">
                <div className="p-4 rounded-full bg-white/5 border border-white/10">
                  <Brain size={32} className="opacity-50" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold uppercase tracking-widest">No Distribution</p>
                  <p className="text-[10px] font-mono mt-1">Categories will appear as you spend</p>
                </div>
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* AI Coach & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <GlassCard className="lg:col-span-2 bg-indigo-900/20 border-indigo-500/30">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-indigo-500 rounded-lg mr-3">
              <Brain className="text-white" size={20} />
            </div>
            <h3 className="text-xl font-semibold">Aether AI Coach</h3>
          </div>
          <div className="text-indigo-100/80 leading-relaxed italic">
            {coachAdvice || "Analyzing your spending patterns to provide futuristic financial insights..."}
          </div>
          <div className="mt-6 flex gap-4">
            <NeonButton variant="secondary" className="text-sm py-2">Get Detailed Report</NeonButton>
            <button className="text-indigo-400 text-sm font-medium hover:underline">View All Tips</button>
          </div>
        </GlassCard>

        <div className="space-y-4">
          <NeonButton 
            onClick={() => setIsAddModalOpen(true)}
            className="w-full flex items-center justify-center py-4 text-lg"
          >
            <Plus className="mr-2" /> {t('add_expense')}
          </NeonButton>
          <NeonButton 
            variant="secondary" 
            onClick={() => setIsAddModalOpen(true)}
            className="w-full flex items-center justify-center py-4 text-lg"
          >
            <Camera className="mr-2" /> {t('scan_receipt')}
          </NeonButton>
        </div>
      </div>

      {/* Recent Transactions */}
      <GlassCard>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold">{t('recent_transactions')}</h3>
          <button 
            onClick={() => onNavigate?.('expenses')}
            className="text-emerald-400 text-sm font-medium flex items-center hover:underline"
          >
            View All <ChevronRight size={16} />
          </button>
        </div>
        <div className="space-y-4">
          {expenses.slice(0, 5).map((expense, i) => (
            <motion.div 
              key={expense.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center mr-4">
                  <span className="text-2xl">💰</span>
                </div>
                <div>
                  <h4 className="font-semibold">{expense.merchant || expense.category}</h4>
                  <p className="text-sm text-white/40">{expense.date} • {expense.payment_method}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg">-{formatCurrency(expense.amount, user?.currency)}</p>
                <p className="text-xs text-emerald-400 font-medium">{expense.category}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </GlassCard>

      {/* Edit Budget Modal */}
      <AnimatePresence>
        {isEditBudgetOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsEditBudgetOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative w-full max-w-sm">
              <GlassCard className="p-8">
                <h3 className="text-xl font-bold mb-4">Edit Monthly Budget</h3>
                <input 
                  type="number" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 mb-6 focus:border-indigo-500/50 outline-none"
                  value={tempValue}
                  onChange={(e) => setTempValue(e.target.value)}
                />
                <div className="flex gap-4">
                  <NeonButton onClick={updateBudget} variant="secondary" className="flex-1">Save</NeonButton>
                  <button onClick={() => setIsEditBudgetOpen(false)} className="px-4 text-white/40">Cancel</button>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Category Budget Modal */}
      <AnimatePresence>
        {isEditCategoryBudgetOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsEditCategoryBudgetOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative w-full max-w-sm">
              <GlassCard className="p-8">
                <h3 className="text-xl font-bold mb-1">Edit {selectedCategory} Budget</h3>
                <p className="text-xs text-white/40 mb-6 uppercase tracking-widest font-bold">Monthly Allocation</p>
                <input 
                  type="number" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 mb-6 focus:border-emerald-500/50 outline-none"
                  value={tempValue}
                  onChange={(e) => setTempValue(e.target.value)}
                  autoFocus
                />
                <div className="flex gap-4">
                  <NeonButton onClick={() => updateBudget(selectedCategory)} variant="secondary" className="flex-1">Save</NeonButton>
                  <button onClick={() => setIsEditCategoryBudgetOpen(false)} className="px-4 text-white/40 font-bold text-xs uppercase tracking-widest">Cancel</button>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Leaderboard Modal */}
      <AnimatePresence>
        {isLeaderboardOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsLeaderboardOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-md">
              <GlassCard className="p-8 border-amber-500/30">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-500 rounded-xl">
                      <Trophy className="text-white" size={24} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black uppercase tracking-tighter">Aether League</h3>
                      <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest">Platinum Tier • Season 4</p>
                    </div>
                  </div>
                  <button onClick={() => setIsLeaderboardOpen(false)} className="text-white/20 hover:text-white transition-colors">
                    <Plus className="rotate-45" />
                  </button>
                </div>

                <div className="space-y-3">
                  {leaderboard.map((player, i) => (
                    <div 
                      key={player.name} 
                      className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${player.isMe ? 'bg-amber-500/20 border-amber-500/50 scale-[1.02]' : 'bg-white/5 border-white/10'}`}
                    >
                      <div className="flex items-center gap-4">
                        <span className={`text-xl font-black w-6 ${i === 0 ? 'text-amber-400' : i === 1 ? 'text-slate-300' : i === 2 ? 'text-amber-700' : 'text-white/20'}`}>
                          {player.rank}
                        </span>
                        <div>
                          <p className={`font-bold ${player.isMe ? 'text-white' : 'text-white/80'}`}>{player.name}</p>
                          <p className="text-[10px] text-white/40 uppercase tracking-widest">Level {player.level}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-amber-400">{player.points} XP</p>
                        <p className="text-[10px] text-white/20 uppercase tracking-widest">Points</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 p-4 bg-white/5 rounded-2xl border border-white/10 text-center">
                  <p className="text-xs text-white/40">Next Reward: <span className="text-amber-400 font-bold">Golden Wallet Skin</span> at 2000 XP</p>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AddExpenseModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSuccess={() => { fetchExpenses(); fetchBudget(); fetchProfile(); }}
      />
    </div>
  );
};
