import React from 'react';
import { LayoutDashboard, PieChart, Users, Settings, Plus, Activity } from 'lucide-react';

export function Layout({ sidebar, children, currentTab, setCurrentTab, onAddHabit }) {
    return (
        <div className="h-screen w-full bg-neutral-950 text-neutral-50 font-sans flex overflow-hidden selection:bg-emerald-500/30">
            {sidebar}

            <main className="flex-1 min-w-0 h-full flex flex-col relative overflow-hidden">
                {/* Mobile Header */}
                <header className="md:hidden flex items-center justify-between p-4 border-b border-neutral-800 bg-neutral-900/50 backdrop-blur-md shrink-0">
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
                        AscendX
                    </h1>
                </header>

                {/* Global Content Container */}
                <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col overflow-hidden p-4 md:p-6 md:pb-4">
                    {children}
                </div>

                {/* Mobile Bottom Navigation */}
                <nav className="md:hidden flex items-center justify-around p-2 border-t border-neutral-800 bg-neutral-900/80 backdrop-blur-xl shrink-0 pb-6">
                    <MobileNavItem
                        icon={LayoutDashboard}
                        active={currentTab === 'dashboard'}
                        onClick={() => setCurrentTab('dashboard')}
                    />
                    <MobileNavItem
                        icon={PieChart}
                        active={currentTab === 'analytics'}
                        onClick={() => setCurrentTab('analytics')}
                    />

                    {/* Prominent Add Button */}
                    <button
                        onClick={onAddHabit}
                        className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 -mt-8 border-4 border-neutral-950"
                    >
                        <Plus className="text-neutral-950 w-6 h-6 stroke-[3]" />
                    </button>

                    <MobileNavItem
                        icon={Users}
                        active={currentTab === 'community'}
                        onClick={() => setCurrentTab('community')}
                    />
                    <MobileNavItem
                        icon={Settings}
                        active={currentTab === 'settings'}
                        onClick={() => setCurrentTab('settings')}
                    />
                </nav>
            </main>
        </div>
    );
}

function MobileNavItem({ icon: Icon, active, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`p-3 rounded-2xl transition-all ${active ? 'bg-emerald-500/10 text-emerald-400 scale-110' : 'text-neutral-500'}`}
        >
            <Icon className="w-6 h-6" />
        </button>
    );
}
