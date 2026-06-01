import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is missing. Please add it under Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. HEALTHCHECK
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    time: new Date().toISOString()
  });
});

// 2. AI SENSEI RECOMMENDATION & CHAT ENDPOINT
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages, contextAnimeList, contextWatchlist, language } = req.body;

    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "Missing or invalid messages history array" });
      return;
    }

    let ai;
    try {
      ai = getGeminiClient();
    } catch (err: any) {
      // Graceful error response so UI doesn't crash, instead shows beautiful instructions
      const apiReminderMap: Record<string, string> = {
        en: "Hello! I am your **Anime Sensei** 🌸. I noticed that the **GEMINI_API_KEY** is not configured yet. To unlock personalized recommendations, character analysis, and custom playlist curation, please register your API key in **Settings > Secrets** in the AI Studio UI! \n\nOnce configured, I'll be able to recommend matches perfectly tailored to your watching habits.",
        ja: "こんにちは！私はあなたのアニメ先生です 🌸。**GEMINI_API_KEY**が設定されていないようです。パーソナライズされたおすすめやキャラクター分析、カスタムプレイリスト機能を利用するには、AI Studio 画面の **Settings > Secrets** で API キーを登録してください！\n\n設定が完了すると、あなたの好みに完璧に合わせた作品をおすすめできるようになります。",
        es: "¡Hola! Soy tu **Anime Sensei** 🌸. Veo que la clave **GEMINI_API_KEY** aún no está configurada. Para desbloquear recomendaciones personalizadas, análisis de personajes y listas adaptadas a ti, registra la clave de API en **Settings > Secrets** en la interfaz de AI Studio. \n\nUna vez configurada, podré recomendarte series adaptadas perfectamente a tus gustos.",
        fr: "Bonjour ! Je suis votre **Anime Sensei** 🌸. J'ai remarqué que la clé **GEMINI_API_KEY** n'est pas encore configurée. Pour débloquer des recommandations personnalisées, des analyses de personnages et des listes sur mesure, veuillez l'enregistrer dans **Settings > Secrets** de l'interface AI Studio ! \n\nUne fois cela fait, je pourrai vous recommander des pépites sur mesure.",
        de: "Konnichiwa! Ich bin dein **Anime Sensei** 🌸. Ich habe bemerkt, dass dein **GEMINI_API_KEY** noch fehlt. Um intelligente Empfehlungen, Charakteranalysen und eigene Playlists freizuschalten, hinterlege deinen API-Schlüssel in **Settings > Secrets** der AI Studio UI! \n\nSobald das eingerichtet ist, kann ich dich perfekt beraten."
      };
      const activeReminder = apiReminderMap[language || "en"] || apiReminderMap.en;
      res.json({
        reply: activeReminder,
        recommendedTitles: ["Sword Art Online", "Attack on Titan", "Your Name"]
      });
      return;
    }

    // Process chat history with exact language cue
    const systemPrompt = `You are "Anime Sensei", an exceptionally wise, friendly, and deeply knowledgeable anime recommendation master and critic. 
Your goal is to guide users to discover anime they will genuinely love, discuss themes in-depth, and analyze genres.

You are provided with:
1. Currently loaded top trending anime: ${JSON.stringify((contextAnimeList || []).map((a: any) => ({ title: a.title, id: a.mal_id, score: a.score, genres: a.genres.map((g: any) => g.name) })).slice(0, 30))}
2. User's Watchlist (${(contextWatchlist || []).length} items): ${JSON.stringify((contextWatchlist || []).map((w: any) => ({ title: w.anime.title, status: w.status, score: w.anime.score })))}

Maintain a supportive, authentic, engaging conversation. Do not use over-the-top salesperson hype. Use clear, humble formatting, lists, or custom bullet points. Tell the user WHY you recommend these. Always identify individual anime titles in your recommendedTitles array exactly matches what is referenced in your response so the client can highlight them.

CRITICAL LOCALIZATION MANDATE:
The user's active interface language is "${language || 'en'}". You MUST output the entirety of your "reply" text in this language.
- If "es": Speak fully in detailed, warm Spanish.
- If "fr": Speak fully in elegant French.
- If "de": Speak fully in detailed German.
- If "ja": Speak fully in polite, natural Japanese.
- If "en" (or anything else): Speak in friendly English.

Answer user queries in structured JSON matching the requested schema.`;

    // Map conversation for Gemini representation
    const contents = messages.map((m: any) => {
      return {
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      };
    });

    // Run structured content generation
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: "The main conversational response in detailed markdown, featuring your thoughts, answers, explanations, or reviews."
            },
            recommendedTitles: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Anime titles specifically highlighted, suggested or reviewed in this message (exact strings)."
            }
          },
          required: ["reply", "recommendedTitles"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);

  } catch (error: any) {
    console.error("Gemini Chat Endpoint error:", error);
    res.status(500).json({ error: error.message || "Failed to contact Gemini service" });
  }
});

