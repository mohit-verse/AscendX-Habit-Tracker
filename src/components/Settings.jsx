import React, { useState, useMemo } from 'react';
import { useHabit } from '../context/HabitContext';
import { supabase } from '../utils/supabase';
import { LogOut, User, ChevronUp, ChevronDown, Trash2, Edit2 } from 'lucide-react';
import { HabitManager } from './HabitManager';

export function Settings() {
    const { habits, deleteHabit, reorderHabits, user, isAdmin } = useHabit();
    const [editingHabit, setEditingHabit] = useState(null);

    const moveHabit = (index, direction) => {
        const newHabits = [...habits];
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= habits.length) return;

        const [movedHabit] = newHabits.splice(index, 1);
        newHabits.splice(targetIndex, 0, movedHabit);
        reorderHabits(newHabits);
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
    };

    return (
        <div className="flex-1 flex flex-col h-full bg-neutral-900/30 border border-neutral-800/80 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl">
            <div className="p-6 border-b border-neutral-800 flex justify-between items-center shrink-0">
                <div>
                    <h2 className="text-xl font-bold text-neutral-100">System Preferences</h2>
                    <p className="text-sm text-neutral-400 mt-1">Manage core application settings and data.</p>
                </div>
                <div className="flex items-center gap-4">
                    {!isAdmin && (
                        <div className="hidden md:flex flex-col items-end">
                            <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Active Operator</span>
                            <span className="text-xs font-bold text-emerald-400">{user?.email}</span>
                        </div>
                    )}
                    <button
                        onClick={handleSignOut}
                        className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-rose-400 text-xs font-bold rounded-xl transition-all border border-neutral-700"
                    >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">

                <section>
                    <h3 className="text-sm font-bold text-neutral-200 tracking-widest uppercase mb-4 text-emerald-400">Manage Habits</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {habits.length === 0 && <p className="text-neutral-500 text-sm">No active habits.</p>}
                        {habits.map((h, index) => (
                            <div key={h.id} className="p-4 bg-neutral-950 border border-neutral-800 rounded-xl flex items-center justify-between group hover:border-neutral-700 transition-all shadow-sm hover:shadow-md">
                                <div className="flex items-center gap-4">
                                    <div className="flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => moveHabit(index, -1)}
                                            disabled={index === 0}
                                            title="Move Up"
                                            className="p-1 hover:bg-neutral-800 rounded text-neutral-500 hover:text-emerald-400 disabled:opacity-10 transition-colors"
                                        >
                                            <ChevronUp className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => moveHabit(index, 1)}
                                            disabled={index === habits.length - 1}
                                            title="Move Down"
                                            className="p-1 hover:bg-neutral-800 rounded text-neutral-500 hover:text-emerald-400 disabled:opacity-10 transition-colors"
                                        >
                                            <ChevronDown className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-neutral-200 group-hover:text-emerald-400 transition-colors">{h.name}</h4>
                                        <p className="text-[10px] text-neutral-500 mt-1 uppercase tracking-widest font-bold font-mono">
                                            W: <span className="text-neutral-300">{h.weight}</span> | T: <span className="text-neutral-300">{h.type}</span> | F: <span className="text-neutral-300">{h.frequency}</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => setEditingHabit(h)}
                                        className="p-2 text-neutral-500 hover:text-cyan-500 hover:bg-cyan-500/10 rounded-lg transition-all"
                                        title="Edit Protocol"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => { if (window.confirm(`Delete "${h.name}"?`)) deleteHabit(h.id); }}
                                        className="p-2 text-neutral-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                                        title="Delete Protocol"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section>
                    <h3 className="text-sm font-bold text-neutral-200 tracking-widest uppercase mb-4 text-cyan-400">Data & Export</h3>
                    <div className="flex gap-4">
                        <button
                            onClick={() => alert('Data compiled for export. (Feature Simulation)')}
                            className="px-5 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-100 text-sm font-bold rounded-xl transition-colors border border-neutral-700"
                        >
                            Export JSON Data
                        </button>
                        <button
                            onClick={() => { if (window.confirm('Wipe all data?')) alert('Data wiped. (Simulation)') }}
                            className="px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-sm font-bold rounded-xl transition-colors border border-red-500/20"
                        >
                            Nuclear Reset
                        </button>
                    </div>
                </section>

            </div>
            <HabitManager isOpen={!!editingHabit} onClose={() => setEditingHabit(null)} editHabit={editingHabit} />
        </div>
    );
}
