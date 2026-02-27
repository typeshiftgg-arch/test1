import React from 'react';
import { useTranslation } from 'react-i18next';
import { GlassCard, NeonButton } from './UI';
import { Globe, DollarSign, Bell, Shield, User, Moon, Smartphone } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Settings: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, token, logout, updateUser } = useAuth();

  const changeLanguage = async (lng: string) => {
    i18n.changeLanguage(lng);
    await fetch('/api/user/profile', {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ language: lng })
    });
    updateUser({ language: lng });
  };

  const changeCurrency = async (curr: string) => {
    await fetch('/api/user/profile', {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ currency: curr })
    });
    updateUser({ currency: curr });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile */}
        <GlassCard className="md:col-span-2 flex items-center gap-6">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-emerald-400 to-indigo-400 flex items-center justify-center text-4xl font-black shadow-2xl shadow-emerald-500/20">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tighter">{user?.name}</h2>
            <p className="text-white/40 font-mono">{user?.email}</p>
            <div className="mt-4 flex gap-2">
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-bold uppercase tracking-widest">Premium Member</span>
              <span className="px-3 py-1 bg-white/5 text-white/40 rounded-full text-xs font-bold uppercase tracking-widest">Joined Feb 2026</span>
            </div>
          </div>
        </GlassCard>

        {/* Preferences */}
        <GlassCard>
          <h3 className="text-xl font-bold mb-6 flex items-center">
            <Globe className="mr-2 text-indigo-400" /> Localization
          </h3>
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-3">Language</label>
              <div className="grid grid-cols-2 gap-2">
                {['en', 'hi', 'es', 'fr', 'de'].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => changeLanguage(lang)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-tighter transition-all ${
                      i18n.language === lang ? 'bg-emerald-500 text-white' : 'bg-white/5 text-white/40 hover:bg-white/10'
                    }`}
                  >
                    {lang === 'en' ? 'English' : lang === 'hi' ? 'Hindi' : lang.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-3">Currency</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-emerald-500/50 outline-none"
                value={user?.currency || 'USD'}
                onChange={(e) => changeCurrency(e.target.value)}
              >
                {['USD', 'INR', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'SGD'].map(curr => (
                  <option key={curr} value={curr} className="bg-[#1a1a1a]">{curr}</option>
                ))}
              </select>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="text-xl font-bold mb-6 flex items-center">
            <Bell className="mr-2 text-rose-400" /> Notifications
          </h3>
          <div className="space-y-4">
            {[
              { label: 'Push Notifications', active: true },
              { label: 'Email Reports', active: false },
              { label: 'Budget Alerts', active: true },
              { label: 'AI Insights', active: true },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-sm font-medium text-white/60">{item.label}</span>
                <div className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${item.active ? 'bg-emerald-500' : 'bg-white/10'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${item.active ? 'right-1' : 'left-1'}`} />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Security & System */}
        <GlassCard>
          <h3 className="text-xl font-bold mb-6 flex items-center">
            <Shield className="mr-2 text-amber-400" /> Security
          </h3>
          <div className="space-y-4">
            <button className="w-full text-left px-4 py-3 bg-white/5 rounded-xl text-sm font-bold hover:bg-white/10 transition-colors flex justify-between items-center">
              Change Password <Smartphone size={16} className="text-white/20" />
            </button>
            <button className="w-full text-left px-4 py-3 bg-white/5 rounded-xl text-sm font-bold hover:bg-white/10 transition-colors flex justify-between items-center">
              Two-Factor Auth <Shield size={16} className="text-white/20" />
            </button>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold mb-6 flex items-center">
              <Moon className="mr-2 text-indigo-400" /> System
            </h3>
            <p className="text-sm text-white/40 mb-6">Aether Finance v1.0.4-beta. Futuristic build 2026.02.26.</p>
          </div>
          <NeonButton variant="danger" onClick={logout} className="w-full">
            Sign Out
          </NeonButton>
        </GlassCard>
      </div>
    </div>
  );
};
