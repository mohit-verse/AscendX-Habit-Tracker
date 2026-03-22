import React from 'react';

export function CircularProgress({ progress = 0, size = 120, strokeWidth = 10 }) {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (progress / 100) * circumference;

    return (
        <div className="relative flex items-center justify-center transition-all duration-500 ease-out" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90 w-full h-full">
                {/* Background Track */}
                <circle
                    className="text-neutral-800"
                    strokeWidth={strokeWidth}
                    stroke="currentColor"
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />
                {/* Progress Glow Definition */}
                <defs>
                    <linearGradient id="gradientPrefix" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10b981" /> {/* emerald-500 */}
                        <stop offset="100%" stopColor="#06b6d4" /> {/* cyan-500 */}
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                {/* Progress Value */}
                <circle
                    className="transition-all duration-1000 ease-out drop-shadow-lg"
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke="url(#gradientPrefix)"
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                    filter="url(#glow)"
                />
            </svg>
            {/* Center Text - Only show if size is large enough */}
            {size > 50 && (
                <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 drop-shadow">
                        {Math.round(progress)}
                    </span>
                </div>
            )}
        </div>
    );
}
