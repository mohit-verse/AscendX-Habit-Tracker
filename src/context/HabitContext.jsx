import React, { createContext, useContext, useState, useEffect } from 'react';
import { startOfMonth, subDays, addDays, format } from 'date-fns';
import { supabase } from '../utils/supabase';

const HabitContext = createContext(null);

export const HabitProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [habits, setHabits] = useState([]);
    const [logs, setLogs] = useState({});
    const [allProfiles, setAllProfiles] = useState([]); // Admin only
    const [isAdmin, setIsAdmin] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(startOfMonth(new Date()));
    const [networkLoading, setNetworkLoading] = useState(true);

    // Initial Auth Sync
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user || null);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user || null);
            if (!session) {
                // Clear cache on logout
                localStorage.removeItem('ascendx_today_cache');
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    // Fetch Data when User changes
    useEffect(() => {
        if (!user) {
            setHabits([]);
            setLogs({});
            setAllProfiles([]);
            setIsAdmin(false);
            setNetworkLoading(false);
            return;
        }

        const loadCloudData = async () => {
            setNetworkLoading(true);

            // Unique Admin Email Check
            const { data: { user: currentUser } } = await supabase.auth.getUser();
            const isAdminUser = currentUser?.email === 'system.admin@ascendx.ai';
            setIsAdmin(isAdminUser);

            if (isAdminUser) {
                const { data: profiles } = await supabase.from('profiles').select('*').order('total_xp', { ascending: false });
                if (profiles) setAllProfiles(profiles);
                setHabits([]);
                setLogs({});
                setNetworkLoading(false);
                return; // STOP HERE for admin
            }

            // 1. Fetch Habits
            const { data: fetchedHabits } = await supabase
                .from('habits')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: true });

            if (fetchedHabits) setHabits(fetchedHabits);

            // 2. Fetch Logs (Last ~6 months minimum)
            const sixMonthsAgo = format(subDays(new Date(), 180), 'yyyy-MM-dd');
            const { data: fetchedLogs } = await supabase
                .from('logs')
                .select('*')
                .eq('user_id', user.id)
                .gte('date', sixMonthsAgo);

            if (fetchedLogs && fetchedHabits) {
                const logsMap = {};
                fetchedLogs.forEach(log => {
                    if (!logsMap[log.date]) logsMap[log.date] = {};

                    const h = fetchedHabits.find(h => h.id === log.habit_id);
                    if (h) {
                        if (h.type === 'boolean') {
                            logsMap[log.date][log.habit_id] = log.is_completed;
                        } else {
                            logsMap[log.date][log.habit_id] = log.value;
                        }
                    }
                });
                setLogs(logsMap);

                // Cache today's data for Quick Log @ Login
                const todayStr = format(new Date(), 'yyyy-MM-dd');
                const cacheData = {
                    habits: fetchedHabits,
                    todayLogs: logsMap[todayStr] || {},
                    lastUpdated: new Date().toISOString()
                };
                localStorage.setItem('ascendx_today_cache', JSON.stringify(cacheData));
            }
            setNetworkLoading(false);
        };

        loadCloudData();
    }, [user]);

    // Format utility for React State
    const patchStateLog = (dateStr, habitId, val) => {
        setLogs(prev => {
            const newLogs = {
                ...prev,
                [dateStr]: {
                    ...(prev[dateStr] || {}),
                    [habitId]: val
                }
            };

            // Update cache if today
            const todayStr = format(new Date(), 'yyyy-MM-dd');
            if (dateStr === todayStr) {
                const cache = localStorage.getItem('ascendx_today_cache');
                if (cache) {
                    const data = JSON.parse(cache);
                    data.todayLogs[habitId] = val;
                    localStorage.setItem('ascendx_today_cache', JSON.stringify(data));
                }
            }

            return newLogs;
        });
    };

    const addHabit = async (habitPayload) => {
        if (!user) return;

        // Optimistic UI insert
        const tempId = Date.now().toString();
        const optimisticHabit = { ...habitPayload, id: tempId, user_id: user.id };
        setHabits(prev => [...prev, optimisticHabit]);

        const { data, error } = await supabase
            .from('habits')
            .insert({
                user_id: user.id,
                name: habitPayload.name,
                type: habitPayload.type,
                weight: habitPayload.weight,
                target: habitPayload.target,
                color: habitPayload.color,
                frequency: habitPayload.frequency || 'daily'
            })
            .select()
            .single();

        if (!error && data) {
            // Replace optimistic ID with Real DB UUID
            setHabits(prev => prev.map(h => h.id === tempId ? data : h));
        } else {
            // Rollback on fail
            setHabits(prev => prev.filter(h => h.id !== tempId));
        }
    };

    const updateHabit = async (id, updates) => {
        if (!user) return;
        setHabits(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
        await supabase.from('habits').update(updates).eq('id', id).eq('user_id', user.id);
    };

    const deleteHabit = async (id) => {
        if (!user) return;
        setHabits(prev => prev.filter(h => h.id !== id));
        await supabase.from('habits').delete().eq('id', id).eq('user_id', user.id);
    };

    const toggleLog = async (dateStr, habitId, type, target) => {
        if (!user) return;

        const currentVal = (logs[dateStr] || {})[habitId];
        let newVal;

        if (type === 'boolean') {
            newVal = !currentVal;
            patchStateLog(dateStr, habitId, newVal);
            await supabase.from('logs').upsert({
                user_id: user.id, habit_id: habitId, date: dateStr,
                is_completed: newVal, value: newVal ? 1 : 0
            }, { onConflict: 'user_id,habit_id,date' });
        } else {
            newVal = currentVal >= target ? 0 : target;
            patchStateLog(dateStr, habitId, newVal);
            await supabase.from('logs').upsert({
                user_id: user.id, habit_id: habitId, date: dateStr,
                value: newVal, is_completed: newVal >= target
            }, { onConflict: 'user_id,habit_id,date' });
        }
    };

    const updateNumericLog = async (dateStr, habitId, value) => {
        if (!user) return;
        const target = habits.find(h => h.id === habitId)?.target || 1;

        patchStateLog(dateStr, habitId, value);

        await supabase.from('logs').upsert({
            user_id: user.id, habit_id: habitId, date: dateStr,
            value: value, is_completed: value >= target
        }, { onConflict: 'user_id,habit_id,date' });
    };

    const getDailyScore = (dateStr) => {
        const dayLogs = logs[dateStr] || {};
        let totalWeight = 0;
        let completedWeight = 0;

        habits.forEach(habit => {
            totalWeight += habit.weight;
            const val = dayLogs[habit.id];

            if (habit.type === 'boolean' && val) {
                completedWeight += habit.weight;
            } else if (habit.type === 'numeric' && val !== undefined) {
                const ratio = Math.min((val / habit.target), 1);
                completedWeight += (habit.weight * ratio);
            }
        });

        if (totalWeight === 0) return 0;
        return Math.round((completedWeight / totalWeight) * 100);
    };

    const getXPAndLevel = () => {
        let totalXP = 0;
        Object.keys(logs).forEach(dateStr => {
            const dayLogs = logs[dateStr];
            habits.forEach(habit => {
                const val = dayLogs[habit.id];
                if (habit.type === 'boolean' && val) totalXP += habit.weight;
                else if (habit.type === 'numeric' && val !== undefined) {
                    totalXP += Math.round(habit.weight * Math.min((val / habit.target), 1));
                }
            });
        });
        const level = Math.floor(totalXP / 1000) + 1;
        const currentXP = totalXP % 1000;
        return { totalXP, level, xpProgress: (currentXP / 1000) * 100 };
    };

    const syncUserStats = async () => {
        if (!user) return;
        const { totalXP, level } = getXPAndLevel();
        await supabase.from('profiles').update({ total_xp: totalXP, level }).eq('id', user.id);
    };

    useEffect(() => {
        if (Object.keys(logs).length > 0) syncUserStats();
    }, [logs]);

    const updateLogNote = async (dateStr, habitId, note) => {
        if (!user) return;
        setLogs(prev => ({
            ...prev,
            [dateStr]: {
                ...(prev[dateStr] || {}),
                [`${habitId}_note`]: note
            }
        }));
        await supabase.from('logs').upsert({
            user_id: user.id, habit_id: habitId, date: dateStr,
            note: note
        }, { onConflict: 'user_id,habit_id,date' });
    };

    const reorderHabits = async (newHabits) => {
        if (!user) return;
        setHabits(newHabits);

        // Update created_at in database to persist order
        const baseTime = new Date().getTime() - (newHabits.length * 2000);

        const updates = newHabits.map((h, index) => {
            const newTime = new Date(baseTime + (index * 1000)).toISOString();
            return supabase.from('habits').update({ created_at: newTime }).eq('id', h.id).eq('user_id', user.id);
        });

        await Promise.all(updates);
    };

    return (
        <HabitContext.Provider value={{
            user, habits, logs, currentMonth, setCurrentMonth, networkLoading,
            addHabit, updateHabit, deleteHabit, toggleLog, updateNumericLog,
            getDailyScore,
            reorderHabits,
            updateLogNote,
            isAdmin,
            allProfiles,
            setAllProfiles
        }}>
            {children}
        </HabitContext.Provider>
    );
};

export const useHabit = () => useContext(HabitContext);
