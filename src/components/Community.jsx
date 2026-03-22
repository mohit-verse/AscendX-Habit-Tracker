import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { Trophy, Users, Star, TrendingUp, Loader2 } from 'lucide-react';

export function Community() {
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            setLoading(true);
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .order('total_xp', { ascending: false })
                .limit(20);

            if (data) {
                // Filter out System Admin from public leaderboard
                const filtered = data.filter(p => p.email !== 'system.admin@ascendx.ai');
                setProfiles(filtered);
            }
            setLoading(false);
        };

        fetchLeaderboard();
    }, []);

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full gap-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 shrink-0">
                <div className="bg-neutral-900/40 border border-neutral-800/80 rounded-2xl p-5 backdrop-blur-xl shadow-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                        <Trophy className="text-amber-400 w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Global Ranking</p>
                        <p className="text-xl font-black text-neutral-100 italic">TOP 1%</p>
                    </div>
                </div>
                <div className="bg-neutral-900/40 border border-neutral-800/80 rounded-2xl p-5 backdrop-blur-xl shadow-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                        <Users className="text-cyan-400 w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Active Members</p>
                        <p className="text-xl font-black text-neutral-100 italic">{profiles.length}+ Members</p>
                    </div>
                </div>
                <div className="bg-neutral-900/40 border border-neutral-800/80 rounded-2xl p-5 backdrop-blur-xl shadow-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                        <TrendingUp className="text-emerald-400 w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Global Momentum</p>
                        <p className="text-xl font-black text-neutral-100 italic">Ascending</p>
                    </div>
                </div>
                <div className="bg-neutral-900/40 border border-neutral-800/80 rounded-2xl p-5 backdrop-blur-xl shadow-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center border border-rose-500/20">
                        <Star className="text-rose-400 w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Season</p>
                        <p className="text-xl font-black text-neutral-100 italic">01: GENESIS</p>
                    </div>
                </div>
            </div>

            <div className="hidden md:grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1 min-h-0">
                <div className="xl:col-span-2 bg-neutral-900/40 border border-neutral-800/80 rounded-2xl overflow-hidden backdrop-blur-xl shadow-2xl flex flex-col min-h-0">
                    <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
                        <h3 className="font-bold text-neutral-100 flex items-center gap-2 uppercase tracking-widest">
                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                            Ascension Leaderboard
                        </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-[10px] font-black text-neutral-600 uppercase tracking-[0.2em] border-b border-neutral-800">
                                    <th className="pb-4 pt-0">Rank</th>
                                    <th className="pb-4 pt-0">Operator</th>
                                    <th className="pb-4 pt-0">Level</th>
                                    <th className="pb-4 pt-0 text-right">Total XP</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-800/30">
                                {profiles.map((profile, idx) => (
                                    <tr key={profile.id} className="group hover:bg-neutral-800/20 transition-colors">
                                        <td className="py-4">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${idx === 0 ? 'bg-amber-500 text-neutral-950' : idx === 1 ? 'bg-neutral-300 text-neutral-950' : idx === 2 ? 'bg-orange-600 text-neutral-950' : 'bg-neutral-800 text-neutral-400'}`}>
                                                {idx + 1}
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <div className="flex items-center gap-3 text-left">
                                                <div className="w-10 h-10 rounded-xl bg-neutral-800 border border-neutral-700 overflow-hidden flex items-center justify-center text-lg shadow-inner">
                                                    {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" /> : '👤'}
                                                </div>
                                                <span className="font-bold text-neutral-200 group-hover:text-emerald-400 transition-colors uppercase tracking-wider text-sm">{profile.username || profile.email?.split('@')[0]}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 font-black text-neutral-400 text-xs">
                                            LVL {profile.level || 1}
                                        </td>
                                        <td className="py-4 text-right">
                                            <span className="font-mono font-bold text-cyan-400">{profile.total_xp?.toLocaleString() || 0} XP</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="space-y-6 flex flex-col min-h-0">
                    <div className="bg-neutral-900/40 border border-neutral-800/80 rounded-2xl p-6 backdrop-blur-xl shadow-2xl flex-1 flex flex-col min-h-0">
                        <h3 className="text-xs font-black text-neutral-500 uppercase tracking-[0.2em] mb-4">Trending Circles</h3>
                        <div className="space-y-4 overflow-y-auto custom-scrollbar pr-2">
                            {[
                                { name: 'Deep Work Elitists', members: 124, icon: '⚡' },
                                { name: '5AM Club Delta', members: 89, icon: '🌅' },
                                { name: 'Stoic Protocol', members: 210, icon: '🏛️' },
                                { name: 'Code & Coffee', members: 56, icon: '☕' },
                                { name: 'Iron Discipline', members: 342, icon: '🏋️' }
                            ].map((circle, i) => (
                                <div key={i} className="group p-4 rounded-2xl bg-neutral-950/50 border border-neutral-800/50 hover:border-emerald-500/30 transition-all cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                                            {circle.icon}
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-sm font-bold text-neutral-200 group-hover:text-emerald-400 transition-colors uppercase tracking-wider">{circle.name}</h4>
                                            <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">{circle.members} Operatives</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
