import { UserProfile, DailyCheckIn, InsightAnalysis, ChatMessage, ChatSession } from '../types';

const KEYS = {
  USER_PROFILE: 'pal_user_profile',
  CHECK_INS: 'pal_check_ins',
  INSIGHTS: 'pal_insights',
  CHAT_MESSAGES: 'pal_chat_messages',
  CHAT_SESSIONS: 'pal_chat_sessions',
};

export const storage = {
  getProfile: (): UserProfile | null => {
    try {
      const data = localStorage.getItem(KEYS.USER_PROFILE);
      return data ? JSON.parse(data) : null;
    } catch { return null; }
  },
  saveProfile: (profile: UserProfile): void => {
    localStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
  },
  
  getCheckIns: (): DailyCheckIn[] => {
    try {
      const data = localStorage.getItem(KEYS.CHECK_INS);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  },
  saveCheckIn: (checkIn: DailyCheckIn): void => {
    const checkIns = storage.getCheckIns();
    checkIns.push(checkIn);
    localStorage.setItem(KEYS.CHECK_INS, JSON.stringify(checkIns));
  },

  getInsights: (): InsightAnalysis[] => {
    try {
      const data = localStorage.getItem(KEYS.INSIGHTS);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  },
  saveInsight: (insight: InsightAnalysis): void => {
    const insights = storage.getInsights();
    insights.push(insight);
    localStorage.setItem(KEYS.INSIGHTS, JSON.stringify(insights));
  },
  getInsightByCheckInId: (checkInId: string): InsightAnalysis | null => {
    return storage.getInsights().find(i => i.checkInId === checkInId) || null;
  },

  getChatSessions: (): ChatSession[] => {
    try {
      const data = localStorage.getItem(KEYS.CHAT_SESSIONS);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  },
  saveChatSession: (session: ChatSession): void => {
    const sessions = storage.getChatSessions();
    const existing = sessions.findIndex(s => s.id === session.id);
    if (existing >= 0) {
      sessions[existing] = session;
    } else {
      sessions.push(session);
    }
    localStorage.setItem(KEYS.CHAT_SESSIONS, JSON.stringify(sessions));
  },
  deleteChatSession: (id: string): void => {
    const sessions = storage.getChatSessions().filter(s => s.id !== id);
    localStorage.setItem(KEYS.CHAT_SESSIONS, JSON.stringify(sessions));
  },
  clearAll: (): void => {
    localStorage.removeItem(KEYS.USER_PROFILE);
    localStorage.removeItem(KEYS.CHECK_INS);
    localStorage.removeItem(KEYS.INSIGHTS);
    localStorage.removeItem(KEYS.CHAT_MESSAGES);
    localStorage.removeItem(KEYS.CHAT_SESSIONS);
  },
  getChatMessages: (): ChatMessage[] => {
    try {
      const data = localStorage.getItem(KEYS.CHAT_MESSAGES);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  },
  saveChatMessage: (message: ChatMessage): void => {
    const messages = storage.getChatMessages();
    messages.push(message);
    localStorage.setItem(KEYS.CHAT_MESSAGES, JSON.stringify(messages));
  },
  clearChat: (): void => {
    localStorage.removeItem(KEYS.CHAT_MESSAGES);
  }
};
