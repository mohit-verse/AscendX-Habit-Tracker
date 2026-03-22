import React, { useMemo } from 'react';
import { useHabit } from '../context/HabitContext';
import { format, subDays } from 'date-fns';
import { Flame, Trophy, TrendingUp } from 'lucide-react';
import { CircularProgress } from './CircularProgress';

export function Dashboard() {
    const { getDailyScore, logs, habits } = useHabit();

    const today = new Date();
    const todayStr = format(today, 'yyyy-MM-dd');
    const dailyScore = getDailyScore(todayStr);

    // Calculate real Weekly Average (last 7 days from today)
    const weeklyScore = useMemo(() => {
        let sum = 0;
        for (let i = 0; i < 7; i++) {
            const dStr = format(subDays(today, i), 'yyyy-MM-dd');
            sum += getDailyScore(dStr);
        }
        return Math.round(sum / 7);
    }, [getDailyScore, today]);

    // Calculate current streak (consecutive days with score > 0 backwards from today or yesterday)
    const currentStreak = useMemo(() => {
        let streak = 0;
        let i = 0;
        // if today score is 0, we still check if yesterday was > 0 to not break streak mid-day
        if (getDailyScore(todayStr) === 0) i = 1;

        while (true) {
            const dStr = format(subDays(today, i), 'yyyy-MM-dd');
            if (getDailyScore(dStr) > 0) {
                streak++;
                i++;
            } else {
                break;
            }
        }
        return streak;
    }, [getDailyScore, today, todayStr]);

    // Calculate total habits completed ever
    const totalCompleted = useMemo(() => {
        let total = 0;
        Object.values(logs).forEach(dayLog => {
            habits.forEach(h => {
                const val = dayLog[h.id];
                if (h.type === 'boolean' && val) total++;
                if (h.type === 'numeric' && val >= h.target) total++;
            });
        });
        return total;
    }, [logs, habits]);

    return (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            <div className="hidden md:flex col-span-2 md:col-span-1 p-6 rounded-2xl bg-neutral-900 border border-neutral-800 flex-col items-center justify-center relative overflow-hidden group shadow-lg">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 group-hover:from-emerald-500/10 group-hover:to-cyan-500/10 transition-colors" />
                <h3 className="text-sm font-bold text-neutral-400 mb-4 z-10 tracking-widest uppercase">Today's Execution</h3>
                <div className="z-10 transform hover:scale-105 transition-transform duration-500">
                    <CircularProgress progress={dailyScore} size={110} strokeWidth={8} />
                </div>
            </div>

            <StatCard
                title="7-Day Average"
                value={`${weeklyScore}%`}
                icon={TrendingUp}
                color="text-cyan-400"
                hiddenMobile
            />

            <StatCard
                title="Current Streak"
                value={`${currentStreak} Days`}
                icon={Flame}
                color="text-orange-400"
                hiddenMobile
            />

            <StatCard
                title="Lifetime Completions"
                value={totalCompleted}
                icon={Trophy}
                color="text-yellow-400"
                hiddenMobile
            />
        </section>
    );
}

function StatCard({ title, value, icon: Icon, color, hiddenMobile }) {
    return (
        <div className={`p-6 rounded-2xl bg-neutral-900 border border-neutral-800 relative overflow-hidden group shadow-lg transition-colors hover:bg-neutral-800/80 ${hiddenMobile ? 'hidden md:flex flex-col justify-center' : 'flex flex-col justify-center'}`}>
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Icon className={`w-24 h-24 ${color}`} />
            </div>
            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-neutral-950/50 border border-neutral-800">
                        <Icon className={`w-5 h-5 ${color}`} />
                    </div>
                    <h3 className="text-[13px] font-bold tracking-widest uppercase text-neutral-500">{title}</h3>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-neutral-50">{value}</span>
                </div>
            </div>
        </div>
    );
}
