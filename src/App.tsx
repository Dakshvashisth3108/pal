import React, { useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { Onboarding } from './pages/Onboarding';
import { CheckIn } from './pages/CheckIn';
import { TodayInsight } from './pages/TodayInsight';
import { Chat } from './pages/Chat';
import { Dashboard } from './pages/Dashboard';
import { Toaster } from '@/components/ui/sonner';
import { storage } from './storage';

export default function App() {
  const navigate = useNavigate();

  useEffect(() => {
    const profile = storage.getProfile();
    const path = window.location.pathname;
    if (path === '/' && profile) {
      navigate('/dashboard', { replace: true });
    } else if (path === '/' && !profile) {
      navigate('/onboarding', { replace: true });
    } else if (path !== '/' && path !== '/onboarding' && !profile) {
      navigate('/onboarding', { replace: true });
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans selection:bg-neutral-200">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/checkin" element={<CheckIn />} />
        <Route path="/insights/today" element={<TodayInsight />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
      <Toaster position="top-center" richColors />
    </div>
  );
}
