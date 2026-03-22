import React, { useState } from 'react';
import { useHabit } from '../context/HabitContext';
import { X } from 'lucide-react';
import { habitColors } from '../utils/colors';

export function HabitManager({ isOpen, onClose, editHabit }) {
    const { addHabit, updateHabit } = useHabit();
    const [name, setName] = useState('');
    const [type, setType] = useState('boolean');
    const [weight, setWeight] = useState(1);
    const [target, setTarget] = useState(1);
    const [color, setColor] = useState('emerald');
    const [frequency, setFrequency] = useState('daily'); // 'daily', 'weekdays', 'custom'

    React.useEffect(() => {
        if (editHabit) {
            setName(editHabit.name || '');
            setType(editHabit.type || 'boolean');
            setWeight(editHabit.weight || 1);
            setTarget(editHabit.target || 1);
            setColor(editHabit.color || 'emerald');
            setFrequency(editHabit.frequency || 'daily');
        } else {
            setName('');
            setType('boolean');
            setWeight(1);
            setTarget(1);
            setColor('emerald');
            setFrequency('daily');
        }
    }, [editHabit, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        const payload = {
            name,
            type,
            weight: Number(weight),
            target: type === 'numeric' ? Number(target) : undefined,
            color,
            frequency
        };

        if (editHabit) {
            await updateHabit(editHabit.id, payload);
        } else {
            await addHabit(payload);
        }

        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-sm">
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-6 border-b border-neutral-800">
                    <h2 className="text-xl font-bold text-neutral-100">{editHabit ? 'Edit Habit' : 'Create New Habit'}</h2>
                    <button onClick={onClose} className="p-2 -mr-2 text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800 rounded-xl transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-neutral-300">Habit Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="e.g. Read 20 pages"
                            className="w-full bg-neutral-950/50 border border-neutral-700/50 rounded-xl px-4 py-3 text-sm text-neutral-100 placeholder-neutral-500 focus:border-emerald-500/50 outline-none transition-all"
                            autoFocus
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-neutral-300">Type</label>
                            <select
                                value={type}
                                onChange={e => setType(e.target.value)}
                                className="w-full bg-neutral-950/50 border border-neutral-700/50 rounded-xl px-4 py-3 text-sm text-neutral-100 outline-none transition-all"
                            >
                                <option value="boolean">Yes/No</option>
                                <option value="numeric">Numeric Target</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-neutral-300">Color</label>
                            <select
                                value={color}
                                onChange={e => setColor(e.target.value)}
                                className="w-full bg-neutral-950/50 border border-neutral-700/50 rounded-xl px-4 py-3 text-sm text-neutral-100 outline-none transition-all capitalize"
                            >
                                {Object.keys(habitColors).map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-neutral-300">Habit Frequency</label>
                            <select
                                value={frequency}
                                onChange={e => setFrequency(e.target.value)}
                                className="w-full bg-neutral-950/50 border border-neutral-700/50 rounded-xl px-4 py-3 text-sm text-neutral-100 outline-none transition-all"
                            >
                                <option value="daily">Daily</option>
                                <option value="weekdays">Weekdays (M-F)</option>
                                <option value="weekend">Weekends (S-S)</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-neutral-300">Weight (1-5)</label>
                            <input
                                type="number"
                                min="1" max="5"
                                value={weight}
                                onChange={e => setWeight(Number(e.target.value))}
                                className="w-full bg-neutral-950/50 border border-neutral-700/50 rounded-xl px-4 py-3 text-sm text-neutral-100 outline-none transition-all"
                            />
                        </div>
                    </div>

                    {type === 'numeric' && (
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-neutral-300">Daily Target Number</label>
                            <input
                                type="number"
                                min="1"
                                value={target}
                                onChange={e => setTarget(e.target.value)}
                                className="w-full bg-neutral-950/50 border border-neutral-700/50 rounded-xl px-4 py-3 text-sm text-neutral-100 outline-none transition-all"
                            />
                        </div>
                    )}

                    <div className="pt-4 flex items-center justify-end gap-3 border-t border-neutral-800">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 text-sm font-medium text-neutral-300 hover:text-neutral-100 hover:bg-neutral-800 rounded-xl transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!name.trim()}
                            className="px-6 py-2.5 text-sm font-bold text-neutral-950 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 rounded-xl disabled:opacity-50 transition-all shadow-lg shadow-emerald-500/20"
                        >
                            {editHabit ? 'Save Changes' : 'Add Habit'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
