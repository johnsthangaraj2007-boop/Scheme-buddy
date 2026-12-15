import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI Client securely on the server
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      hasGeminiKey: !!apiKey,
    });
  });

  // AI Voice & Query Assistant for Rural Welfare Schemes
  app.post("/api/ai/ask-buddy", async (req, res) => {
    try {
      const { query, language = "hi", userProfile } = req.body;

      if (!query || typeof query !== "string") {
        return res.status(400).json({ error: "Query is required" });
      }

      if (!ai) {
        // Fallback simulated intelligent response if API key is not yet configured
        const fallbackAnswers: Record<string, string> = {
          hi: `नमस्ते! आपकी सहायता के लिए हम उपलब्ध हैं। सरकार द्वारा किसानों को 'पीएम-किसान' के तहत ₹6,000 सालाना, मजदूरों को 'मनरेगा' में 100 दिन का काम, और पक्के मकान के लिए 'पीएम आवास योजना' में ₹1,20,000 की सहायता दी जाती है। आप निकटतम सीएससी (CSC) केंद्र पर आधार और बैंक पासबुक लेकर जाएं।`,
          ta: `வணக்கம்! எளிய மக்களுக்கு உதவ அரசு பல திட்டங்களை வழங்குகிறது. விவசாயிகளுக்கு 'பிஎம்-கிசான்' மூலம் ஆண்டுக்கு ₹6,000, 100 நாள் வேலை திட்டம் (MGNREGA), மற்றும் 'பிரதம மந்திரி வீட்டு வசதி திட்டத்தில்' (PMAY) ₹1.20 லட்சம் மானியம் கிடைக்கிறது. உங்கள் ஆதார் அட்டை மற்றும் வங்கி புத்தகத்துடன் அருகில் உள்ள இ-சேவை மையத்தை அணுகவும்.`,
          en: `Hello! For rural citizens, the Government offers PM-KISAN (₹6,000/yr for farmers), MGNREGA (100 days guaranteed work for laborers), and PMAY (₹1.2 Lakh grant for pucca houses). You can visit your nearest CSC digital service center with your Aadhaar and Bank Passbook.`
        };

        return res.json({
          response: fallbackAnswers[language] || fallbackAnswers.en,
          suggestedSchemes: ["pm-kisan", "mgnrega", "pmay"],
          actionNote: "Visit nearest CSC Center with Aadhaar and Bank Passbook"
        });
      }

      const langMap: Record<string, string> = {
        hi: "Hindi (हिन्दी)",
        ta: "Tamil (தமிழ்)",
        te: "Telugu (తెలుగు)",
        bn: "Bengali (বাংলা)",
        mr: "Marathi (मराठी)",
        en: "Simple Plain English",
      };

      const targetLangName = langMap[language] || "Hindi";

      const systemInstruction = `You are "Scheme Buddy" (योजना साथी / திட்டம் நண்பன்), an empathetic, extremely simple welfare assistant for rural, digitally illiterate citizens of India.
Rules:
1. Always respond strictly in the requested language: ${targetLangName}.
2. Use extremely simple, clear, everyday words with ZERO bureaucratic or legal jargon. Speak as if talking to a friendly village elder or farmer.
3. Keep sentences short (max 2-3 sentences per point).
4. Clearly state:
   - What scheme applies
   - Exact cash or resource benefit (e.g. ₹6,000 direct in bank, free ration, free hospital treatment up to ₹5 Lakh)
   - What 2-3 key documents to keep ready (e.g. Aadhaar card, Bank Passbook, Land Paper)
   - Where to go physically (Gram Panchayat office or nearest CSC Center)
5. If user mentions their age, land, occupation or income, take that into account.`;

      const prompt = `User Profile: ${JSON.stringify(userProfile || {})}
User Query / Voice Transcription: "${query}"

Provide a friendly, direct, concise answer in ${targetLangName}. Highlight 1-3 most relevant Indian government schemes (like PM-KISAN, MGNREGA, PMAY, Ayushman Bharat, PM Ujjwala, PM SVANidhi, Pension) with step-by-step guidance.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.6,
        },
      });

      const text = response.text || "सहायता के लिए अपने नजदीकी सीएससी केंद्र पर संपर्क करें।";

      res.json({
        response: text,
        language: language,
      });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({
        error: "Failed to generate guidance",
        details: error?.message || "Unknown error",
      });
    }
  });

  // Generate personalized SMS / WhatsApp alert message
  app.post("/api/sms/generate-share", (req, res) => {
    const { schemeName, language = "hi", phone, applicantName } = req.body;

    const messages: Record<string, string> = {
      hi: `[योजना साथी अलर्ट] प्रिय ${applicantName || 'नागरिक'}, ${schemeName || 'सरकारी योजना'} के लिए आवश्यक दस्तावेज: 1. आधार कार्ड, 2. बैंक पासबुक, 3. जमीन की खतौनी/राशन कार्ड। आवेदन के लिए नजदीकी सीएससी (CSC) केंद्र जाएं। हेल्पलाइन: 1800-115-526`,
      ta: `[திட்டம் நண்பன் தகவல்] அன்புள்ள ${applicantName || 'பயனாளர்'}, ${schemeName || 'அரசு திட்டம்'} விண்ணப்பிக்க தேவையான ஆவணங்கள்: 1. ஆதார் அட்டை, 2. வங்கி பாஸ்புக், 3. பட்டா/ரேஷன் கார்டு. உங்கள் அருகில் உள்ள இ-சேவை மையத்திற்கு செல்லவும். உதவி எண்: 1800-115-526`,
      en: `[Scheme Buddy Alert] Dear ${applicantName || 'Citizen'}, for ${schemeName || 'Government Scheme'}, keep these documents ready: 1. Aadhaar Card, 2. Bank Passbook, 3. Land Record / Ration Card. Visit nearest CSC Center to apply. Helpline: 1800-115-526`
    };

    const text = messages[language] || messages.en;
    res.json({
      success: true,
      messageText: text,
      whatsappUrl: `https://wa.me/?text=${encodeURIComponent(text)}`,
      smsUrl: `sms:${phone || ''}?body=${encodeURIComponent(text)}`,
    });
  });

  // Vite middleware for development vs static build for production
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Scheme Buddy Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
