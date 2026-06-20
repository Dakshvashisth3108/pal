import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/ui/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { storage } from '@/storage';
import { InsightAnalysis } from '@/types';
import { AlertCircle, Brain, Sparkles, ArrowRight, ShieldAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from '@/components/ui/button';

export function TodayInsight() {
  const navigate = useNavigate();
  const [insight, setInsight] = useState<InsightAnalysis | null>(null);

  useEffect(() => {
    const insights = storage.getInsights();
    if (insights.length > 0) {
      setInsight(insights[insights.length - 1]);
    } else {
      navigate('/dashboard');
    }
  }, [navigate]);

  if (!insight) return null;

  return (
    <Layout>
      <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700">
        <div>
          <h1 className="text-2xl font-serif text-neutral-800">Your Insight</h1>
          <p className="text-neutral-500 font-light text-sm mt-1">Here is what Pal noticed from your check-in.</p>
        </div>

        {insight.crisisFlag && (
          <Alert variant="destructive" className="border-red-200 bg-red-50 text-red-900">
            <ShieldAlert className="h-4 w-4" color="#7f1d1d" />
            <AlertTitle className="font-medium text-red-900">Pal's Note on Your Safety</AlertTitle>
            <AlertDescription className="text-sm mt-2 opacity-90">
              Your recent entry indicated feelings of severe distress. Pal is just an AI and cannot provide the human help you deserve. Please reach out to a trusted friend, family member, or a local crisis helpline. You don't have to carry this alone.
            </AlertDescription>
          </Alert>
        )}

        <Card className="rounded-[24px] bg-[#fdfaf5] border border-[#f0e8dc] shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 hidden sm:block">
            <span className="bg-white px-3 py-1 rounded-full text-[10px] font-bold text-[#b8860b] border border-[#f0e8dc]">AI ANALYSIS</span>
          </div>

          <CardContent className="p-6 md:p-8 space-y-8">
            <div className="mb-6">
              <h2 className="text-2xl font-serif font-bold text-[#4a3f35] mb-2 italic flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#d4a373]" />
                What I noticed today...
              </h2>
              <p className="text-sm font-medium text-[#7a6e60] leading-relaxed break-words whitespace-pre-wrap">
                {insight.supportiveReflection}
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl border border-[#f0e8dc] shadow-sm space-y-1">
                <span className="text-[10px] uppercase text-[#8b7d6b] font-bold tracking-widest block">Primary Emotion</span>
                <p className="text-sm font-bold text-[#4a3f35] capitalize">{insight.primaryEmotion}</p>
              </div>
              <div className={`p-4 rounded-xl shadow-sm space-y-1 ${insight.riskLevel === 'stable' ? 'bg-[#f3f6f4] border border-[#eef1ef]' : 'bg-[#fff5f5] border border-[#fce8e8]'}`}>
                <span className={`text-[10px] uppercase font-bold tracking-widest block ${insight.riskLevel === 'stable' ? 'text-gray-400' : 'text-red-400'}`}>Risk Level</span>
                <p className={`text-sm font-bold capitalize ${
                  insight.riskLevel === 'stable' ? 'text-[#1a2e21]' :
                  insight.riskLevel === 'strained' ? 'text-orange-600' : 'text-red-600'
                }`}>
                  {insight.riskLevel.replace('-', ' ')}
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {insight.likelyTriggers.length > 0 && (
                <div className="flex gap-4">
                  <div className="w-1 h-auto bg-[#d4a373] rounded-full shrink-0"></div>
                  <div>
                    <p className="text-[11px] font-bold text-[#8b7d6b] uppercase tracking-wider mb-1">Potential Triggers</p>
                    <p className="text-sm font-medium text-[#4a3f35]">{insight.likelyTriggers.join(', ')}</p>
                  </div>
                </div>
              )}
              
              <div className="flex gap-4">
                <div className="w-1 h-auto bg-[#6d8b74] rounded-full shrink-0"></div>
                <div>
                  <p className="text-[11px] font-bold text-[#8b7d6b] uppercase tracking-wider mb-1">Micro-Action for tonight</p>
                  <p className="text-sm font-medium text-[#4a3f35]">{insight.recommendedMicroAction}</p>
                </div>
              </div>
            </div>

            {insight.thoughtPatterns.length > 0 && (
              <div className="pt-6 border-t border-[#f0e8dc]">
                <h2 className="font-bold text-sm text-[#1a2e21] mb-3 uppercase tracking-wider">Identified Patterns</h2>
                <div className="flex flex-wrap gap-2">
                  {insight.thoughtPatterns.map(t => (
                    <span key={t} className="px-3 py-1.5 bg-white rounded-full text-[11px] font-bold border border-[#eef1ef] text-[#4a3f35] shadow-sm">
                      #{t.replace(/\s+/g, '')}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            <div className="mt-8 pt-6 border-t border-[#f0e8dc] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#6d8b74] flex items-center justify-center text-white text-[12px] font-bold shadow-sm">Pal</div>
                <p className="text-sm text-[#7a6e60] italic font-medium">"I'm here if you want to talk."</p>
              </div>
              <Button onClick={() => navigate('/chat')} className="rounded-xl px-6 bg-[#1a2e21] hover:bg-[#2c4e38] text-white shadow-md font-bold transition-colors">
                Chat
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
