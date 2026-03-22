import React, { useMemo } from 'react';
import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
    BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
    PieChart, Pie, Cell
} from 'recharts';
import { format, eachDayOfInterval, startOfMonth, endOfMonth, isAfter, subDays, subWeeks, parseISO, getDay, differenceInDays } from 'date-fns';
import { useHabit } from '../context/HabitContext';
import { habitColors } from '../utils/colors';

const PIE_COLORS = ['#34d399', '#f59e0b', '#ef4444']; // emerald, amber, rose

export function Analytics() {
    const { currentMonth, getDailyScore, logs, habits } = useHabit();

    // 1. Performance Trend (Faded Curve)
    const areaData = useMemo(() => {
        const today = new Date();
        return eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) })
            .map(date => {
                const isFutureDate = isAfter(date, today);
                return {
                    date: format(date, 'MMM dd'),
                    score: isFutureDate ? null : getDailyScore(format(date, 'yyyy-MM-dd'))
                };
            }).filter(d => d.score !== null);
    }, [currentMonth, getDailyScore]);

    // 2. Heatmap Data (Last 90 Days)
    const heatmapDays = useMemo(() => {
        return Array.from({ length: 90 }).map((_, i) => {
            const d = subDays(new Date(), 89 - i);
            const score = getDailyScore(format(d, 'yyyy-MM-dd'));
            return { dateStr: format(d, 'yyyy-MM-dd'), score };
        });
    }, [getDailyScore]);

    // Massive Data Crunching for the 10 New Modules
    const {
        radarData, barData, pieData,
        bestDay, worstDay, flawlessCount, flawlessPercent,
        currentStreak, bestStreak,
        habitMVP, habitBottleneck,
        momentumDelta, level, xpProgress, loggedDays
    } = useMemo(() => {
        if (habits.length === 0) return {};

        // Generate historic array of all logged days (up to 365 days max for sanity)
        const allDays = Array.from({ length: 365 }).map((_, i) => {
            const d = subDays(new Date(), i);
            const dStr = format(d, 'yyyy-MM-dd');
            return { date: d, dateStr: dStr, score: getDailyScore(dStr), dayOfWeek: getDay(d) };
        }).reverse(); // chronological

        // Feature 10: Ascension RPG System
        // XP is sum of all scores. Every 1000 XP = 1 Level
        let totalXP = 0;
        allDays.forEach(d => totalXP += d.score);
        const calculatedLevel = Math.floor(totalXP / 1000) + 1;
        const currentXP = totalXP % 1000;
        const progressXP = (currentXP / 1000) * 100;

        // Feature 1: Habit Balance Radar + MVP/Bottleneck
        // For each habit, what is the lifetime completion %?
        let habitStats = habits.map(h => ({ ...h, possible: 0, actual: 0 }));

        Object.keys(logs).forEach(dateStr => {
            const dayLog = logs[dateStr];
            habitStats.forEach(hs => {
                const val = dayLog[hs.id];
                hs.possible += hs.weight;
                if (hs.type === 'boolean' && val) hs.actual += hs.weight;
                if (hs.type === 'numeric' && val !== undefined) {
                    hs.actual += hs.weight * Math.min((val / hs.target), 1);
                }
            });
        });

        const parsedRadarData = habitStats.map(hs => ({
            subject: hs.name,
            A: hs.possible === 0 ? 0 : Math.round((hs.actual / hs.possible) * 100),
            fullMark: 100,
            actual: hs.actual,
            possible: hs.possible,
            color: hs.color || '#10b981'
        }));

        // Find MVP and Bottleneck
        const sortedHabits = [...parsedRadarData].sort((a, b) => b.A - a.A);
        const calculatedMVP = sortedHabits[0];
        const calculatedBottleneck = sortedHabits[sortedHabits.length - 1];

        // Feature 2: Macro Weekly Velocity
        // Average score per week for last 8 weeks
        const calculatedBarData = Array.from({ length: 8 }).map((_, i) => {
            const targetWeekEnd = subWeeks(new Date(), 7 - i);
            let sum = 0; let count = 0;
            for (let j = 0; j < 7; j++) {
                sum += getDailyScore(format(subDays(targetWeekEnd, j), 'yyyy-MM-dd'));
                count++;
            }
            return { name: `W${8 - i}`, score: Math.round(sum / count) };
        });

        // Feature 3: Day-of-Week Analyzer
        const dowSums = [0, 0, 0, 0, 0, 0, 0]; // Sun-Sat
        const dowCounts = [0, 0, 0, 0, 0, 0, 0];
        allDays.forEach(d => {
            if (logs[d.dateStr]) { // Only count if there's *any* log
                dowSums[d.dayOfWeek] += d.score;
                dowCounts[d.dayOfWeek]++;
            }
        });

        const dowAverages = dowSums.map((sum, i) => dowCounts[i] === 0 ? 0 : Math.round(sum / dowCounts[i]));
        const daysArr = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        let bDay = { name: '-', score: -1 };
        let wDay = { name: '-', score: 101 };

        dowAverages.forEach((avg, i) => {
            if (dowCounts[i] > 0) {
                if (avg > bDay.score) bDay = { name: daysArr[i], score: avg };
                if (avg < wDay.score) wDay = { name: daysArr[i], score: avg };
            }
        });

        // Feature 4 & 5: Distribution & Flawless
        let flawless = 0;
        let dist = { perfect: 0, good: 0, bad: 0 };
        let totalLoggedDays = 0;

        allDays.forEach(d => {
            if (logs[d.dateStr]) {
                totalLoggedDays++;
                if (d.score === 100) { flawless++; dist.perfect++; }
                else if (d.score >= 50) dist.good++;
                else dist.bad++;
            }
        });

        const calculatedPieData = [
            { name: 'Perfect', value: dist.perfect, fullLabel: 'Flawless (100%)' },
            { name: 'Good', value: dist.good, fullLabel: 'Good (50-99%)' },
            { name: 'Poor', value: dist.bad, fullLabel: 'Poor (<50%)' }
        ];

        const flawlessPct = totalLoggedDays === 0 ? 0 : Math.round((flawless / totalLoggedDays) * 100);

        // Feature 6: Deep Streaks
        let calcCurrStreak = 0;
        let calcBestStreak = 0;
        let tempStreak = 0;
        // Iterate chronological for Best Streak
        allDays.forEach(d => {
            if (d.score > 0) {
                tempStreak++;
                if (tempStreak > calcBestStreak) calcBestStreak = tempStreak;
            } else {
                tempStreak = 0;
            }
        });

        // Iterate backwards for Current Streak
        let i = 0;
        if (getDailyScore(format(new Date(), 'yyyy-MM-dd')) === 0) i = 1; // allow 0 today if yesterday was active
        while (true) {
            if (i >= allDays.length) break;
            const d = subDays(new Date(), i);
            if (getDailyScore(format(d, 'yyyy-MM-dd')) > 0) {
                calcCurrStreak++; i++;
            } else {
                break;
            }
        }

        // Feature 8: Momentum Vector (Last 7 vs Prev 7)
        let sumL7 = 0; let sumP7 = 0;
        for (let k = 0; k < 7; k++) sumL7 += getDailyScore(format(subDays(new Date(), k), 'yyyy-MM-dd'));
        for (let k = 7; k < 14; k++) sumP7 += getDailyScore(format(subDays(new Date(), k), 'yyyy-MM-dd'));

        const avgL7 = sumL7 / 7;
        const avgP7 = sumP7 / 7;
        const mDelta = Math.round(avgL7 - avgP7);

        return {
            radarData: parsedRadarData,
            barData: calculatedBarData,
            pieData: calculatedPieData,
            bestDay: bDay, worstDay: wDay,
            flawlessCount: flawless, flawlessPercent: flawlessPct,
            currentStreak: calcCurrStreak, bestStreak: calcBestStreak,
            habitMVP: calculatedMVP, habitBottleneck: calculatedBottleneck,
            momentumDelta: mDelta,
            level: calculatedLevel, xpProgress: progressXP,
            loggedDays: totalLoggedDays
        };

    }, [getDailyScore, habits, logs]);


    // Combined and Habit-specific Tooltips
    const HabitRadarTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-neutral-900 border border-neutral-700 p-3 rounded-xl shadow-2xl z-50 min-w-[140px]">
                    <p className="text-neutral-100 text-sm font-black mb-1 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: data.color }} />
                        {data.subject}
                    </p>
                    <div className="space-y-1 border-t border-neutral-800 pt-2 mt-1">
                        <p className="flex justify-between text-[10px] text-neutral-400 font-bold uppercase tracking-tighter">
                            <span>Efficiency</span>
                            <span className="text-emerald-400">{data.A}%</span>
                        </p>
                        <p className="flex justify-between text-[10px] text-neutral-400 font-bold uppercase tracking-tighter">
                            <span>Actual</span>
                            <span className="text-neutral-200">{Math.round(data.actual)}</span>
                        </p>
                        <p className="flex justify-between text-[10px] text-neutral-400 font-bold uppercase tracking-tighter">
                            <span>Goal</span>
                            <span className="text-neutral-500">{Math.round(data.possible)}</span>
                        </p>
                    </div>
                </div>
            );
        }
        return null;
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-neutral-900 border border-neutral-700 p-3 rounded-xl shadow-xl z-50">
                    <p className="text-neutral-400 text-xs font-bold uppercase tracking-wider mb-1">{label}</p>
                    <p className="text-emerald-400 text-lg font-black">{payload[0].value}% Score</p>
                </div>
            );
        }
        return null;
    };

    // If no habits exist
    if (habits.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center p-8 bg-neutral-900/30 rounded-2xl border border-neutral-800/80">
                <p className="text-neutral-500 font-medium">Add habits and log data to generate Advanced Analytics.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 w-full pb-8">

            {/* 10. Ascension RPG Level Header */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex items-center gap-6 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full group-hover:bg-emerald-500/10 transition-colors" />
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)] shrink-0 z-10 border border-neutral-950/50">
                    <span className="text-3xl font-black text-neutral-950">{level}</span>
                </div>
                <div className="flex-1 z-10 min-w-0">
                    <h2 className="text-2xl font-black text-neutral-100 italic tracking-tight uppercase">Ascendant Rank</h2>
                    <div className="flex items-center justify-between mt-2 mb-1 text-xs font-bold text-neutral-400 uppercase tracking-widest">
                        <span>XP Progress</span>
                        <span className="text-emerald-400">{Math.round(xpProgress)}% to next level</span>
                    </div>
                    <div className="w-full h-2 bg-neutral-950 rounded-full overflow-hidden border border-neutral-800">
                        <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-1000" style={{ width: `${xpProgress}%` }} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {/* Core Trend Lines */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl flex flex-col min-h-[300px]">
                    <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase mb-4">Performance Trend</h3>
                    <div className="flex-1 w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={areaData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#34d399" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" stroke="#525252" fontSize={10} tickLine={false} axisLine={false} minTickGap={20} />
                                <YAxis stroke="#525252" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} tickFormatter={v => `${v}%`} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="score" stroke="#34d399" strokeWidth={3} fillOpacity={1} fill="url(#scoreGradient)" activeDot={{ r: 6, fill: '#10b981', stroke: '#064e3b', strokeWidth: 2 }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 1 & 2. Radar & Macro Velocity Side-by-Side */}
                <div className="hidden md:grid grid-cols-1 md:grid-cols-2 gap-6 min-h-[300px]">
                    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl flex flex-col">
                        <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase mb-2 text-center">Habit-wise Completion %</h3>
                        <div className="flex-1 relative pt-2 pb-4 h-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                                    <PolarGrid stroke="#262626" />
                                    <PolarAngleAxis
                                        dataKey="subject"
                                        tick={{ fill: '#737373', fontSize: 9, fontWeight: '700' }}
                                        tickFormatter={(val) => val.length > 10 ? val.substring(0, 10) + '..' : val}
                                    />
                                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                    <Radar
                                        name="Efficiency"
                                        dataKey="A"
                                        stroke="#10b981"
                                        strokeWidth={2}
                                        fill="#10b981"
                                        fillOpacity={0.2}
                                        dot={{ r: 3, fill: '#10b981', fillOpacity: 1 }}
                                    />
                                    <Tooltip content={<HabitRadarTooltip />} />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl flex flex-col">
                        <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase mb-2">Weekly Macro (8W)</h3>
                        <div className="flex-1 pb-4 relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                                    <XAxis dataKey="name" stroke="#525252" fontSize={10} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#525252" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                                    <Tooltip cursor={{ fill: '#262626' }} contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }} />
                                    <Bar dataKey="score" fill="#34d399" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
                {/* 6. Streak Deep Dive */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 relative overflow-hidden">
                    <div className="absolute -right-4 -top-4 text-orange-500/10 text-9xl">🔥</div>
                    <p className="text-[10px] font-bold tracking-widest uppercase text-neutral-500 mb-2 relative z-10">Streak Record</p>
                    <div className="flex items-baseline gap-2 relative z-10">
                        <span className="text-3xl font-black text-neutral-100">{currentStreak}</span>
                        <span className="text-sm font-bold text-neutral-500 uppercase">Curr</span>
                    </div>
                    <div className="flex items-baseline gap-2 relative z-10 mt-1">
                        <span className="text-lg font-bold text-neutral-400">{bestStreak}</span>
                        <span className="text-xs font-bold text-neutral-600 uppercase">Best</span>
                    </div>
                </div>

                {/* 9. Flawless Days */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 relative overflow-hidden">
                    <div className="absolute -right-2 -bottom-4 text-emerald-500/10 text-8xl">💯</div>
                    <p className="text-[10px] font-bold tracking-widest uppercase text-neutral-500 mb-2 relative z-10">Flawless Days</p>
                    <div className="flex items-baseline gap-2 relative z-10">
                        <span className="text-3xl font-black text-neutral-100">{flawlessCount}</span>
                        <span className="text-sm font-bold text-neutral-500 uppercase">Days</span>
                    </div>
                    <div className="relative z-10 mt-2">
                        <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">{flawlessPercent}% Rate</span>
                    </div>
                </div>

                {/* 8. Momentum Vector */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                    <p className="text-[10px] font-bold tracking-widest uppercase text-neutral-500 mb-2">Momentum Vector</p>
                    <div className="flex items-center gap-3">
                        <span className={`text-3xl font-black ${momentumDelta > 0 ? 'text-emerald-400' : momentumDelta < 0 ? 'text-rose-400' : 'text-neutral-400'}`}>
                            {momentumDelta > 0 ? '+' : ''}{momentumDelta}%
                        </span>
                    </div>
                    <p className="text-[10px] font-bold text-neutral-500 uppercase mt-2 leading-tight">7-Day vs Previous 7-Day slope calculation.</p>
                </div>

                {/* 5. Score Distribution Ring */}
                <div className="hidden md:flex bg-neutral-900 border border-neutral-800 rounded-2xl flex-col p-5 shadow-xl min-h-[160px] group transition-all hover:border-neutral-700">
                    <h3 className="text-[10px] font-bold tracking-widest uppercase text-neutral-500 mb-3">Distribution</h3>
                    <div className="flex-1 flex items-center">
                        <div className="relative w-1/2 h-[100px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={28} outerRadius={42} paddingAngle={2} dataKey="value" stroke="none">
                                        {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '12px', fontSize: '10px', padding: '4px 8px', border: '1px solid #404040' }}
                                        itemStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
                                <span className="text-xs font-black text-neutral-200 leading-none">{loggedDays}</span>
                                <span className="text-[6px] font-bold text-neutral-500 uppercase tracking-tighter mt-0.5">Logs</span>
                            </div>
                        </div>
                        <div className="flex-1 flex flex-col justify-center gap-2 pl-4">
                            {pieData.map((d, i) => (
                                <div key={i} className="flex items-center gap-2 group/legend">
                                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i] }} />
                                    <span className="text-[9px] font-bold text-neutral-400 uppercase truncate group-hover/legend:text-neutral-200 transition-colors">
                                        {d.name}
                                    </span>
                                    <span className="text-[9px] font-black text-neutral-500 ml-auto">{d.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 3. Day of Week Analyzer */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 flex justify-between items-center group overflow-hidden relative">
                    <div className="absolute inset-0 bg-neutral-800/0 group-hover:bg-neutral-800/20 transition-colors" />
                    <div className="relative z-10">
                        <p className="text-[10px] font-bold tracking-widest uppercase text-emerald-500 mb-1">Strongest Day</p>
                        <h4 className="text-xl font-bold text-neutral-100">{bestDay.name}</h4>
                        <p className="text-xs text-neutral-400 mt-1">{bestDay.score}% avg score</p>
                    </div>
                    <div className="w-[1px] h-12 bg-neutral-800 relative z-10" />
                    <div className="relative z-10 text-right">
                        <p className="text-[10px] font-bold tracking-widest uppercase text-rose-500 mb-1">Weakest Day</p>
                        <h4 className="text-xl font-bold text-neutral-100">{worstDay.name}</h4>
                        <p className="text-xs text-neutral-400 mt-1">{worstDay.score}% avg score</p>
                    </div>
                </div>

                {/* 7. MVP and Bottleneck */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 flex justify-between items-center group overflow-hidden relative">
                    <div className="absolute inset-0 bg-neutral-800/0 group-hover:bg-neutral-800/20 transition-colors" />
                    <div className="relative z-10 max-w-[45%]">
                        <p className="text-[10px] font-bold tracking-widest uppercase text-cyan-500 mb-1">Habit MVP</p>
                        <h4 className="text-sm font-bold text-neutral-100 truncate">{habitMVP?.subject || '-'}</h4>
                        <p className="text-xs text-neutral-400 mt-1">{habitMVP?.A || 0}% hit rate</p>
                    </div>
                    <div className="w-[1px] h-12 bg-neutral-800 relative z-10" />
                    <div className="relative z-10 text-right max-w-[45%]">
                        <p className="text-[10px] font-bold tracking-widest uppercase text-amber-500 mb-1">Bottleneck</p>
                        <h4 className="text-sm font-bold text-neutral-100 truncate">{habitBottleneck?.subject || '-'}</h4>
                        <p className="text-xs text-neutral-400 mt-1">{habitBottleneck?.A || 0}% hit rate</p>
                    </div>
                </div>
            </div>

            {/* Origin: Consistency Heatmap Grid */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 relative overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase">90-Day Global Consistency Grid</h3>
                </div>
                <div className="flex flex-wrap gap-1.5 justify-start max-w-full">
                    {heatmapDays.map((h, i) => {
                        let opacityClass = 'bg-neutral-800';
                        if (h.score > 0 && h.score <= 33) opacityClass = 'bg-emerald-900/40 border-emerald-900/50';
                        else if (h.score > 33 && h.score < 80) opacityClass = 'bg-emerald-600/60 border-emerald-500/50';
                        else if (h.score >= 80) opacityClass = 'bg-emerald-400 border-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.4)]';

                        return (
                            <div
                                key={i}
                                title={`${h.dateStr}: ${h.score}%`}
                                className={`w-[14px] h-[14px] rounded-[3px] border border-transparent ${opacityClass} transition-colors hover:border-neutral-300`}
                            />
                        )
                    })}
                </div>
            </div>

        </div>
    );
}
