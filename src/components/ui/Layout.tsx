import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, NotebookPen, MessageCircle, ShieldAlert } from 'lucide-react';
import { storage } from '@/storage';

export function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: Home },
    { name: 'Check In', path: '/checkin', icon: NotebookPen },
    { name: 'Chat', path: '/chat', icon: MessageCircle },
  ];

  return (
    <div className="min-h-screen bg-[#f8faf9] text-[#2c3e50] font-sans pb-24">
      <header className="sticky top-0 z-10 bg-[#f8faf9]/90 backdrop-blur-md px-4 py-4 md:py-6 max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
          <div className="w-10 h-10 bg-[#6d8b74] rounded-xl flex items-center justify-center shadow-sm">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-xl font-bold tracking-tight text-[#1a2e21]">Pal</h1>
            <p className="text-xs text-[#6d8b74] font-medium tracking-wide border-0 m-0">Exam Wellness Companion</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-[#e5e7eb] shadow-sm">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Local Secure Vault</span>
          </div>
          <button 
            onClick={() => { storage.clearAll(); window.location.href = '/'; }}
            className="text-[10px] font-bold text-[#e07a5f] hover:bg-[#fff5f5] px-2 py-1 rounded-lg transition-colors border border-transparent hover:border-[#fce8e8]"
          >
            RESET
          </button>
          <div className="w-10 h-10 rounded-full bg-[#d0c9c0] border-2 border-white shadow-sm flex items-center justify-center font-bold text-white tracking-widest text-sm">ME</div>
        </div>
      </header>
      
      <main className="max-w-4xl mx-auto p-4 md:p-6 lg:p-8">
        {children}
      </main>

      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md bg-white border border-[#eef1ef] rounded-full shadow-lg flex justify-around p-2 z-10">
        {navItems.map(item => {
          const isActive = location.pathname.startsWith(item.path);
          const Icon = item.icon;
          return (
            <button 
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${isActive ? 'bg-[#f3f6f4] text-[#1a2e21] font-bold' : 'text-[#a3b1a8] hover:text-[#6d8b74]'}`}
            >
              <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
              {isActive && <span className="text-xs tracking-wide">{item.name}</span>}
            </button>
          );
        })}
      </nav>
      
      <footer className="mt-8 mb-20 flex flex-col sm:flex-row items-center justify-between px-4 max-w-4xl mx-auto gap-4">
        <p className="text-[10px] text-gray-400 text-center sm:text-left">Pal is a wellness companion, not a medical professional.<br className="hidden sm:block" /> If you're in distress, please seek human help.</p>
        <button className="flex items-center gap-2 bg-[#fdf2f2] px-4 py-2 rounded-xl text-[#b91c1c] text-xs font-bold border border-[#fee2e2] shadow-sm whitespace-nowrap">
          <ShieldAlert size={14} />
          CRISIS SUPPORT
        </button>
      </footer>
    </div>
  );
}
