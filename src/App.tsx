import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from './contexts/AuthContext';
import { Dashboard } from './components/Dashboard';
import { Expenses } from './components/Expenses';
import { FixedExpenses } from './components/FixedExpenses';
import { Analytics } from './components/Analytics';
import { Gamification } from './components/Gamification';
import { Settings } from './components/Settings';
import { AddExpenseModal } from './components/AddExpenseModal';
import { GlassCard, NeonButton } from './components/UI';
import { 
  LayoutDashboard, 
  Receipt, 
  Calendar,
  BarChart3, 
  Settings as SettingsIcon,
  Trophy,
  LogOut,
  User as UserIcon,
  Bell,
  Plus
} from 'lucide-react';
import './i18n';

const App: React.FC = () => {
  const { user, token, login, logout, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    });
    const data = await res.json();
    if (data.token) {
      login(data.token, data.user);
    } else {
      alert(data.error);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#050505] flex items-center justify-center text-white">Loading...</div>;

  if (!token) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6 font-sans">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/20 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/20 blur-[120px] rounded-full" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md relative z-10"
        >
          <div className="text-center mb-12">
            <h1 className="text-6xl font-black tracking-tighter mb-2 bg-gradient-to-r from-emerald-400 to-indigo-400 bg-clip-text text-transparent">
              AETHER
            </h1>
            <p className="text-white/40 font-medium tracking-widest uppercase text-xs">Futuristic Finance Architect</p>
          </div>

          <GlassCard className="p-8">
            <h2 className="text-2xl font-bold mb-6 text-center">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
            <form onSubmit={handleAuth} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-xs font-semibold text-white/40 uppercase mb-2 ml-1">Full Name</label>
                  <input 
                    type="text" 
                    placeholder="John Doe"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:border-emerald-500/50 transition-colors"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-white/40 uppercase mb-2 ml-1">Email Address</label>
                <input 
                  type="email" 
                  placeholder="name@example.com"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:border-emerald-500/50 transition-colors"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/40 uppercase mb-2 ml-1">Password</label>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:border-emerald-500/50 transition-colors"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <NeonButton className="w-full mt-4 py-4">
                {isLogin ? 'Sign In' : 'Get Started'}
              </NeonButton>
            </form>
            <p className="mt-6 text-center text-white/40 text-sm">
              {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
              <button 
                onClick={() => setIsLogin(!isLogin)}
                className="text-emerald-400 font-semibold hover:underline"
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </GlassCard>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-emerald-500/30">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-emerald-500/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-500/10 blur-[150px] rounded-full" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-rose-500/5 blur-[120px] rounded-full" />
      </div>

      {/* Sidebar */}
      <aside className="fixed bottom-0 left-0 right-0 h-20 md:h-auto md:left-0 md:top-0 md:bottom-0 md:w-24 bg-white/5 backdrop-blur-2xl border-t md:border-t-0 md:border-r border-white/10 flex flex-row md:flex-col items-center justify-around md:justify-start md:py-8 z-50">
        <div className="hidden md:block mb-12">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-indigo-400 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <span className="text-2xl font-black">A</span>
          </div>
        </div>
        
        <nav className="flex flex-row md:flex-col items-center justify-around w-full md:w-auto md:flex-1 space-y-0 md:space-y-8">
          {[
            { id: 'dashboard', icon: LayoutDashboard },
            { id: 'expenses', icon: Receipt },
            { id: 'fixed', icon: Calendar },
            { id: 'analytics', icon: BarChart3 },
            { id: 'gamification', icon: Trophy },
            { id: 'settings', icon: SettingsIcon },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`p-3 md:p-4 rounded-xl md:rounded-2xl transition-all duration-300 relative group ${
                activeTab === item.id ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/40' : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon size={20} className="md:w-6 md:h-6" />
              {activeTab === item.id && (
                <motion.div layoutId="nav-active" className="hidden md:block absolute left-0 w-1 h-8 bg-white rounded-r-full" />
              )}
              <span className="hidden md:block absolute left-full ml-4 px-2 py-1 bg-white text-black text-xs font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none uppercase tracking-widest">
                {item.id}
              </span>
            </button>
          ))}
        </nav>

        <button 
          onClick={logout}
          className="hidden md:flex p-4 rounded-2xl text-white/40 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
        >
          <LogOut size={24} />
        </button>
      </aside>

      {/* Main Content */}
      <main className="pb-20 md:pb-0 md:pl-24 min-h-screen relative z-10">
        {/* Top Header */}
        <header className="h-20 md:h-24 px-6 md:px-12 flex items-center justify-between border-b border-white/5 sticky top-0 bg-[#050505]/80 backdrop-blur-md z-40">
          <div>
            <h1 className="text-xl md:text-2xl font-bold capitalize">{activeTab}</h1>
            <p className="hidden sm:block text-white/40 text-sm">Welcome back, {user?.name}</p>
          </div>
          
          <div className="flex items-center space-x-4 md:space-x-6">
            <NeonButton 
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center px-3 md:px-4 py-2 text-xs md:text-sm"
            >
              <Plus size={16} className="md:mr-2" /> 
              <span className="hidden sm:inline">Quick Add</span>
            </NeonButton>
            <button className="relative p-2 text-white/40 hover:text-white transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#050505]" />
            </button>
            <div className="flex items-center space-x-3 bg-white/5 rounded-full pl-2 pr-4 py-1.5 border border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-indigo-400 flex items-center justify-center text-xs font-bold">
                {user?.name?.charAt(0)}
              </div>
              <span className="hidden sm:block text-sm font-medium">{user?.name}</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 md:p-12 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeTab}-${refreshKey}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'dashboard' && <Dashboard key={refreshKey} onNavigate={setActiveTab} />}
              {activeTab === 'expenses' && <Expenses key={refreshKey} />}
              {activeTab === 'fixed' && <FixedExpenses key={refreshKey} />}
              {activeTab === 'analytics' && <Analytics key={refreshKey} />}
              {activeTab === 'gamification' && <Gamification key={refreshKey} />}
              {activeTab === 'settings' && <Settings key={refreshKey} />}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      <AddExpenseModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSuccess={() => setRefreshKey(prev => prev + 1)}
      />
    </div>
  );
};

export default App;
