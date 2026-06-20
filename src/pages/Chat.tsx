import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Layout } from '@/components/ui/Layout';
import { Card } from '@/components/ui/card';
import { storage } from '@/storage';
import { ChatMessage, ChatSession } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Send, Plus, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

export function Chat() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Legacy migration
    const legacyMsgs = storage.getChatMessages();
    let loadedSessions = storage.getChatSessions();
    if (legacyMsgs.length > 0 && loadedSessions.length === 0) {
      const session: ChatSession = { id: uuidv4(), title: 'First Conversation', updatedAt: Date.now(), messages: legacyMsgs };
      storage.saveChatSession(session);
      loadedSessions = [session];
      storage.clearChat(); // clear legacy
    }

    if (loadedSessions.length === 0) {
      const newSession: ChatSession = {
        id: uuidv4(),
        title: 'New Conversation',
        updatedAt: Date.now(),
        messages: [{
          id: uuidv4(),
          role: 'assistant',
          content: "Hi. I'm here. How are you feeling right now?",
          timestamp: Date.now()
        }]
      };
      storage.saveChatSession(newSession);
      loadedSessions = [newSession];
    }
    
    loadedSessions.sort((a,b) => b.updatedAt - a.updatedAt);
    setSessions(loadedSessions);
    setCurrentSessionId(loadedSessions[0].id);
  }, []);

  const currentSession = sessions.find(s => s.id === currentSessionId);
  const messages = currentSession?.messages || [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'auto' });
    }
  }, [messages, isTyping]);

  const handleNewChat = () => {
    const newSession: ChatSession = {
      id: uuidv4(),
      title: 'New Conversation',
      updatedAt: Date.now(),
      messages: [{
        id: uuidv4(),
        role: 'assistant',
        content: "Hi. How can I support you right now?",
        timestamp: Date.now()
      }]
    };
    storage.saveChatSession(newSession);
    
    const updated = [newSession, ...sessions];
    updated.sort((a,b) => b.updatedAt - a.updatedAt);
    setSessions(updated);
    setCurrentSessionId(newSession.id);
    setShowHistory(false);
  };

  const handleSend = async () => {
    if (!input.trim() || !currentSessionId) return;
    
    const userMsg: ChatMessage = { id: uuidv4(), role: 'user', content: input.trim(), timestamp: Date.now() };
    const newMessages = [...messages, userMsg];
    
    // Update session title on first message
    let title = currentSession!.title;
    if (messages.length <= 1) {
      title = input.trim().slice(0, 25) + (input.length > 25 ? '...' : '');
    }

    const updatedSession = { ...currentSession!, title, messages: newMessages, updatedAt: Date.now() };
    setSessions(prev => prev.map(s => s.id === currentSessionId ? updatedSession : s).sort((a,b) => b.updatedAt - a.updatedAt));
    storage.saveChatSession(updatedSession);
    
    setInput('');
    setIsTyping(true);

    try {
      const profile = storage.getProfile();
      const insights = storage.getInsights().slice(-2);
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, profile, recentInsights: insights })
      });
      const data = await response.json();
      
      if (!data || data.error) throw new Error("Failed to generate response");
      
      const assistantMsg: ChatMessage = { 
        id: uuidv4(), role: 'assistant', content: data.text, timestamp: Date.now() 
      };
      
      const nextSessionState = { ...updatedSession, messages: [...newMessages, assistantMsg], updatedAt: Date.now() };
      setSessions(prev => prev.map(s => s.id === currentSessionId ? nextSessionState : s).sort((a,b) => b.updatedAt - a.updatedAt));
      storage.saveChatSession(nextSessionState);
    } catch(err) {
      toast.error("Pal is having trouble connecting right now.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!currentSession) return <Layout><div /></Layout>;

  return (
    <Layout>
      <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-500 max-w-4xl mx-auto md:flex-row gap-4 relative">
        
        {/* History Sidebar (Desktop) / Drawer (Mobile) */}
        <div className={`
          absolute md:static top-0 left-0 w-full md:w-64 h-full bg-[#f3f6f4] rounded-[24px] border border-[#eef1ef] flex flex-col transition-transform duration-300 z-10
          ${showHistory ? 'translate-x-0' : '-translate-x-[110%] md:translate-x-0'}
        `}>
          <div className="p-4 flex items-center justify-between border-b border-[#eef1ef]">
            <h3 className="font-bold text-[#1a2e21] flex items-center gap-2">
              <MessageSquare className="w-4 h-4" /> History
            </h3>
            <div className="flex gap-2">
              <Button size="icon" variant="ghost" onClick={handleNewChat} className="h-8 w-8 text-[#6d8b74] hover:bg-[#eaf0ec]">
                <Plus className="w-5 h-5" />
              </Button>
              <Button size="icon" variant="ghost" onClick={() => setShowHistory(false)} className="h-8 w-8 md:hidden text-gray-500">
                &times;
              </Button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {sessions.map(s => (
              <button
                key={s.id}
                onClick={() => { setCurrentSessionId(s.id); setShowHistory(false); }}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium truncate transition-colors ${
                  s.id === currentSessionId ? 'bg-[#1a2e21] text-white shadow-sm' : 'text-[#7a6e60] hover:bg-[#eaf0ec]'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <Card className="flex flex-col h-full bg-[#1a2e21] rounded-[24px] p-4 sm:p-6 shadow-xl border-none flex-1 overflow-hidden min-w-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-lg pl-2 font-serif italic truncate">{currentSession.title}</h2>
            <Button variant="ghost" size="sm" onClick={() => setShowHistory(true)} className="md:hidden text-[#a3b1a8] hover:text-white hover:bg-[#2c4e38]">
              History
            </Button>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 mb-4 space-y-4">
            {messages.map(m => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-4 py-3 text-xs sm:text-sm ${
                  m.role === 'user' 
                  ? 'bg-[#2c4e38] text-white rounded-2xl rounded-br-none' 
                  : 'bg-[#243d2c] text-[#a3b1a8] leading-relaxed rounded-2xl rounded-bl-none'
                }`}>
                  <p className="whitespace-pre-wrap font-medium">{m.content}</p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="max-w-[85%] px-4 py-3 bg-[#243d2c] rounded-2xl rounded-bl-none flex items-center">
                  <Loader2 className="w-4 h-4 animate-spin text-[#6d8b74]" />
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
          
          <div className="relative mt-auto">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Talk to Pal..."
              className="w-full bg-[#0d1a12] border-none rounded-xl py-6 px-4 pr-12 text-sm text-white placeholder:text-gray-600 focus-visible:ring-1 focus-visible:ring-[#6d8b74] focus-visible:ring-offset-0"
            />
            <Button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              size="icon"
              variant="ghost"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6d8b74] hover:text-[#8ba792] hover:bg-transparent"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </Card>

      </div>
    </Layout>
  );
}
