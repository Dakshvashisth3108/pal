import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { InsightAnalysisSchema } from "./src/types";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // Task A - Journal Analysis
  app.post("/api/analyze", async (req, res) => {
    try {
      const { profile, checkIn } = req.body;
      
      const prompt = `You are Pal, an AI mental wellness companion for students and exam aspirants.
Analyze this user's daily check-in and journal entry.
The user's profile: Exam focus: ${profile.examType}, Primary stressors: ${profile.stressors.join(', ')}.
Check-in data: Mood: ${checkIn.mood}, Stress: ${checkIn.stress}/5, Energy: ${checkIn.energy}/5, Sleep: ${checkIn.sleepHours}h, Confidence: ${checkIn.studyConfidence}/5.
Tags: ${checkIn.tags?.join(', ') || 'None'}.
Journal Entry: "${checkIn.journalEntry}"

Your task is to analyze this data and return a JSON object with your findings.
Keep your analysis non-clinical, empathetic, and practical. Note any burnout signals or recurring thought patterns.
If you detect ANY language suggesting severe distress, self-harm, or hopelessness, set crisisFlag to true and provide a crisisReason. Otherwise keep crisisFlag false.

You must output valid JSON strictly adhering to the schema.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              emotionalSummary: { type: Type.STRING, description: "A brief, empathetic summary of their emotional state." },
              primaryEmotion: { type: Type.STRING, description: "The single primary emotion detected." },
              likelyTriggers: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of likely triggers affecting them today." },
              thoughtPatterns: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Any cognitive thought patterns or spirals detected (e.g. comparison, catastrophizing)." },
              burnoutSignals: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Signs of burnout, if any." },
              supportiveReflection: { type: Type.STRING, description: "A kind, supportive reflection directed to the user." },
              recommendedMicroAction: { type: Type.STRING, description: "One tiny, practical step they can take tonight or tomorrow." },
              riskLevel: { type: Type.STRING, description: "One of: stable, strained, burnout-risk, high-distress" },
              crisisFlag: { type: Type.BOOLEAN },
              crisisReason: { type: Type.STRING }
            },
            required: ["emotionalSummary", "primaryEmotion", "likelyTriggers", "thoughtPatterns", "burnoutSignals", "supportiveReflection", "recommendedMicroAction", "riskLevel", "crisisFlag"]
          }
        }
      });
      
      const jsonStr = response.text || "{}";
      const parsed = JSON.parse(jsonStr);
      res.json(parsed);

    } catch (error) {
      console.error("Analysis Error:", error);
      res.status(500).json({ error: "Failed to analyze journal." });
    }
  });

  // Task B - Contextual Chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, profile, recentInsights } = req.body;
      let systemInstruction = `You are Pal, a calm, warm, empathetic AI companion for exam aspirants.
User Profile: Studying for ${profile.examType}. Biggest stressors: ${profile.stressors.join(', ')}. Preferred tone: ${profile.supportTone}.
You never diagnose, you aren't preachy, and you avoid fake-clinical language.
Act like a thoughtful older sibling/mentor. 

If you detect severe distress or hopelessness, acknowledge it calmly, drop the productivity talk, and strongly encourage them to talk to a trusted person or seek emergency help immediately.
Keep your responses relatively brief, conversational, and spaced out into short paragraphs for easy reading.`;

      if (recentInsights && recentInsights.length > 0) {
          systemInstruction += `\nRecent emotional context: ${recentInsights[0].emotionalSummary}`;
      }

      const formattedContents = messages.map((m: any) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content || " " }]
      }));

      // Strictly alternate between user and model
      let validHistory: any[] = [];
      let expectedRole = 'user';
      for (const msg of formattedContents.slice(0, -1)) {
        if (msg.role === expectedRole) {
          validHistory.push(msg);
          expectedRole = expectedRole === 'user' ? 'model' : 'user';
        } else if (validHistory.length > 0) {
           // append to previous if SAME role
           validHistory[validHistory.length - 1].parts[0].text += "\n" + msg.parts[0].text;
        } else if (msg.role === 'model') {
           // skip leading model messages
        }
      }

      // The last message in validHistory must be 'model' so the new message can be 'user'
      if (validHistory.length > 0 && validHistory[validHistory.length - 1].role === 'user') {
         validHistory.pop();
      }

      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: { systemInstruction },
        history: validHistory.length > 0 ? validHistory : undefined
      });
      
      const lastMessage = formattedContents[formattedContents.length - 1].parts[0].text;
      const response = await chat.sendMessage({ message: lastMessage });

      res.json({ text: response.text });
    } catch (error) {
      console.error("Chat Error:", error);
      res.status(500).json({ error: "Failed to generate chat response." });
    }
  });

  // Task C - Weekly Reflection
  app.post("/api/weekly-reflection", async (req, res) => {
    try {
      const { checkIns, insights, profile } = req.body;
      const prompt = `Review these recent check-ins and insights for a user studying for ${profile.examType}.
Check-ins count: ${checkIns.length}.
Please provide a short weekly reflection (about 3-4 sentences) summarizing their emotional patterns, highlighting triggers you keep seeing, and offering 1-2 realistic supportive suggestions for the upcoming week.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });

      res.json({ text: response.text });
    } catch (error) {
       console.error("Weekly Reflection Error:", error);
       res.status(500).json({ error: "Failed to generate reflection." });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
