
import React from 'react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  companyName: string;
  isCollapsed: boolean;
  toggleSidebar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, companyName, isCollapsed, toggleSidebar }) => {
  const menuItems = [
    { 
      id: AppView.JOB_SETUP, 
      label: 'New Interview', 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      ) 
    },
    { 
      id: AppView.HR_DASHBOARD, 
      label: 'Dashboard', 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ) 
    },
    { 
      id: AppView.CANDIDATE_HISTORY, 
      label: 'Candidates', 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ) 
    },
    { 
      id: AppView.SETTINGS, 
      label: 'Settings', 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ) 
    },
  ];

  return (
    <aside className={`${isCollapsed ? 'w-20' : 'w-72'} bg-slate-950 text-slate-300 flex flex-col h-screen fixed left-0 top-0 shadow-2xl z-50 print:hidden border-r border-slate-900 transition-all duration-300`}>
       {/* Toggle Button */}
       <button 
          onClick={toggleSidebar}
          className="absolute -right-3 top-12 bg-brand-red text-white p-1.5 rounded-full shadow-lg hover:bg-rose-600 transition-all z-50 border border-slate-800 focus:outline-none"
       >
          {isCollapsed ? (
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
          ) : (
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
          )}
       </button>

       <div className={`transition-all duration-300 ${isCollapsed ? 'p-4 flex justify-center' : 'p-8 pb-4'}`}>
          <div className="flex items-center gap-4 mb-2 overflow-hidden whitespace-nowrap">
             <div className="w-10 h-10 min-w-[2.5rem] bg-gradient-to-br from-brand-red to-rose-700 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-rose-900/50 text-lg">
                {companyName.charAt(0)}
             </div>
             <div className={`transition-all duration-300 ${isCollapsed ? 'opacity-0 w-0 hidden' : 'opacity-100'}`}>
                <span className="text-xl font-bold tracking-tight text-white block leading-none mb-1">{companyName}</span>
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">RecruitOS</span>
             </div>
          </div>
       </div>

       <div className="flex-grow py-8 px-4 space-y-2 overflow-x-hidden">
          {menuItems.map(item => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id)}
                title={isCollapsed ? item.label : ''}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-4 px-4'} py-3.5 rounded-xl transition-all duration-300 group ${
                  isActive 
                    ? 'bg-brand-red text-white shadow-lg shadow-rose-900/40' 
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <div className={`${isActive ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'}`}>
                    {item.icon}
                </div>
                <span className={`font-medium text-sm tracking-wide whitespace-nowrap transition-all duration-300 ${isCollapsed ? 'hidden opacity-0 w-0' : 'block opacity-100'}`}>
                    {item.label}
                </span>
                {isActive && !isCollapsed && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-glow"></div>
                )}
              </button>
            )
          })}
       </div>

       <div className={`p-6 border-t border-slate-900 overflow-hidden whitespace-nowrap ${isCollapsed ? 'flex justify-center' : ''}`}>
          {isCollapsed ? (
             <div className="w-2 h-2 rounded-full bg-green-500 shadow-glow mb-2" title="System Operational"></div>
          ) : (
             <>
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 shadow-glow"></div>
                    <span className="text-xs font-medium text-slate-500">System Operational</span>
                </div>
                <p className="text-[10px] text-slate-600 mt-2">v2.0.0 • Secure Encrypted</p>
             </>
          )}
       </div>
    </aside>
  );
};
