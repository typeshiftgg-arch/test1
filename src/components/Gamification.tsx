import React from 'react';
import { motion } from 'motion/react';
import { GlassCard, NeonButton } from './UI';
import { Trophy, Star, Target, Zap, Users, ShieldCheck, Flame } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Gamification: React.FC = () => {
  const { user } = useAuth();

  const badges = [
    { id: 1, name: '7 Day Streak', icon: Flame, color: 'text-orange-500', unlocked: true },
    { id: 2, name: 'Budget Master', icon: ShieldCheck, color: 'text-emerald-500', unlocked: true },
    { id: 3, name: 'Savings Hero', icon: Star, color: 'text-amber-500', unlocked: false },
    { id: 4, name: 'Expense Pro', icon: Zap, color: 'text-indigo-500', unlocked: false },
  ];

  const challenges = [
    { id: 1, title: 'No-Spend Weekend', progress: 100, reward: '500 XP', status: 'Completed' },
    { id: 2, title: 'Reduce Food Spending by 10%', progress: 65, reward: '1200 XP', status: 'In Progress' },
    { id: 3, title: 'Save ₹5000 this month', progress: 30, reward: '2000 XP', status: 'In Progress' },
  ];

  const userXP = user?.points || 0;
  const nextLevelXP = 2500;
  const progress = Math.min((userXP / nextLevelXP) * 100, 100);

  return (
    <div className="space-y-12">
      {/* Level Progress */}
      <GlassCard className="relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Trophy size={120} />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-xl shadow-amber-500/20">
              <span className="text-4xl font-black">{user?.level || 1}</span>
            </div>
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tighter">Aether League</h2>
              <p className="text-white/40 font-mono text-sm">Next Tier: Wealth Architect ({nextLevelXP - userXP} XP needed)</p>
            </div>
          </div>
          
          <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden border border-white/10">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-amber-400 to-orange-500"
            />
          </div>
          <div className="flex justify-between mt-2 text-xs font-bold uppercase tracking-widest text-white/40">
            <span>{userXP} XP</span>
            <span>{nextLevelXP} XP</span>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Badges */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold flex items-center">
            <Star className="mr-2 text-amber-400" /> Unlocked Badges
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {badges.map((badge) => (
              <GlassCard key={badge.id} className={`text-center p-6 ${!badge.unlocked && 'opacity-30 grayscale'}`}>
                <badge.icon className={`mx-auto mb-4 ${badge.color}`} size={32} />
                <p className="text-xs font-bold uppercase tracking-tighter">{badge.name}</p>
              </GlassCard>
            ))}
          </div>

          <h3 className="text-xl font-bold flex items-center pt-4">
            <Target className="mr-2 text-rose-400" /> Active Challenges
          </h3>
          <div className="space-y-4">
            {challenges.map((challenge) => (
              <GlassCard key={challenge.id} className="flex items-center justify-between">
                <div className="flex-1 mr-8">
                  <div className="flex justify-between mb-2">
                    <h4 className="font-bold">{challenge.title}</h4>
                    <span className="text-xs font-bold text-emerald-400 uppercase">{challenge.reward}</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${challenge.progress}%` }}
                      className="h-full bg-emerald-500"
                    />
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-black uppercase tracking-widest ${challenge.status === 'Completed' ? 'text-emerald-400' : 'text-white/40'}`}>
                    {challenge.status}
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Leaderboard */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center">
            <Users className="mr-2 text-indigo-400" /> Global Leaderboard
          </h3>
          <GlassCard className="p-0 overflow-hidden">
            {[
              { rank: 1, name: 'Alex Rivera', xp: '15,420', avatar: 'AR' },
              { rank: 2, name: 'Sarah Chen', xp: '12,850', avatar: 'SC' },
              { rank: 3, name: 'Marcus Vogt', xp: '11,200', avatar: 'MV' },
              { rank: 4, name: user?.name || 'You', xp: '1,250', avatar: 'U', isMe: true },
              { rank: 5, name: 'Elena Petrova', xp: '950', avatar: 'EP' },
            ].map((player) => (
              <div key={player.rank} className={`flex items-center justify-between p-4 border-b border-white/5 ${player.isMe ? 'bg-emerald-500/10' : ''}`}>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-white/20 w-4">{player.rank}</span>
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold">
                    {player.avatar}
                  </div>
                  <span className={`text-sm font-bold ${player.isMe ? 'text-emerald-400' : ''}`}>{player.name}</span>
                </div>
                <span className="text-xs font-mono font-bold">{player.xp} XP</span>
              </div>
            ))}
            <div className="p-4 text-center">
              <button className="text-xs font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors">View Full Rankings</button>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
