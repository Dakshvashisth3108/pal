import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { storage } from '@/storage';
import { DailyCheckIn } from '@/types';
import { Layout } from '@/components/ui/Layout';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export function CheckIn() {
  const navigate = useNavigate();
  const [mood, setMood] = useState('Okay');
  const [stress, setStress] = useState([3]);
  const [energy, setEnergy] = useState([3]);
  const [sleep, setSleep] = useState([7]);
  const [confidence, setConfidence] = useState([3]);
  const [journal, setJournal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const MOODS = ['Terrible', 'Struggling', 'Okay', 'Good', 'Great'];

  const handleSubmit = async () => {
    if (!journal.trim()) { toast.error("Please add a few words to your journal."); return; }

    setIsSubmitting(true);
    const profile = storage.getProfile();
    const checkIn: DailyCheckIn = {
      id: uuidv4(),
      date: format(new Date(), 'yyyy-MM-dd'),
      mood,
      stress: stress[0],
      energy: energy[0],
      sleepHours: sleep[0],
      studyConfidence: confidence[0],
      tags: [],
      journalEntry: journal.trim(),
      createdAt: Date.now()
    };
    storage.saveCheckIn(checkIn);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, checkIn })
      });
      const data = await response.json();
      
      if (!data || data.error) throw new Error("Failed to analyze");
      
      const insight = {
        ...data,
        id: uuidv4(),
        checkInId: checkIn.id,
        createdAt: Date.now()
      };
      storage.saveInsight(insight);
      
      navigate('/insights/today');
    } catch (err) {
      console.error(err);
      toast.error("Hmm, analysis failed. Your entry is saved though.");
      navigate('/dashboard');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500 max-w-2xl mx-auto">
        <div className="px-2">
          <h1 className="text-2xl font-bold text-[#1a2e21]">Today's Check-in</h1>
          <p className="text-[#a3b1a8] font-bold text-xs uppercase tracking-widest mt-1">Daily Reflection</p>
        </div>

        <Card className="rounded-[24px] border border-[#eef1ef] shadow-sm bg-white overflow-hidden">
          <CardContent className="p-6 md:p-8 space-y-8">
            <div className="space-y-3">
              <Label className="text-[11px] font-bold text-[#8b7d6b] uppercase tracking-wider">How do you feel overall?</Label>
              <div className="flex flex-wrap gap-2">
                {MOODS.map(m => (
                  <button 
                    key={m}
                    onClick={() => setMood(m)}
                    className={`py-2 px-4 text-xs md:text-sm font-bold rounded-xl transition-colors border shadow-sm ${mood === m ? 'border-[#1a2e21] bg-[#1a2e21] text-white' : 'border-[#eef1ef] bg-white text-[#7a6e60] hover:bg-[#f3f6f4]'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-6 bg-[#f3f6f4] rounded-[24px] border border-[#eef1ef]">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Stress Level</Label>
                  <span className="text-xs font-bold text-[#1a2e21] bg-white px-2 py-0.5 rounded-md border border-[#eef1ef]">{stress[0]} / 5</span>
                </div>
                <Slider min={1} max={5} step={1} value={stress} onValueChange={setStress} className="[&>span:first-child]:bg-[#e07a5f] [&_[role=slider]]:bg-white [&_[role=slider]]:border-[#e07a5f]" />
                <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                  <span>1 (Low)</span>
                  <span>5 (High)</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Energy Level</Label>
                  <span className="text-xs font-bold text-[#1a2e21] bg-white px-2 py-0.5 rounded-md border border-[#eef1ef]">{energy[0]} / 5</span>
                </div>
                <Slider min={1} max={5} step={1} value={energy} onValueChange={setEnergy} className="[&>span:first-child]:bg-[#6d8b74] [&_[role=slider]]:bg-white [&_[role=slider]]:border-[#6d8b74]" />
                <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                  <span>1 (Low)</span>
                  <span>5 (High)</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Study Confidence</Label>
                  <span className="text-xs font-bold text-[#1a2e21] bg-white px-2 py-0.5 rounded-md border border-[#eef1ef]">{confidence[0]} / 5</span>
                </div>
                <Slider min={1} max={5} step={1} value={confidence} onValueChange={setConfidence} className="[&>span:first-child]:bg-[#d4a373] [&_[role=slider]]:bg-white [&_[role=slider]]:border-[#d4a373]" />
                <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                  <span>1 (Low)</span>
                  <span>5 (High)</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Sleep (Hours)</Label>
                  <span className="text-xs font-bold text-[#1a2e21] bg-white px-2 py-0.5 rounded-md border border-[#eef1ef]">{sleep[0]} h</span>
                </div>
                <Slider min={0} max={14} step={0.5} value={sleep} onValueChange={setSleep} className="[&>span:first-child]:bg-[#7a6e60] [&_[role=slider]]:bg-white [&_[role=slider]]:border-[#7a6e60]" />
                <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                  <span>0h</span>
                  <span>14h</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-[11px] font-bold text-[#8b7d6b] uppercase tracking-wider">Empty your mind</Label>
              <Textarea 
                placeholder="What stressed you most today? What thought kept repeating?" 
                className="min-h-[160px] resize-none bg-[#fdfaf5] border-[#f0e8dc] text-[#4a3f35] placeholder:text-[#a3b1a8] rounded-2xl focus-visible:ring-[#d4a373] font-medium"
                value={journal}
                onChange={(e) => setJournal(e.target.value)}
              />
            </div>

            <Button 
              onClick={handleSubmit} 
              disabled={isSubmitting}
              className="w-full py-6 rounded-xl bg-[#6d8b74] hover:bg-[#5a7461] text-white shadow-md font-bold text-base transition-colors"
            >
              {isSubmitting ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Analyzing respectfully...</> : 'Save & Analyze'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
