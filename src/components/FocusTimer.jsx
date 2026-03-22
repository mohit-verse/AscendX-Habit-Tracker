import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, X, CheckCircle2, Clock } from 'lucide-react';

export function FocusTimer({ habitName, target, onComplete, onClose }) {
    const [seconds, setSeconds] = useState(0);
    const [isActive, setIsActive] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        if (isActive && !isFinished) {
            timerRef.current = setInterval(() => {
                setSeconds(prev => prev + 1);
            }, 1000);
        } else {
            clearInterval(timerRef.current);
        }
        return () => clearInterval(timerRef.current);
    }, [isActive, isFinished]);

    const formatTime = (sec) => {
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        return `${h > 0 ? h + ':' : ''}${m < 10 && h > 0 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const handleFinish = () => {
        setIsFinished(true);
        setIsActive(false);
    };

    const handleConfirm = () => {
        const minutes = Math.floor(seconds / 60);
        onComplete(minutes);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-sm">
            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 w-full max-w-sm shadow-2xl relative overflow-hidden flex flex-col items-center gap-6">
                <button onClick={onClose} className="absolute top-4 right-4 text-neutral-500 hover:text-neutral-300">
                    <X className="w-6 h-6" />
                </button>

                <div className="text-center">
                    <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] mb-2">Focus Session Active</p>
                    <h3 className="text-xl font-black text-neutral-100 uppercase tracking-widest">{habitName}</h3>
                </div>

                <div className="relative w-48 h-48 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-neutral-800" />
                    <div
                        className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin-slow"
                        style={{ display: isActive ? 'block' : 'none' }}
                    />
                    <span className="text-4xl font-black font-mono text-neutral-100 tracking-tighter">
                        {formatTime(seconds)}
                    </span>
                </div>

                {!isFinished ? (
                    <div className="flex items-center gap-4 w-full">
                        <button
                            onClick={() => setIsActive(!isActive)}
                            className={`flex-1 h-14 rounded-2xl flex items-center justify-center gap-2 font-bold uppercase tracking-wider transition-all ${isActive ? 'bg-neutral-800 text-neutral-400 border border-neutral-700' : 'bg-emerald-500 text-neutral-950 shadow-lg shadow-emerald-500/20'}`}
                        >
                            {isActive ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                            {isActive ? 'Pause' : 'Resume'}
                        </button>
                        <button
                            onClick={handleFinish}
                            className="w-14 h-14 rounded-2xl bg-neutral-800 border border-neutral-700 flex items-center justify-center text-rose-500 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all"
                        >
                            <CheckCircle2 className="w-6 h-6" />
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4 w-full">
                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl text-center">
                            <p className="text-xs font-bold text-emerald-400 mb-1 uppercase tracking-widest">Session Complete</p>
                            <p className="text-lg font-black text-neutral-100">{Math.floor(seconds / 60)} Minutes Tracked</p>
                        </div>
                        <button
                            onClick={handleConfirm}
                            className="h-14 bg-emerald-500 text-neutral-950 rounded-2xl font-black uppercase tracking-[0.2em] shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all"
                        >
                            Commit to Log
                        </button>
                    </div>
                )}

                <div className="flex items-center gap-2 text-neutral-500">
                    <Clock className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Engine Status: Optimized</span>
                </div>
            </div>
        </div>
    );
}
