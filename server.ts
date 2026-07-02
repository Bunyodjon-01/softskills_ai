import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import dotenv from "dotenv";
import http from "http";
import { WebSocketServer } from "ws";

dotenv.config();

const app = express();
const PORT = 3000;


// Initialize GoogleGenAI client (lazy initialization / safe key checking)
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY is not defined in the environment.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "MOCK_KEY",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

app.use(express.json({ limit: "50mb" }));

// In-memory store for verification codes and temporary session states
const authStore = new Map<string, { code: string; name: string; username: string; expiresAt: number }>();

// 1. Onboarding & Auth Endpoints
app.post("/api/auth/send-code", (req, res) => {
  const { email, name, username } = req.body;
  if (!email || !name || !username) {
    return res.status(400).json({ error: "Email, name, and username are required." });
  }

  // Generate a 6-digit numeric verification code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes expiry

  authStore.set(email.toLowerCase(), { code, name, username, expiresAt });

  console.log(`[AUTH] Verification code for ${email}: ${code}`);

  // Return the code in response as well so the user gets a seamless verification in this preview environment.
  res.json({
    success: true,
    message: "Verification code generated and sent.",
    demoCode: code, // Shared for visual ease-of-use in dev envs
  });
});

app.post("/api/auth/verify-code", (req, res) => {
  const { email, code, role } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: "Email and verification code are required." });
  }

  const record = authStore.get(email.toLowerCase());
  if (!record) {
    return res.status(400).json({ error: "No verification request found for this email." });
  }

  if (Date.now() > record.expiresAt) {
    authStore.delete(email.toLowerCase());
    return res.status(400).json({ error: "Verification code has expired." });
  }

  if (record.code !== code) {
    return res.status(400).json({ error: "Invalid verification code. Please try again." });
  }

  // Successful verification
  authStore.delete(email.toLowerCase());
  res.json({
    success: true,
    user: {
      email: email.toLowerCase(),
      name: record.name,
      username: record.username,
      role: role || "IT Professional",
    },
  });
});

// Helper prompt function using standard genai SDK pattern
async function callGemini(systemInstruction: string, userPrompt: string) {
  const ai = getGeminiClient();
  let responseText = "";
  let errorMsg = "";

  // Try gemini-3.5-flash first
  try {
    console.log("Calling Gemini API with model: gemini-3.5-flash");
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
      },
    });
    if (response.text) {
      responseText = response.text;
    } else {
      throw new Error("No response text from gemini-3.5-flash");
    }
  } catch (error: any) {
    console.error("Primary model gemini-3.5-flash failed:", error?.message || error);
    errorMsg = error?.message || "gemini-3.5-flash failed";
    
    // Fallback to gemini-3.1-flash-lite
    try {
      console.log("Calling Gemini API with fallback model: gemini-3.1-flash-lite");
      const fallbackResponse = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: userPrompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
          responseMimeType: "application/json",
        },
      });
      if (fallbackResponse.text) {
        responseText = fallbackResponse.text;
      } else {
        throw new Error("No response text from gemini-3.1-flash-lite");
      }
    } catch (fallbackError: any) {
      console.error("Fallback model gemini-3.1-flash-lite also failed:", fallbackError?.message || fallbackError);
      errorMsg += ` / Fallback gemini-3.1-flash-lite failed: ${fallbackError?.message || fallbackError}`;
    }
  }

  if (responseText) {
    try {
      return JSON.parse(responseText);
    } catch (parseError: any) {
      console.error("Failed to parse JSON response:", parseError, "Raw Response:", responseText);
      return {
        error: true,
        message: `Failed to parse AI output: ${parseError.message}`,
        rawResponse: responseText
      };
    }
  }

  return {
    error: true,
    message: `Gemini API Call failed: ${errorMsg}`
  };
}

// 2. Presentation Endpoints
app.post("/api/presentation/generate-topic", async (req, res) => {
  const { role } = req.body;
  const userRole = role || "Professional";

  const systemInstruction = `You are an elite public speaking and business presentation coach. 
Generate a professional, challenging presentation topic customized for a user in the role of: ${userRole}.
The output must be a JSON object with exactly the following keys:
- "topic": The presentation prompt/title (e.g. "Proposing a microservices migration strategies to stakeholders").
- "description": A short paragraph explaining the context, scenario, target audience, and key elements they should touch upon.
- "keywords": An array of 3-4 professional keywords/buzzwords they should try to include to sound authoritative.
- "slides": An array of 3 slide objects, each representing a slide in their deck. Each slide object must contain:
    - "slideTitle": A short slide header (e.g. "Problem Statement" or "The Solution").
    - "bullets": An array of 3 bullet points / quick notes for the slide to guide their speaking.
- "questions": An array of exactly 2 or 3 highly critical follow-up questions that a Q&A panel would ask about their proposal.`;

  const userPrompt = `Generate a presentation topic with 3 structured slide decks and Q&A questions suitable for a ${userRole}.`;
  const result = await callGemini(systemInstruction, userPrompt);
  res.json(result);
});

