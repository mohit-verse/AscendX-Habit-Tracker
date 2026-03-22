import React, { useMemo, useState } from 'react';
import { useHabit } from '../context/HabitContext';
import { format, eachDayOfInterval, startOfMonth, endOfMonth, getWeek, startOfWeek, endOfWeek, isSameMonth } from 'date-fns';
import { Check, X, MessageSquare, Zap } from 'lucide-react';
import { CircularProgress } from './CircularProgress';
import { habitColors } from '../utils/colors';
import { FocusTimer } from './FocusTimer';

export function HabitGrid() {
    const { habits, logs, toggleLog, updateNumericLog, updateLogNote, currentMonth, getDailyScore } = useHabit();
    const [activeTimerHabit, setActiveTimerHabit] = useState(null);

    const monthDays = useMemo(() => {
        const start = startOfMonth(currentMonth);
        const end = endOfMonth(currentMonth);

        return eachDayOfInterval({ start, end }).map(date => {
            const dateStr = format(date, 'yyyy-MM-dd');
            return {
                date,
                dateStr,
                dayName: format(date, 'EEE'),
                dayNum: format(date, 'd'),
                weekNum: getWeek(date, { weekStartsOn: 1 }),
                isCurrentMonth: true
            };
        });
    }, [currentMonth]);

    const weeks = useMemo(() => {
        const result = [];
        let currentWeekDays = [];

        monthDays.forEach((day, idx) => {
            currentWeekDays.push(day);
            // If it's Sunday (0) or the last day of the month, close this week
            if (day.date.getDay() === 0 || idx === monthDays.length - 1) {
                result.push({
                    weekNum: day.weekNum,
                    days: currentWeekDays
                });
                currentWeekDays = [];
            }
        });
        return result;
    }, [monthDays]);

    // NEW: Linear Progress Component for Weekly Headers
    const WeeklyProgressBar = ({ progress }) => (
        <div className="w-full max-w-[80px] h-1.5 bg-neutral-800/50 rounded-full overflow-hidden border border-neutral-700/30">
            <div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-all duration-1000"
                style={{ width: `${progress}%` }}
            />
        </div>
    );

    const getWeekAverage = (days) => {
        if (!days || days.length === 0) return 0;
        const pastOrToday = days.filter(d => d.date <= new Date());
        if (pastOrToday.length === 0) return 0;

        let sum = 0;
        pastOrToday.forEach(d => {
            sum += getDailyScore(d.dateStr);
        });
        return Math.round(sum / pastOrToday.length);
    };

    const getHabitLifetimeScore = (habitId, hType, hWeight, hTarget) => {
        let possible = 0;
        let actual = 0;
        Object.entries(logs).forEach(([dateStr, dayLog]) => {
            const h = habits.find(hab => hab.id === habitId);
            if (!h) return;

            // Frequency Check for lifetime score
            const date = new Date(dateStr);
            const dayIdx = date.getDay();
            const isWeekday = dayIdx >= 1 && dayIdx <= 5;
            const isWeekend = dayIdx === 0 || dayIdx === 6;
            if ((h.frequency === 'weekdays' && !isWeekday) || (h.frequency === 'weekend' && !isWeekend)) return;

            possible += hWeight;
            const val = dayLog[habitId];
            if (hType === 'boolean' && val) actual += hWeight;
            if (hType === 'numeric' && val !== undefined) {
                actual += hWeight * Math.min((val / hTarget), 1);
            }
        });
        return possible === 0 ? 0 : Math.round((actual / possible) * 100);
    };

    return (
        <>
            {/* ---------- DESKTOP GRID VIEW ---------- */}
            <div className="hidden md:flex bg-neutral-900 border border-neutral-800/80 rounded-2xl overflow-hidden shadow-2xl flex-1 flex-col min-h-0">
                <div className="w-full flex-1 overflow-x-auto overflow-y-auto custom-scrollbar relative will-change-transform">
                    <table className="w-full text-left border-collapse">
                        <thead className="sticky top-0 z-20 bg-neutral-950 shadow-sm">
                            <tr>
                                <th className="p-4 w-64 min-w-[250px] font-bold text-neutral-400 bg-neutral-950/95 sticky left-0 z-30 uppercase tracking-widest text-xs border-b border-r border-neutral-800">
                                    Execution Protocols
                                </th>

                                {weeks.map((week, idx) => (
                                    <th key={idx} colSpan={week.days.length} className="border-b border-l border-neutral-800 relative py-3 bg-neutral-900/20">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="flex items-center gap-2">
                                                <Zap className="w-3 h-3 text-emerald-400 fill-current" />
                                                <span className="text-[10px] font-black tracking-[0.2em] text-neutral-400 uppercase">Wk {idx + 1}</span>
                                            </div>
                                            <WeeklyProgressBar progress={getWeekAverage(week.days)} />
                                            <span className="text-[10px] font-bold text-emerald-500/80">{getWeekAverage(week.days)}%</span>
                                        </div>
                                    </th>
                                ))}
                            </tr>
                            <tr>
                                <th className="p-0 bg-neutral-950/95 sticky left-0 z-30 border-b border-r border-neutral-800"></th>
                                {weeks.map(week => (
                                    week.days.map(({ dayName, dayNum, date, isCurrentMonth }) => {
                                        const isToday = format(date, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                                        return (
                                            <th key={format(date, 'yyyy-MM-dd')} className={`p-2 min-w-[60px] text-center border-b border-neutral-800 border-l border-neutral-800/30 ${isToday ? 'bg-emerald-500/10' : ''} ${!isCurrentMonth ? 'bg-neutral-950/20' : ''}`}>
                                                <div className={`flex flex-col items-center gap-1 ${!isCurrentMonth ? 'opacity-30' : ''}`}>
                                                    <span className={`text-[10px] font-bold uppercase tracking-widest ${isToday ? 'text-emerald-400' : 'text-neutral-500'}`}>{dayName}</span>
                                                    <span className={`text-sm font-black ${isToday ? 'text-emerald-300' : 'text-neutral-300'}`}>{dayNum}</span>
                                                </div>
                                            </th>
                                        );
                                    })
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-neutral-800/50">
                            {habits.length === 0 && (
                                <tr>
                                    <td colSpan={monthDays.length + 1} className="p-8 text-center text-neutral-500 font-medium">
                                        No protocols active. Add a habit to begin tracking.
                                    </td>
                                </tr>
                            )}
                            {habits.map(h => (
                                <tr key={h.id} className="group hover:bg-neutral-800/20 transition-colors">
                                    <td className="p-3 bg-neutral-950 sticky left-0 z-10 border-r border-neutral-800">
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2 h-2 rounded-full ${habitColors[h.color || 'emerald'].bg} ${habitColors[h.color || 'emerald'].shadow}`} />
                                                    <h3 className={`text-sm font-bold text-neutral-200 truncate group-hover:${habitColors[h.color || 'emerald'].text} transition-colors uppercase tracking-wider`}>{h.name}</h3>
                                                </div>
                                                <div className="flex items-center gap-3 mt-1.5 opacity-60">
                                                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest"><span className={habitColors[h.color || 'emerald'].text}>W</span> {h.weight}</p>
                                                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest bg-neutral-800 px-1.5 py-0.5 rounded">{h.frequency || 'daily'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    {weeks.map(week => (
                                        week.days.map(({ date, dateStr, isCurrentMonth }) => {
                                            const val = logs[dateStr]?.[h.id];
                                            const note = logs[dateStr]?.[`${h.id}_note`];
                                            const isFuture = date > new Date();
                                            const c = habitColors[h.color || 'emerald'];
                                            const isMonday = date.getDay() === 1;

                                            // Frequency Check
                                            const dayIdx = date.getDay();
                                            const isWeekday = dayIdx >= 1 && dayIdx <= 5;
                                            const isWeekend = dayIdx === 0 || dayIdx === 6;
                                            const isInactive = (h.frequency === 'weekdays' && !isWeekday) || (h.frequency === 'weekend' && !isWeekend);

                                            return (
                                                <td key={dateStr} className={`p-1 border-l border-neutral-800/30 ${isMonday ? 'border-l-neutral-700/50' : ''} ${isInactive ? 'opacity-[0.1] pointer-events-none' : ''} ${!isCurrentMonth ? 'bg-neutral-950/40 pointer-events-none' : ''}`}>
                                                    <div className={`flex flex-col items-center gap-1 group/cell ${!isCurrentMonth ? 'opacity-20' : ''}`}>
                                                        {h.type === 'boolean' ? (
                                                            <button
                                                                disabled={isFuture}
                                                                onClick={() => toggleLog(dateStr, h.id, 'boolean')}
                                                                className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300 ${isFuture ? 'opacity-20 cursor-not-allowed' : val ? `${c.bg} ${c.shadow} text-neutral-950 scale-105 transform` : 'bg-neutral-900/50 hover:bg-neutral-800 text-neutral-600 hover:text-neutral-400'}`}
                                                            >
                                                                {val ? <Check className="w-5 h-5 stroke-[3]" /> : <div className="w-2 h-2 rounded-full bg-neutral-700/50" />}
                                                            </button>
                                                        ) : (
                                                            <div className="flex flex-col items-center gap-1">
                                                                <input
                                                                    type="number"
                                                                    min="0" disabled={isFuture}
                                                                    value={val || ''}
                                                                    onChange={(e) => updateNumericLog(dateStr, h.id, Number(e.target.value))}
                                                                    className={`w-12 h-9 bg-neutral-950 border ${val >= h.target ? c.border : 'border-neutral-800'} rounded-lg text-center text-sm font-bold outline-none ${c.ring} transition-all ${isFuture ? 'opacity-20 cursor-not-allowed' : ''} ${val >= h.target ? c.text : 'text-neutral-300'}`}
                                                                />
                                                                {!isFuture && (
                                                                    <button
                                                                        onClick={() => setActiveTimerHabit({ id: h.id, name: h.name, dateStr })}
                                                                        className="text-[8px] font-black uppercase text-neutral-500 hover:text-emerald-400 transition-colors"
                                                                    >
                                                                        + Timer
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                        {!isFuture && (
                                                            <button
                                                                onClick={() => {
                                                                    const text = prompt("Journal Entry:", note || "");
                                                                    if (text !== null) updateLogNote(dateStr, h.id, text);
                                                                }}
                                                                className={`flex items-center gap-1 px-1 rounded transition-all ${note ? 'text-cyan-400 bg-cyan-500/10' : 'text-neutral-600 opacity-0 group-hover/cell:opacity-100'}`}
                                                            >
                                                                <MessageSquare className="w-2 h-2" />
                                                                <span className="text-[7px] font-black uppercase tracking-tighter">{note ? 'Read' : 'Note'}</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            );
                                        })
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ---------- MOBILE GRID VIEW ---------- */}
            <div className="md:hidden h-full flex flex-col min-h-0 overflow-hidden">
                <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 pb-24">
                    <div className="space-y-4">
                        {habits.length === 0 && (
                            <div className="p-8 text-center bg-neutral-900 rounded-2xl border border-neutral-800">
                                <p className="text-neutral-500 font-medium text-sm">No protocols active.</p>
                            </div>
                        )}
                        <div className="grid grid-cols-1 gap-3 pb-20">
                            {habits.map(h => {
                                const dateStr = format(new Date(), 'yyyy-MM-dd');
                                const val = logs[dateStr]?.[h.id];
                                const note = logs[dateStr]?.[`${h.id}_note`];
                                const c = habitColors[h.color || 'emerald'];

                                const dayIdx = new Date().getDay();
                                const isWeekday = dayIdx >= 1 && dayIdx <= 5;
                                const isWeekend = dayIdx === 0 || dayIdx === 6;
                                const isInactive = (h.frequency === 'weekdays' && !isWeekday) || (h.frequency === 'weekend' && !isWeekend);

                                if (isInactive) return null;

                                return (
                                    <div key={h.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col gap-3 shadow-lg">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div>
                                                    <h3 className="font-bold text-neutral-100 uppercase tracking-wider text-sm">{h.name}</h3>
                                                    <p className="text-[9px] text-neutral-500 font-black uppercase tracking-widest">{h.frequency} | W{h.weight}</p>
                                                </div>
                                            </div>

                                            {h.type === 'boolean' ? (
                                                <button
                                                    onClick={() => toggleLog(dateStr, h.id, 'boolean')}
                                                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${val ? `${c.bg} ${c.shadow} text-neutral-950` : 'bg-neutral-800 text-neutral-500'}`}
                                                >
                                                    {val ? <Check className="w-6 h-6 stroke-[3]" /> : <X className="w-5 h-5" />}
                                                </button>
                                            ) : (
                                                <div className="flex flex-col items-end gap-1">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        value={val || ''}
                                                        onChange={(e) => updateNumericLog(dateStr, h.id, Number(e.target.value))}
                                                        className={`w-16 h-12 bg-neutral-950 border ${val >= h.target ? c.border : 'border-neutral-700'} rounded-xl text-center text-lg font-black outline-none ${val >= h.target ? c.text : 'text-neutral-100'}`}
                                                    />
                                                    <button
                                                        onClick={() => setActiveTimerHabit({ id: h.id, name: h.name, dateStr })}
                                                        className="text-[9px] font-black text-emerald-500 uppercase tracking-widest"
                                                    >
                                                        + Focus Timer
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => {
                                                const text = prompt("Journal Entry:", note || "");
                                                if (text !== null) updateLogNote(dateStr, h.id, text);
                                            }}
                                            className={`w-full py-2 rounded-xl border border-dashed flex items-center justify-center gap-2 text-[10px] font-bold uppercase transition-all ${note ? 'border-cyan-500/50 bg-cyan-500/5 text-cyan-400' : 'border-neutral-800 text-neutral-600'}`}
                                        >
                                            <MessageSquare className="w-3 h-3" />
                                            {note ? 'Read Journal Note' : 'Add Note'}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
            {activeTimerHabit && (
                <FocusTimer
                    habitName={activeTimerHabit.name}
                    onComplete={(minutes) => {
                        const currentVal = logs[activeTimerHabit.dateStr]?.[activeTimerHabit.id] || 0;
                        updateNumericLog(activeTimerHabit.dateStr, activeTimerHabit.id, currentVal + minutes);
                    }}
                    onClose={() => setActiveTimerHabit(null)}
                />
            )}
        </>
    );
}