// 3. ANIME EXPLAINER & SYNOPSIS SUMMARIZER
app.post("/api/gemini/summarize", async (req, res) => {
  try {
    const { title, synopsis, question, language } = req.body;

    if (!title) {
      res.status(400).json({ error: "Missing anime title" });
      return;
    }

    let ai;
    try {
      ai = getGeminiClient();
    } catch (err) {
      const fallbackThemes: Record<string, string[]> = {
        en: ["Fantasy", "Action"],
        ja: ["ファンタジー", "アクション"],
        es: ["Fantasía", "Acción"],
        fr: ["Fantasy", "Action"],
        de: ["Fantasy", "Action"]
      };
      const fallbackReasons: Record<string, string[]> = {
        en: ["High Stakes", "Great Core Plot"],
        ja: ["高い緊張感とスリル", "素晴らしいメインプロット"],
        es: ["Gran tensión narrativa", "Increíble trama central"],
        fr: ["Enjeux captivants", "Scénario principal remarquable"],
        de: ["Packende Atmosphäre", "Hervorragende Kernstory"]
      };

      res.json({
        summary: language === "ja" 
          ? "APIキーがありません。Settings -> SecretsにGEMINI_API_KEYを追加してください。" 
          : "API Key missing. Please add GEMINI_API_KEY in Settings > Secrets to unlock intelligent breakdowns.",
        themes: fallbackThemes[language || "en"] || fallbackThemes.en,
        watchReasons: fallbackReasons[language || "en"] || fallbackReasons.en
      });
      return;
    }

    const systemPrompt = `You are a cinematic literary analyst specializing in Japanese animation. 
Analyze "${title}". Use the given synopsis as reference, but draw deep on your wider knowledge of anime characters, creators, pacing, and visual style.

CRITICAL LOCALIZATION MANDATE:
The user is viewing the application in language: "${language || 'en'}" (where en=English, ja=Japanese, es=Spanish, fr=French, de=German).
You MUST write the entirety of "summary" text, and ALL items in the "themes" and "watchReasons" arrays, in this EXACT language.`;

    const promptText = question 
      ? `Based on "${title}" (synopsis: "${synopsis || 'unknown'}"), answer this specific user query: "${question}"`
      : `Provide an elegant, refined theme analysis and review for "${title}". Explain what makes it outstanding, why a beginner or veteran should watch it, and its main underlying artistic motifs.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "An elegant, comprehensive review/summary of themes, motifs, and quality (Markdown supported)."
            },
            themes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "The core deep elements explored in the requested language."
            },
            watchReasons: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Bullet points detailing exactly what sets this series apart visually or narratively."
            }
          },
          required: ["summary", "themes", "watchReasons"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    res.json(result);

  } catch (error: any) {
    console.error("Gemini Summarize Endpoint error:", error);
    res.status(500).json({ error: error.message || "Failed to generate summary" });
  }
});

// 3.5 SYNOPSIS ON-THE-FLY TRANSLATOR
app.post("/api/gemini/translate-synopsis", async (req, res) => {
  try {
    const { synopsis, targetLanguage } = req.body;
    if (!synopsis) {
      res.status(400).json({ error: "Missing synopsis text to translate" });
      return;
    }

    let ai;
    try {
      ai = getGeminiClient();
    } catch (err) {
      res.json({ translatedText: synopsis + " (API key missing for translation)" });
      return;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Translate the following anime synopsis text perfectly into natural, professional-sounding prose in the language represented by code: "${targetLanguage || 'en'}". Keep paragraph breaks intact. Only return a JSON object with the requested structure.
Text to translate:
"${synopsis}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            translatedText: {
              type: Type.STRING,
              description: "The fully translated text of the anime synopsis."
            }
          },
          required: ["translatedText"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    res.json(result);
  } catch (error: any) {
    console.error("Gemini Translator Endpoint error:", error);
    res.json({ translatedText: (req.body.synopsis || "") + " (Translation failed)" });
  }
});


// 4. VITE MIDDLEWARE & STATIC SERVING
async function launchApp() {
  if (process.env.NODE_ENV !== "production") {
    // Dynamically import Vite components for development configuration
    const { createServer: createViteServer } = await import("vite");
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AnimeVault Backend Server] running successfully on http://localhost:${PORT}`);
  });
}

launchApp();
