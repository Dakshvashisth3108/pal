import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { storage } from '@/storage';

export function Landing() {
  const navigate = useNavigate();

  const handleStart = () => {
    const profile = storage.getProfile();
    if (profile) {
      navigate('/dashboard');
    } else {
      navigate('/onboarding');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center animate-in fade-in duration-700 bg-[#f8faf9] text-[#2c3e50] font-sans">
      <div className="max-w-md space-y-6">
        <div className="mx-auto w-16 h-16 bg-[#6d8b74] rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
        </div>
        <h1 className="text-4xl lg:text-5xl tracking-tight font-bold text-[#1a2e21] mb-2">
          Meet Pal.
        </h1>
        <p className="text-lg text-[#7a6e60] font-medium leading-relaxed px-4">
          Your calm AI companion for exam stress, emotional check-ins, and burnout awareness.
        </p>
        
        <div className="pt-10 space-y-6">
          <Button 
            onClick={handleStart}
            size="lg" 
            className="w-full py-6 rounded-xl bg-[#6d8b74] hover:bg-[#5a7461] text-white transition-all shadow-md font-bold text-lg"
          >
            Start your journey
          </Button>
          <div className="bg-[#f3f6f4] border border-[#eef1ef] rounded-xl p-4 text-xs font-semibold text-[#8b7d6b] tracking-wide leading-relaxed shadow-sm">
            <p>LOCAL SECURE VAULT</p>
            <p className="font-medium mt-1">Your reflections stay on your device until analyzed securely.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
