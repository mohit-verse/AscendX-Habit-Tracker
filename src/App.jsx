import React, { useState, useMemo, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Sidebar } from './components/Sidebar';
import { supabase } from './utils/supabase';
import { Dashboard } from './components/Dashboard';
import { Analytics } from './components/Analytics';
import { HabitGrid } from './components/HabitGrid';
import { HabitManager } from './components/HabitManager';
import { Settings } from './components/Settings';
import { AdminPanel } from './components/AdminPanel';
import { Auth } from './components/Auth';
import { Community } from './components/Community';
import { Plus, ChevronLeft, ChevronRight, Calendar, ShieldAlert } from 'lucide-react';
import { format, addMonths, subMonths, subDays } from 'date-fns';
import { useHabit } from './context/HabitContext';

function App() {
  const [session, setSession] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState('dashboard'); // 'dashboard', 'analytics', 'settings', 'admin'

  const { currentMonth, setCurrentMonth, getDailyScore, isAdmin } = useHabit();

  // Tab Management & Role Routing
  useEffect(() => {
    if (isAdmin) {
      setCurrentTab('admin');
    } else if (currentTab === 'admin') {
      setCurrentTab('dashboard');
    }
  }, [isAdmin]);

  // Reset tab on new session
  useEffect(() => {
    if (session) setCurrentTab(isAdmin ? 'admin' : 'dashboard');
  }, [session]);

  const currentMonthDisplay = format(currentMonth, 'MMMM yyyy');

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  // Auth Synchronization
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Dynamic Performance & Insights Engine
  const { insights, momentum } = useMemo(() => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const todayScore = getDailyScore(todayStr);
    const yesterdayScore = getDailyScore(format(subDays(new Date(), 1), 'yyyy-MM-dd'));

    // 1. Momentum Calculation (Last 7 vs Prev 7)
    let sumL7 = 0; let sumP7 = 0;
    for (let k = 0; k < 7; k++) sumL7 += getDailyScore(format(subDays(new Date(), k), 'yyyy-MM-dd'));
    for (let k = 7; k < 14; k++) sumP7 += getDailyScore(format(subDays(new Date(), k), 'yyyy-MM-dd'));
    const avgL7 = sumL7 / 7;
    const avgP7 = sumP7 / 7;
    const mDelta = avgP7 === 0 ? (avgL7 > 0 ? 100 : 0) : Math.round(((avgL7 - avgP7) / avgP7) * 100);

    // 2. Insight Generation
    let res = [];
    if (todayScore >= 80) res.push({ title: "Exceptional Execution", desc: "You are crushing your execution metrics. Keep ascending.", color: "text-emerald-400", bg: "bg-emerald-500/10" });
    if (todayScore < 50 && yesterdayScore > 50) res.push({ title: "Momentum Warning", desc: "Your scores dropped compared to yesterday. Refocus required.", color: "text-amber-400", bg: "bg-amber-500/10" });
    if (res.length === 0) res.push({ title: "Consistency Phase", desc: "Your tracking metrics are stabilizing. Try adding a new critical habit.", color: "text-cyan-400", bg: "bg-cyan-500/10" });

    return { insights: res, momentum: mDelta };
  }, [getDailyScore]);

  if (!session) {
    return <Auth onSession={setSession} />;
  }

  return (
    <Layout
      currentTab={currentTab}
      setCurrentTab={setCurrentTab}
      onAddHabit={() => setIsModalOpen(true)}
      sidebar={<Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} isAdmin={isAdmin} />}
    >
      {/* Universal Desktop Header */}
      <div className="hidden md:flex items-center justify-between mb-4 shrink-0">
        <div>
          <h2 className="text-[26px] leading-tight font-bold tracking-tight text-neutral-100">
            {currentTab === 'dashboard' && 'Execution Dashboard'}
            {currentTab === 'analytics' && 'Advanced Analytics'}
            {currentTab === 'settings' && 'System Settings'}
            {currentTab === 'admin' && 'Admin Panel'}
          </h2>
        </div>

        <div className="flex items-center gap-4">
          {['dashboard', 'analytics'].includes(currentTab) && (
            <div className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 rounded-lg p-1 shadow-inner">
              <button onClick={handlePrevMonth} className="p-1.5 hover:bg-neutral-800 rounded-md transition-colors text-neutral-400 hover:text-neutral-200">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center justify-center gap-2 px-1 text-[13px] font-bold tracking-widest uppercase text-neutral-300 w-[120px]">
                {currentMonthDisplay}
              </div>
              <button onClick={handleNextMonth} className="p-1.5 hover:bg-neutral-800 rounded-md transition-colors text-neutral-400 hover:text-neutral-200">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-neutral-950 font-extrabold px-4 py-2 rounded-lg transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.5)] text-sm uppercase tracking-wider"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            Habit
          </button>
        </div>
      </div>

      {/* TABS CONTAINER: Needs strictly remaining height without scrolling body */}
      <div className="flex-1 flex flex-col min-h-0 relative">

        {/* User Content (Only if NOT admin) */}
        {!isAdmin && (
          <>
            {currentTab === 'dashboard' && (
              <div className="flex-1 min-h-0 flex flex-col gap-4 overflow-hidden">
                <div className="order-2 md:order-1 shrink-0">
                  <Dashboard />
                </div>
                <div className="order-1 md:order-2 flex-1 min-h-0 flex flex-col overflow-hidden">
                  <HabitGrid />
                </div>
              </div>
            )}

            {currentTab === 'analytics' && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full min-h-0">
                <div className="lg:col-span-3 flex flex-col min-h-0 h-full">
                  <div className="w-full flex-1 overflow-y-auto custom-scrollbar pr-2 min-h-0">
                    <Analytics />
                  </div>
                </div>

                <div className="hidden lg:flex flex-col gap-4 min-h-0 overflow-y-auto">
                  <div className="bg-neutral-900/40 border border-neutral-800/80 rounded-2xl p-5 backdrop-blur-xl shadow-2xl shrink-0">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <span className="text-[10px] grid place-items-center">🤖</span>
                      </div>
                      <h3 className="text-sm font-bold tracking-widest uppercase text-indigo-400">Smart Coach</h3>
                    </div>
                    <div className="space-y-3">
                      {insights.map((ins, i) => (
                        <div key={i} className={`p-4 rounded-xl ${ins.bg} border border-neutral-800/50`}>
                          <h4 className={`text-xs font-bold uppercase tracking-wider ${ins.color} mb-1.5`}>{ins.title}</h4>
                          <p className="text-xs text-neutral-300 leading-relaxed font-medium">{ins.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-neutral-900/40 border border-neutral-800/80 rounded-2xl p-5 backdrop-blur-xl shadow-2xl shrink-0 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Execution Velocity</p>
                      <p className={`text-xl font-bold mt-1 ${momentum >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {momentum >= 0 ? '+' : ''}{momentum}%
                      </p>
                    </div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${momentum >= 0 ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'}`}>
                      <div className={`w-2 h-2 rounded-full animate-ping ${momentum >= 0 ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentTab === 'community' && <Community />}
          </>
        )}

        {/* Admin Content */}
        {isAdmin && (currentTab === 'admin' || ['dashboard', 'analytics', 'community'].includes(currentTab)) && (
          <AdminPanel />
        )}

        {currentTab === 'settings' && <Settings />}

      </div>

      <HabitManager isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </Layout>
  );
}

export default App;
