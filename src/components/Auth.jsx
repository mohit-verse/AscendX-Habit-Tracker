import React, { useState, useEffect } from 'react';
import { supabase, supabaseAdmin } from '../utils/supabase';
import { Flame, ArrowRight, Loader2, Check, Zap } from 'lucide-react';
import { habitColors } from '../utils/colors';
import { format } from 'date-fns';

export function Auth({ onSession }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isLogin, setIsLogin] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) onSession(session);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            onSession(session);
        });

        return () => subscription.unsubscribe();
    }, [onSession]);

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (isLogin) {
            const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
            if (signInError) setError(signInError.message);
        } else {
            // REGISTER Pathway with BYPASS
            if (supabaseAdmin) {
                // Use Admin API to create confirmed user
                const { data: adminData, error: adminError } = await supabaseAdmin.auth.admin.createUser({
                    email,
                    password,
                    email_confirm: true
                });

                if (adminError) {
                    setError(adminError.message);
                } else {
                    // Automatically sign in after admin creation
                    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
                    if (signInError) setError(signInError.message);
                }
            } else {
                // Fallback to standard signup (will trigger email)
                const { error: signUpError } = await supabase.auth.signUp({ email, password });
                if (signUpError) setError(signUpError.message);
                else setError("Registration successful! Check your email (Bypass skipped: Key missing).");
            }
        }

        setLoading(false);
    };

    return (
        <div className="min-h-screen w-full bg-neutral-950 flex flex-col md:flex-row items-center justify-center p-4 selection:bg-emerald-500/30 overflow-y-auto relative py-12 md:py-4">
            {/* Background Orbs */}
            <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="flex flex-col lg:flex-row gap-8 items-center justify-center w-full max-w-6xl relative z-10">
                {/* Left Side: Login Form */}
                <div className="w-full max-w-md bg-neutral-900/40 border border-neutral-800 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl">
                    <div className="flex flex-col items-center justify-center mb-8">
                        <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(16,185,129,0.3)] border border-neutral-950/50">
                            <Flame className="text-neutral-950 w-7 h-7 stroke-[2.5]" />
                        </div>
                        <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 tracking-tight italic uppercase">
                            AscendX
                        </h1>
                        <p className="text-neutral-400 text-sm font-medium mt-2 text-center">
                            {isLogin ? 'Authenticate to resume your tracking protocols.' : 'Initialize your execution sequence.'}
                        </p>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-bold tracking-widest uppercase text-neutral-500 mb-1.5 ml-1">Transmission Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-700 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all font-medium"
                                placeholder="operator@ascend.io"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold tracking-widest uppercase text-neutral-500 mb-1.5 ml-1">Cryptographic Key</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-700 outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all font-medium"
                                placeholder="••••••••••••"
                                required
                            />
                        </div>

                        {error && (
                            <div className={`p-3 rounded-xl border text-xs font-bold ${error.includes('successful') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-neutral-950 font-black px-4 py-3.5 rounded-xl transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] uppercase tracking-wider flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                <>
                                    {isLogin ? 'Initiate Session' : 'Register Operator'}
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <button
                            type="button"
                            onClick={() => { setIsLogin(!isLogin); setError(null); }}
                            className="text-neutral-500 hover:text-neutral-300 text-xs font-bold tracking-wider uppercase transition-colors"
                        >
                            {isLogin ? "No access key? Acquire one here." : "Return to login vector."}
                        </button>
                    </div>
                </div>

                {/* Right Side / Mobile Bottom: Today's Quick Check (ONLY on Mobile) */}
                <MobileQuickHabits />
            </div>
        </div>
    );
}

function MobileQuickHabits() {
    const [cache, setCache] = useState(null);

    useEffect(() => {
        const stored = localStorage.getItem('ascendx_today_cache');
        if (stored) {
            setCache(JSON.parse(stored));
        }
    }, []);

    const toggleLocal = (habitId) => {
        if (!cache) return;
        const newLogs = { ...cache.todayLogs, [habitId]: !cache.todayLogs[habitId] };
        const newCache = { ...cache, todayLogs: newLogs };
        setCache(newCache);
        localStorage.setItem('ascendx_today_cache', JSON.stringify(newCache));
    };

    if (!cache || cache.habits.length === 0) return null;

    return (
        <div className="md:hidden w-full max-w-md mt-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="bg-neutral-900/40 border border-neutral-800/80 backdrop-blur-2xl rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h3 className="text-xs font-black tracking-[0.2em] text-emerald-400 uppercase">Today's Protocols</h3>
                        <p className="text-[10px] text-neutral-500 font-bold uppercase mt-1">Quick-log will sync upon login</p>
                    </div>
                    <Zap className="w-4 h-4 text-emerald-500" />
                </div>

                <div className="space-y-3">
                    {cache.habits.slice(0, 5).map(h => {
                        const isCompleted = cache.todayLogs[h.id];
                        const c = habitColors[h.color || 'emerald'];
                        return (
                            <div key={h.id} className="flex items-center justify-between bg-neutral-950/50 border border-neutral-800/50 p-3 rounded-2xl group transition-all active:scale-[0.98]">
                                <div className="flex items-center gap-3">
                                    <div className={`w-1.5 h-1.5 rounded-full ${c.bg}`} />
                                    <span className={`text-sm font-bold uppercase tracking-wide ${isCompleted ? 'text-neutral-550' : 'text-neutral-300'}`}>
                                        {h.name}
                                    </span>
                                </div>
                                <button
                                    onClick={() => toggleLocal(h.id)}
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isCompleted ? `${c.bg} ${c.shadow} text-neutral-950` : 'bg-neutral-800 text-neutral-600'}`}
                                >
                                    <Check className={`w-5 h-5 ${isCompleted ? 'stroke-[4]' : 'stroke-[2]'}`} />
                                </button>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-5 p-3 rounded-xl bg-orange-500/5 border border-orange-500/10 text-center">
                    <p className="text-[9px] font-bold text-orange-400 uppercase tracking-widest">
                        Check your habits first, then initiate session.
                    </p>
                </div>
            </div>
        </div>
    );
}
