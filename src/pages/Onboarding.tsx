import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { storage } from '@/storage';
import { UserProfile } from '@/types';
import { Badge } from '@/components/ui/badge';

const EXAM_TYPES = ['JEE', 'NEET', 'UPSC', 'GATE', 'CAT', 'Boards', 'College Exams', 'Other'];
const STRESSORS = ['Mock tests', 'Parental pressure', 'Fear of failure', 'Backlog', 'Comparison with others', 'Poor sleep', 'Low confidence', 'Uncertainty about future', 'Burnout'];
const SUPPORT_TONES = ['Gentle & soft', 'Practical & actionable', 'Motivational & pushing', 'Older sibling/mentor'];

export function Onboarding() {
  const navigate = useNavigate();
  const [examType, setExamType] = useState('');
  const [selectedStressors, setSelectedStressors] = useState<string[]>([]);
  const [supportTone, setSupportTone] = useState('');
  const [error, setError] = useState('');

  const toggleStressor = (s: string) => {
    setSelectedStressors(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const handleComplete = () => {
    if (!examType) { setError('Please select what you are preparing for.'); return; }
    if (selectedStressors.length === 0) { setError('Please select at least one stressor.'); return; }
    if (!supportTone) { setError('Please select a preferred support tone.'); return; }

    const profile: UserProfile = {
      id: uuidv4(),
      examType,
      stressors: selectedStressors,
      supportTone,
      createdAt: Date.now(),
    };

    storage.saveProfile(profile);
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-[#f8faf9] text-[#2c3e50] font-sans">
      <Card className="w-full max-w-lg border-[#eef1ef] shadow-lg rounded-[24px] bg-white animate-in slide-in-from-bottom-4 duration-500 overflow-hidden">
        <CardHeader className="text-center bg-[#fdfaf5] border-b border-[#f0e8dc] p-6 md:p-8">
          <CardTitle className="font-serif font-bold text-3xl text-[#4a3f35] italic">Welcome to Pal</CardTitle>
          <CardDescription className="text-[#a3b1a8] font-medium text-sm mt-2">Pal tailors its support to your specific challenges.</CardDescription>
        </CardHeader>
        <CardContent className="p-6 md:p-8 space-y-8">
          
          <div className="space-y-3">
            <Label className="text-[11px] font-bold text-[#8b7d6b] uppercase tracking-wider">What are you preparing for?</Label>
            <Select onValueChange={setExamType} value={examType}>
              <SelectTrigger className="rounded-xl border-[#eef1ef] bg-[#f3f6f4] h-12 focus:ring-[#6d8b74] font-medium text-[#1a2e21]">
                <SelectValue placeholder="Select an exam" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-[#eef1ef] shadow-lg">
                {EXAM_TYPES.map(e => <SelectItem key={e} value={e} className="rounded-lg">{e}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label className="text-[11px] font-bold text-[#8b7d6b] uppercase tracking-wider">What feels heaviest right now?</Label>
            <div className="flex flex-wrap gap-2">
              {STRESSORS.map(s => {
                const isSelected = selectedStressors.includes(s);
                return (
                  <Badge 
                    key={s} 
                    variant={isSelected ? "default" : "outline"}
                    className={`cursor-pointer px-3 py-2 text-xs font-bold rounded-xl transition-colors border ${isSelected ? 'bg-[#1a2e21] text-white border-[#1a2e21] shadow-md' : 'bg-white text-[#7a6e60] border-[#eef1ef] hover:bg-[#f3f6f4]'}`}
                    onClick={() => toggleStressor(s)}
                  >
                    {s}
                  </Badge>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-[11px] font-bold text-[#8b7d6b] uppercase tracking-wider">Preferred support tone</Label>
            <Select onValueChange={setSupportTone} value={supportTone}>
              <SelectTrigger className="rounded-xl border-[#eef1ef] bg-[#f3f6f4] h-12 focus:ring-[#6d8b74] font-medium text-[#1a2e21]">
                <SelectValue placeholder="Select a tone" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-[#eef1ef] shadow-lg">
                {SUPPORT_TONES.map(e => <SelectItem key={e} value={e} className="rounded-lg">{e}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {error && <p className="text-sm font-bold text-red-500 bg-[#fef2f2] p-3 rounded-xl border border-[#fce8e8]">{error}</p>}

          <Button onClick={handleComplete} className="w-full py-6 rounded-xl bg-[#6d8b74] hover:bg-[#5a7461] text-white shadow-md font-bold text-base mt-4 transition-colors">
            Set up my space
          </Button>

        </CardContent>
      </Card>
    </div>
  );
}
