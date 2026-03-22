import React, { useState } from 'react';
import { useHabit } from '../context/HabitContext';
import { supabase } from '../utils/supabase';
import { Users, ShieldAlert, Trash2, Trophy, Zap, Search, LogOut } from 'lucide-react';

export function AdminPanel() {
    const { allProfiles, setAllProfiles } = useHabit();
    const [search, setSearch] = useState('');
    const [deletingId, setDeletingId] = useState(null);

    const filteredProfiles = allProfiles.filter(p =>
        p.email?.toLowerCase().includes(search.toLowerCase()) ||
        p.username?.toLowerCase().includes(search.toLowerCase())
    );

    const removeUser = async (id) => {
        if (!window.confirm('Are you absolutely sure? This will delete the user profile. (Note: Auth deletion requires Service Role)')) return;

        setDeletingId(id);
        const { error } = await supabase.from('profiles').delete().eq('id', id);

        if (!error) {
            setAllProfiles(prev => prev.filter(p => p.id !== id));
            alert('Profile removed successfully. User can no longer log in if RLS is set.');
        } else {
            console.error(error);
            alert('Error removing user. Ensure you have the required RLS policies.');
        }
        setDeletingId(null);
    };

    return (
        <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto pb-12">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-neutral-900/50 border border-neutral-800 p-6 rounded-3xl backdrop-blur-xl">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <ShieldAlert className="w-5 h-5 text-amber-500" />
                        <h2 className="text-2xl font-black text-neutral-100 uppercase tracking-tight italic">Admin Control System</h2>
                    </div>
                    <p className="text-neutral-500 text-sm font-medium">Manage user base and monitor ecosystem performance.</p>
                </div>
                <div className="flex flex-col md:flex-row items-center gap-4">
                    <div className="relative w-full md:w-auto">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="bg-neutral-950 border border-neutral-800 rounded-xl py-2 pl-10 pr-4 text-sm text-neutral-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all w-full md:w-64"
                        />
                    </div>
                    <button
                        onClick={() => supabase.auth.signOut()}
                        className="flex items-center gap-2 px-4 py-2 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white text-xs font-bold rounded-xl transition-all border border-rose-500/20 shrink-0"
                    >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 gap-4">
                {filteredProfiles.map(profile => (
                    <div key={profile.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex items-center gap-4 group hover:border-neutral-700 transition-all shadow-lg hover:shadow-amber-500/5">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neutral-800 to-neutral-950 flex items-center justify-center border border-neutral-800 shrink-0">
                            {profile.avatar_url ? (
                                <img src={profile.avatar_url} alt="" className="w-full h-full rounded-xl object-cover" />
                            ) : (
                                <Users className="w-6 h-6 text-neutral-600" />
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <h3 className="font-bold text-neutral-100 truncate">{profile.username || 'Anonymous'}</h3>
                                <span className="text-[10px] font-black bg-neutral-800 text-neutral-400 px-1.5 py-0.5 rounded uppercase tracking-widest">Level {profile.level}</span>
                            </div>
                            <p className="text-xs text-neutral-500 truncate">{profile.email}</p>
                        </div>

                        <div className="hidden md:flex items-center gap-6 px-4">
                            <div className="flex flex-col items-center">
                                <div className="flex items-center gap-1 text-amber-400">
                                    <Trophy className="w-3 h-3" />
                                    <span className="text-sm font-black">{profile.total_xp}</span>
                                </div>
                                <span className="text-[8px] font-bold text-neutral-600 uppercase tracking-tighter text-center">Lifetime XP</span>
                            </div>
                            <div className="flex flex-col items-center">
                                <div className="flex items-center gap-1 text-cyan-400">
                                    <Zap className="w-3 h-3" />
                                    <span className="text-sm font-black">{profile.created_at ? new Date(profile.created_at).toLocaleDateString() : 'N/A'}</span>
                                </div>
                                <span className="text-[8px] font-bold text-neutral-600 uppercase tracking-tighter">Joined</span>
                            </div>
                        </div>

                        <button
                            onClick={() => removeUser(profile.id)}
                            disabled={deletingId === profile.id}
                            className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all group/btn disabled:opacity-50"
                        >
                            <Trash2 className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                        </button>
                    </div>
                ))}

                {filteredProfiles.length === 0 && (
                    <div className="text-center py-20 bg-neutral-900/30 rounded-3xl border border-neutral-800 border-dashed">
                        <Users className="w-12 h-12 text-neutral-700 mx-auto mb-4" />
                        <p className="text-neutral-500 font-medium">No users found matching your search.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
