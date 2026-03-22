import React from 'react';
import { Activity, LayoutDashboard, Settings, PieChart, Users, ShieldAlert } from 'lucide-react';
import { cn } from '../utils/utils';

export function Sidebar({ currentTab, setCurrentTab, isAdmin }) {
    return (
        <aside className="hidden md:flex flex-col w-60 border-r border-neutral-800 bg-neutral-900/50 backdrop-blur-md p-5 pb-4 h-full shrink-0">
            <div className="flex items-center gap-3 mb-10">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
                    <Activity className="text-neutral-950 w-6 h-6" />
                </div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400 truncate">
                    AscendX
                </h1>
            </div>

            <nav className="flex-1 space-y-1.5">
                {!isAdmin && (
                    <>
                        <NavItem
                            icon={LayoutDashboard}
                            label="Dashboard"
                            active={currentTab === 'dashboard'}
                            onClick={() => setCurrentTab('dashboard')}
                        />
                        <NavItem
                            icon={PieChart}
                            label="Advanced Analytics"
                            active={currentTab === 'analytics'}
                            onClick={() => setCurrentTab('analytics')}
                        />
                        <NavItem
                            icon={Users}
                            label="Community"
                            active={currentTab === 'community'}
                            onClick={() => setCurrentTab('community')}
                        />
                    </>
                )}
                <NavItem
                    icon={Settings}
                    label="Settings"
                    active={currentTab === 'settings'}
                    onClick={() => setCurrentTab('settings')}
                />
                {isAdmin && (
                    <NavItem
                        icon={ShieldAlert}
                        label="Admin System"
                        active={currentTab === 'admin'}
                        onClick={() => setCurrentTab('admin')}
                    />
                )}
            </nav>

            <div className="mt-auto pt-4 border-t border-neutral-800/50">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1">Status</p>
                    <p className="text-[11px] text-neutral-400 leading-tight">All systems online. Engine calibrated.</p>
                </div>
            </div>
        </aside>
    );
}

function NavItem({ icon: Icon, label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300",
                active ? "bg-emerald-500/10 text-emerald-400" : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50"
            )}>
            <Icon className="w-5 h-5 shrink-0" />
            <span className="truncate">{label}</span>
        </button>
    );
}