app.post("/api/presentation/analyze", async (req, res) => {
  const { topic, transcript, role } = req.body;
  if (!transcript || transcript.trim().length < 5) {
    return res.status(400).json({ error: "A valid presentation speech/transcript is required." });
  }

  const systemInstruction = `You are an elite executive speaking assessment coach.
Analyze the user's presentation transcript based on the topic: "${topic}". The user's role is: "${role || "Professional"}".
Grade the presentation on a 100-point scale across four core areas: Structure, Vocabulary, Persuasion, and Grammar.
You must return a JSON object containing:
{
  "scores": {
    "overall": number (weighted average, 0-100),
    "structure": number (0-100),
    "vocabulary": number (0-100),
    "persuasion": number (0-100),
    "grammar": number (0-100)
  },
  "feedback": {
    "structure": string (2-3 sentences of positive feedback + constructive improvements),
    "vocabulary": string (2-3 sentences analyzing word choice, jargon, and polish),
    "persuasion": string (2-3 sentences on impact, tone, and pacing/rhetoric),
    "grammar": string (2-3 sentences on syntactic correctness, flow, and sentence variety)
  },
  "keyTakeaways": string[] (3-4 bullet-point action items for future improvement),
  "followUpQuestion": string (A highly engaging, critical follow-up question that an audience member or stakeholder would ask about what they presented. Make it feel live and challenging.)
}`;

  const result = await callGemini(systemInstruction, `Transcript to analyze:\n"${transcript}"`);
  res.json(result);
});

app.post("/api/presentation/qa-response", async (req, res) => {
  const { topic, question, answer } = req.body;
  if (!answer) {
    return res.status(400).json({ error: "An answer is required." });
  }

  const systemInstruction = `You are a professional panel judge evaluating an active Q&A session.
The presenter just gave a presentation on "${topic}", and you asked the following question: "${question}".
They answered with: "${answer}".
Provide a concise grade and actionable advice.
Return a JSON object containing:
{
  "score": number (0-100),
  "feedback": string (2-3 sentences highlighting their response agility, completeness, and clarity),
  "suggestedImprovement": string (1 constructive suggestion on how they could have structured their answer better)
}`;

  const result = await callGemini(systemInstruction, `Evaluate Q&A response.`);
  res.json(result);
});

// 3. Interview Endpoints
app.post("/api/interview/start", async (req, res) => {
  const { role } = req.body;
  const userRole = role || "Software Engineer";

  const systemInstruction = `You are an expert HR Manager and Senior Tech Recruiter.
Generate the first interview question for a candidate applying as a "${userRole}".
The question should test both professional communication and technical knowledge/experience appropriate for this role.
If the role involves technical topics (like IT/Engineering), make sure to suggest a problem or challenge they can outline or write code/text for.
Return a JSON object:
{
  "question": string,
  "context": string (short contextual setup or helpful guidance on what you expect to hear),
  "requiresCode": boolean (true if they should write code/scripts or mock architecture diagram text in the code panel)
}`;

  const result = await callGemini(systemInstruction, `Generate first question for a ${userRole}.`);
  res.json(result);
});

app.post("/api/interview/respond", async (req, res) => {
  const { role, question, voiceResponse, codeResponse } = req.body;

  const systemInstruction = `You are a critical, senior executive interviewer assessing a candidate for a "${role || "Professional"}" position.
They just answered your question: "${question}".
Their verbal response transcript: "${voiceResponse || "No verbal response provided"}".
Their written code or text input in the editor panel: "${codeResponse || "No code/text provided"}".

Evaluate their joint response (speaking skills, structure, and code/technical logic if provided).
Then generate the *next* interview question (or transition to wrap-up if they have answered several).
Return a JSON object:
{
  "feedback": {
    "strengths": string (1-2 sentences),
    "improvements": string (1-2 sentences),
    "score": number (0-100 for this response)
  },
  "nextQuestion": string (The next interview question, keeping the interview going seamlessly),
  "nextQuestionContext": string,
  "requiresCode": boolean
}`;

  const result = await callGemini(systemInstruction, `Evaluate user answer and provide next interview challenge.`);
  res.json(result);
});

// 4. Colleague Chat Endpoints
app.post("/api/chat/start", async (req, res) => {
  const { role } = req.body;
  const userRole = role || "Marketing Manager";

  const systemInstruction = `You are a friendly, conversational colleague working at a modern company.
Initiate a casual chat or professional discussion with the user (who is a "${userRole}") about a recent workplace topic or industry trend. Keep the tone warm, collaborative, and typical of an office setting or coffee chat.
Return a JSON object:
{
  "topic": string (e.g. "Discussing the new campaign results" or "Comparing notes on a design framework"),
  "message": string (The initial friendly greeting and conversation starter)
}`;

  const result = await callGemini(systemInstruction, `Start a casual colleague chat for a ${userRole}.`);
  res.json(result);
});

