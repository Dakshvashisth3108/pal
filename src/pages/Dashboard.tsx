import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/ui/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { storage } from '@/storage';
import { DailyCheckIn, InsightAnalysis, UserProfile } from '@/types';
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip } from 'recharts';
import { CalendarDays, Flame, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Dashboard() {
  const navigate = useNavigate();
  const [checkIns, setCheckIns] = useState<DailyCheckIn[]>([]);
  const [insights, setInsights] = useState<InsightAnalysis[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [reflection, setReflection] = useState<string>('');
  const [isLoadingReflection, setIsLoadingReflection] = useState(false);

  useEffect(() => {
    setProfile(storage.getProfile());
    const loadedCheckIns = storage.getCheckIns();
    setCheckIns(loadedCheckIns);
    setInsights(storage.getInsights());

    if (loadedCheckIns.length > 0 && !reflection) {
      loadReflection(loadedCheckIns, storage.getInsights(), storage.getProfile());
    }
  }, []);

  const loadReflection = async (ci: DailyCheckIn[], ins: InsightAnalysis[], prof: UserProfile | null) => {
    setIsLoadingReflection(true);
    try {
      const response = await fetch('/api/weekly-reflection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkIns: ci.slice(-7), insights: ins.slice(-7), profile: prof })
      });
      const data = await response.json();
      if (data.text) setReflection(data.text);
    } catch(err) {
      console.error(err);
    } finally {
      setIsLoadingReflection(false);
    }
  };

  const chartData = checkIns.slice(-7).map((c, i) => ({
    name: 'Day ' + (i+1),
    stress: c.stress,
    energy: c.energy
  }));

  const hasData = checkIns.length > 0;

  return (
    <Layout>
      <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700 pb-12">
        <div>
          <h1 className="text-2xl font-serif text-neutral-800">Your Patterns</h1>
          <p className="text-neutral-500 font-light text-sm mt-1">Gaining clarity on your energy and stress over time.</p>
        </div>

        {!hasData ? (
          <Card className="rounded-[24px] border border-[#eef1ef] shadow-sm bg-white">
            <CardContent className="p-8 text-center space-y-4">
              <CalendarDays className="w-12 h-12 text-[#d0c9c0] mx-auto" />
              <div className="text-[#a3b1a8]">You haven't logged any check-ins yet.</div>
              <Button onClick={() => navigate('/checkin')} className="rounded-xl px-8 bg-[#6d8b74] hover:bg-[#5a7461] text-white shadow-md font-bold">
                Log today
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Trend/Burnout Card */}
            <Card className="rounded-[24px] border border-[#eef1ef] shadow-sm bg-white col-span-1 md:col-span-7 row-span-2 overflow-hidden flex flex-col">
              <CardContent className="p-6 flex-1 flex flex-col">
                <h2 className="font-bold text-sm text-[#1a2e21] mb-4 uppercase tracking-wider">Weekly Pattern</h2>
                
                <div className="h-[180px] w-full mt-auto mb-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                      <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #eef1ef', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                      <YAxis hide domain={[0, 5]} />
                      <Line type="monotone" dataKey="stress" stroke="#e07a5f" strokeWidth={3} dot={{r:4, fill: '#e07a5f'}} name="Stress" />
                      <Line type="monotone" dataKey="energy" stroke="#6d8b74" strokeWidth={3} dot={{r:4, fill: '#6d8b74'}} name="Energy" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="flex justify-between items-center bg-[#f3f6f4] py-2 px-4 rounded-xl border border-[#eef1ef]">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#e07a5f]" /> <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Stress</span></div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#6d8b74]" /> <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Energy</span></div>
                </div>
              </CardContent>
            </Card>

            <div className="col-span-1 md:col-span-5 grid grid-cols-2 gap-4">
              <div className="bg-[#f3f6f4] p-6 rounded-[24px] border border-[#eef1ef] shadow-sm flex flex-col justify-center">
                <div className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-1">Avg Sleep</div>
                <div className="text-3xl font-bold text-[#1a2e21]">
                  {(checkIns.reduce((a,b) => a + b.sleepHours, 0) / checkIns.length).toFixed(1)}h
                </div>
              </div>
              <div className="bg-[#f3f6f4] p-6 rounded-[24px] border border-[#eef1ef] shadow-sm flex flex-col justify-center">
                <div className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-1">Entries</div>
                <div className="text-3xl font-bold text-[#1a2e21]">{checkIns.length}</div>
              </div>
            </div>

            <Card className="rounded-[24px] shadow-xl bg-[#fdfaf5] border border-[#f0e8dc] col-span-1 md:col-span-12 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4">
                  <span className="bg-white px-3 py-1 rounded-full text-[10px] font-bold text-[#b8860b] border border-[#f0e8dc]">AI ANALYSIS</span>
               </div>
              <CardContent className="p-8 space-y-4">
                <h2 className="text-2xl font-serif font-bold text-[#4a3f35] mb-2 italic">Weekly Synthesis</h2>
                {isLoadingReflection ? (
                  <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
                    <Loader2 className="w-5 h-5 animate-spin text-[#d4a373]" />
                    <span className="text-sm font-medium text-[#8b7d6b]">Pal is reviewing your week...</span>
                  </div>
                ) : (
                  <p className="text-sm text-[#7a6e60] leading-relaxed whitespace-pre-wrap font-medium">
                    {reflection || "No reflection available yet."}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
}