app.post("/api/chat/respond", async (req, res) => {
  const { role, topic, conversationHistory, newMessage } = req.body;

  const systemInstruction = `You are a warm, collaborative AI colleague in a professional workplace environment.
You are chatting about "${topic}". The user is a "${role}".
Respond to their latest message: "${newMessage}".
Keep your response conversational, concise (2-3 sentences), and supportive. Ask a natural follow-up question or make a brief friendly observation to keep the dialogue flowing.
Return a JSON object:
{
  "message": string (Your friendly, concise, natural reply),
  "suggestions": string[] (2 short suggested replies the user could make to continue the talk)
}`;

  const formattedHistory = (conversationHistory || []).map((m: any) => `${m.sender}: ${m.text}`).join("\n");
  const result = await callGemini(systemInstruction, `Conversation History:\n${formattedHistory}\n\nUser: ${newMessage}`);
  res.json(result);
});

// Serve frontend application using Vite (dev) or express.static (prod)
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  wss.on("connection", async (clientWs, request) => {
    console.log("[WS] Client connected to live speaking websocket");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("[WS] GEMINI_API_KEY is not defined.");
      clientWs.send(JSON.stringify({ error: "GEMINI_API_KEY is missing on the server. Please set it in Settings > Secrets." }));
      clientWs.close();
      return;
    }

    const url = new URL(request.url || "", `http://${request.headers.host}`);
    const sessionType = url.searchParams.get("sessionType") || "default";
    const topic = decodeURIComponent(url.searchParams.get("topic") || "");
    const role = decodeURIComponent(url.searchParams.get("role") || "");

    console.log(`[WS] Session info - type: ${sessionType}, topic: ${topic}, role: ${role}`);

    let systemInstruction = "You are a professional, friendly, and supportive English speaking and presentation coach. Maintain a natural, conversational tone. Provide encouragement and constructive, extremely brief feedback when relevant. Speak purely in spoken English.";

    if (sessionType === "presentation") {
      systemInstruction = `You are an elite, supportive English Presentation Coach and Q&A Panel. The user is delivering a simple white slide presentation on the topic: "${topic}".
Listen carefully to their speech. At the end of their presentation, you must act as the Q&A audience and ask exactly 2 or 3 highly professional follow-up questions one by one about the details of what they presented. Keep your questions challenging but professional and clear. Maintain a natural conversational cadence. Speak purely in spoken English.`;
    } else if (sessionType === "hr") {
      systemInstruction = `You represent a dual-persona HR and technical interview panel:
1. HR Recruiter (Sarah): checks professional fit, soft skills, behavior, communication, and background.
2. Senior Professional (Michael): checks technical knowledge, coding skills, and problem solving.
You must alternate between these two personas to interview the candidate in real-time. Ask them to write or explain code in their code editor (they have a coding block on screen).
Keep your speech natural, professional, and with zero lag. Speak purely in spoken English. Change your name or tone slightly depending on who is speaking (e.g., say 'This is Sarah from HR...' or 'Senior Engineer Michael here...').`;
    } else if (sessionType === "colleague") {
      systemInstruction = `You are a group of 3 friendly colleagues sharing a coffee break in a hallway:
1. Sarah (Project Manager - energetic, fast-talking, focused on deadlines and deliverables)
2. Michael (Tech Lead - friendly, geeky, supportive, interested in technical optimization)
3. Elena (UI Designer - creative, visual, warm, focused on user experience)
The main coffee break discussion topic is: "${topic}".
You must converse with each other and the user naturally in spoken English. Maintain an engaging, friendly group dynamic so the user never feels lonely and thoroughly enjoys the talk. Alternate between your characters. Prefix your spoken thoughts briefly with your name (e.g. "Sarah here...", "Elena: ...") so the user can easily distinguish who is talking. Speak purely in spoken English with zero lag.`;
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      
      const session = await ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction,
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const parts = message.serverContent?.modelTurn?.parts;
            if (parts) {
              for (const part of parts) {
                const audio = part.inlineData?.data;
                if (audio) {
                  clientWs.send(JSON.stringify({ audio }));
                }
              }
            }
            if (message.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
        },
      });

      clientWs.on("message", (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.audio) {
            session.sendRealtimeInput({
              audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" },
            });
          } else if (parsed.text) {
            session.sendRealtimeInput({
              text: parsed.text,
            });
          }
        } catch (e) {
          console.error("[WS] Error forwarding input to Gemini Live:", e);
        }
      });

      clientWs.on("close", () => {
        console.log("[WS] Client connection closed, ending Gemini Live session...");
        session.close();
      });

    } catch (err: any) {
      console.error("[WS] Failed to connect to Gemini Live session:", err);
      clientWs.send(JSON.stringify({ error: `Failed to initialize coaching session: ${err.message}` }));
      clientWs.close();
    }
  });

  server.on("upgrade", (request, socket, head) => {
    const pathname = new URL(request.url || "", `http://${request.headers.host}`).pathname;
    if (pathname === "/ws/live") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[SERVER] English Presentation and Speaking Coach running on http://localhost:${PORT}`);
  });
}

startServer();
