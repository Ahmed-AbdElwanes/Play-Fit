import express from "express";
import path from "path";
import fs from "fs";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  const server = http.createServer(app);

  // Setup WebSocket Server for instant real-time multi-user synchronization
  const wss = new WebSocketServer({ server, path: "/ws" });

  function broadcast(data: any) {
    const payload = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  }

  function broadcastPresence() {
    broadcast({
      type: "presence",
      connectedClients: wss.clients.size,
    });
  }

  // Helper to load or initialize local database cache for WebSockets and emergency reset
  const DB_FILE = path.join(process.cwd(), "data", "db.json");

  function getOrInitializeDb() {
    try {
      if (fs.existsSync(DB_FILE)) {
        return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
      } else {
        const initialDb = {
          transactions: [],
          debts: [],
          brands: [],
          targets: null,
          expenseCategories: [],
          incomeCategories: [],
          tabLocks: null,
          adminAuth: null,
          customers: [],
          employees: [],
          contracts: [],
          invoices: [],
          subscriptions: [],
          inventory: [],
          workSessions: [],
          brandOrders: [],
          brandTickets: [],
          salesDeals: [],
          brandInternalTransactions: [],
          brandMonthlyReports: [],
          brandCustomers: [],
          playfitBranches: [],
          playfitSubscribers: [],
          isInitialized: false,
          lastUpdated: Date.now()
        };
        fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
        fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), "utf-8");
        return initialDb;
      }
    } catch (err) {
      console.error("Error accessing local db file:", err);
      return {};
    }
  }

  function saveDbLocally(data: any) {
    try {
      fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
    } catch (err) {
      console.error("Error saving local db file:", err);
    }
  }

  // Handle WebSocket Connection Lifecycle
  wss.on("connection", (ws) => {
    console.log(`[WebSocket] Client connected. Total active clients: ${wss.clients.size}`);
    broadcastPresence();

    // Send full current database state on initial connect
    try {
      const currentData = getOrInitializeDb();
      ws.send(JSON.stringify({
        type: "state_update",
        data: currentData,
        connectedClients: wss.clients.size
      }));
    } catch (e) {
      console.error("Error sending initial WS state:", e);
    }

    ws.on("message", (message) => {
      try {
        const parsed = JSON.parse(message.toString());
        if (parsed.type === "get_state") {
          const currentData = getOrInitializeDb();
          ws.send(JSON.stringify({
            type: "state_update",
            data: currentData,
            connectedClients: wss.clients.size
          }));
        } else if (parsed.type === "update_state") {
          const incomingData = parsed.payload;
          const currentData = getOrInitializeDb();
          
          const updatedData = {
            ...currentData,
            ...incomingData,
            lastUpdated: Date.now()
          };

          saveDbLocally(updatedData);

          // Broadcast real-time update to all connected team members
          broadcast({
            type: "state_update",
            data: updatedData,
            connectedClients: wss.clients.size
          });
        }
      } catch (err) {
        console.error("Error processing WS message:", err);
      }
    });

    ws.on("close", () => {
      console.log(`[WebSocket] Client disconnected. Remaining active clients: ${wss.clients.size}`);
      broadcastPresence();
    });

    ws.on("error", (err) => {
      console.error("[WebSocket] Client error:", err);
    });
  });

  // Middleware for parsing JSON bodies
  app.use(express.json({ limit: "50mb" }));

  app.get("/api/sync", (req, res) => {
    try {
      const data = getOrInitializeDb();
      res.json({
        ...data,
        connectedClients: wss.clients.size
      });
    } catch (error: any) {
      console.error("Error in sync GET handler:", error);
      res.status(500).json({ error: "Failed to read database" });
    }
  });

  app.post("/api/sync", (req, res) => {
    try {
      const incomingData = req.body;
      const currentData = getOrInitializeDb();
      
      const updatedData = {
        ...currentData,
        ...incomingData,
        lastUpdated: Date.now()
      };
      
      saveDbLocally(updatedData);

      // Broadcast real-time update to all connected clients
      broadcast({
        type: "state_update",
        data: updatedData,
        connectedClients: wss.clients.size
      });
      
      res.json({
        ...updatedData,
        connectedClients: wss.clients.size
      });
    } catch (error: any) {
      console.error("Error in sync POST handler:", error);
      res.status(500).json({ error: "Failed to write database" });
    }
  });

  app.post("/api/system-auth", (req, res) => {
    try {
      const rawUser = typeof req.body?.username === "string" ? req.body.username.trim() : "";
      const rawPass = typeof req.body?.password === "string" ? req.body.password.trim() : "";
      if (!rawUser || !rawPass) {
        return res.status(400).json({ error: "Username and password are required" });
      }
      const now = typeof req.body?.updatedAt === "number" ? req.body.updatedAt : Date.now();
      const authRecord = { username: rawUser, password: rawPass, updatedAt: now };
      const currentData = getOrInitializeDb();
      const updatedData = {
        ...currentData,
        systemAuth: authRecord,
        adminAuth: authRecord,
        lastUpdated: now
      };
      saveDbLocally(updatedData);
      broadcast({
        type: "state_update",
        data: updatedData,
        connectedClients: wss.clients.size
      });
      return res.json({ success: true, lastUpdated: now });
    } catch (error: any) {
      console.error("Error in /api/system-auth handler:", error);
      return res.status(500).json({ error: "Failed to update system credentials" });
    }
  });

  app.post("/api/emergency-reset", async (req, res) => {
    try {
      const { username, password } = req.body;
      const currentData = await getOrInitializeDb();
      
      const savedAdmin = currentData.adminAuth || currentData.systemAuth || { username: "admin", password: "123" };
      const systemAdmin = currentData.systemAuth || { username: "admin", password: "123" };
      
      const isAuthValid = 
        (username === savedAdmin.username && password === savedAdmin.password) ||
        (username === systemAdmin.username && password === systemAdmin.password);

      if (!isAuthValid) {
        return res.status(401).json({ error: "Incorrect admin credentials" });
      }
      
      const resetData = {
        ...currentData,
        transactions: [],
        debts: [],
        brands: ["Play Fit"],
        targets: { monthlyIncomeGoal: 0, monthlyExpenseLimit: 0, monthlyProfitGoal: 0 },
        customers: [],
        employees: [],
        contracts: [],
        invoices: [],
        subscriptions: [],
        inventory: [],
        workSessions: [],
        brandOrders: [],
        brandTickets: [],
        salesDeals: [],
        brandInternalTransactions: [],
        brandMonthlyReports: [],
        brandCustomers: [],
        playfitBranches: [],
        playfitSubscribers: [],
        isInitialized: true,
        lastUpdated: Date.now()
      };
      
      saveDbLocally(resetData);

      broadcast({
        type: "state_update",
        data: resetData,
        connectedClients: wss.clients.size
      });
      
      res.json({ success: true, message: "Database completely purged successfully", data: resetData });
    } catch (error: any) {
      console.error("Error during emergency reset:", error);
      res.status(500).json({ error: "Failed to perform emergency reset" });
    }
  });

  app.post("/api/ai-summary", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(400).json({
          error: "Gemini API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets."
        });
      }

      const { transactions, debts, brands, targets, language = "en" } = req.body || {};

      const langNames: Record<string, string> = {
        en: "English",
        ar: "professional Arabic (العربية الفصحى المالية)",
        fr: "professional French (Français)",
        es: "professional Spanish (Español)",
      };
      const targetLangName = langNames[language] || "English";

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const prompt = `
You are a highly professional Financial Analyst and Business Consultant. Below is the financial data for a business owner managing multiple brands:
--- BRANDS PERFORMANCE ---
${JSON.stringify(brands, null, 2)}
--- MONTHLY TARGETS & GOALS ---
${JSON.stringify(targets, null, 2)}
--- RECENT TRANSACTIONS ---
${JSON.stringify((transactions || []).slice(0, 30), null, 2)}
--- DEBTS SUMMARY ---
${JSON.stringify(debts, null, 2)}

Please write a brief, professional, and elegant executive financial summary in ${targetLangName}. Include:
1. A 2-sentence general health summary.
2. 3 or 4 high-impact, actionable bulleted insights (e.g. expenses trend, top-performing brand/branch, cost categories above average, net profit improvement).
3. 2 key recommendations or alerts (e.g., regarding targets or upcoming debts).
Format your response in neat, readable Markdown. Do not use generic filler words. Be precise and base your numbers directly on the provided data.
      `.trim();

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });

      const summaryText = response.text || "Unable to generate AI Summary. Please check your data.";
      res.json({ summary: summaryText });
    } catch (error: any) {
      console.error("Error in AI Summary generation:", error);
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  app.post("/api/athlete-evolution", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(400).json({
          error:
            "GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.",
        });
      }

      const {
        athlete,
        baselineTests,
        baselineZones,
        coachingPlan,
        chatHistory = [],
        language = "en",
      } = req.body || {};

      if (!athlete || !baselineTests || !baselineZones || !coachingPlan) {
        return res.status(400).json({
          error: "Incomplete athlete profile, baseline tests, or coaching plan.",
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const effectiveLang =
        language === "ar" || language === "fr" || language === "es" || language === "en"
          ? language
          : /[\u0600-\u06FF]/.test(coachingPlan)
          ? "ar"
          : "en";

      const langInstructionMap: Record<string, string> = {
        ar: "clear, inspiring professional Arabic with accurate sports-science terminology",
        fr: "clear, inspiring professional French (Français) with accurate sports-science terminology",
        es: "clear, inspiring professional Spanish (Español) with accurate sports-science terminology",
        en: "clear, inspiring professional English with accurate sports-science terminology",
      };

      const REQUIRED_HORIZONS = [6, 12, 18, 24, 36, 60, 120] as const;

      const systemInstruction = `
You are an Elite High-Performance Sports Scientist, Biomechanist, and Long-Term Athlete Development (LTAD) Architect for PlayFit Sports Science.

Your job:
1. Analyze the athlete's real profile (age, sport, position, height, weight) and exact baseline Physical, Technical, and Mental test results alongside their baseline 6 anatomical zone scores (0-100).
2. Read the coach's proposed development methodology and any conversation history.
3. Generate scientifically realistic, biomechanically coherent projections across EXACTLY 7 future horizons: 6, 12, 18, 24, 36, 60, and 120 months.
   - Respect biological & training realism: rapid neural/technical gains in 6-18 months, strength/metabolic maturation at 24-36 months, peak athletic ceiling and mastery at 60-120 months (never exceed 99 on 0-100 scales; sprint30mSec decreases realistically toward athletic limits e.g. 3.55-3.85s, never unrealistic < 3.40s).
   - Weight improvements toward the zones targeted in the coach's development plan while maintaining balanced whole-body progression.
4. Provide an actionable coaching response ("coachReply"), a motivating athlete-facing brief ("motivationNote"), and 4 concrete weekly training prescriptions ("workPlan") with exact target zones, weekly frequency, and measurable expected impact.
5. Write all text fields ("coachReply", "motivationNote", "phaseTitle", "keyMilestone", "drillTitle", "frequency", "expectedImpact") in ${
        langInstructionMap[effectiveLang] || langInstructionMap.en
      }.
`.trim();

      const conversationContext =
        Array.isArray(chatHistory) && chatHistory.length > 0
          ? chatHistory
              .slice(-6)
              .map((m: any) => `${m.role === "coach" ? "Coach" : "AI"}: ${m.text}`)
              .join("\n")
          : "Initial consultation.";

      const prompt = `
ATHLETE PROFILE:
${JSON.stringify(
  {
    fullName: athlete.fullName,
    age: athlete.age,
    gender: athlete.gender,
    sport: athlete.sport,
    position: athlete.position,
    heightCm: athlete.heightCm,
    weightKg: athlete.weightKg,
    ageGroup: athlete.ageGroup,
    preferredFoot: athlete.preferredFoot,
  },
  null,
  2
)}

BASELINE INITIAL TESTS (Month 0):
${JSON.stringify(baselineTests, null, 2)}

BASELINE ANATOMICAL ZONE SCORES (0-100 at Month 0):
${JSON.stringify(baselineZones, null, 2)}

PREVIOUS COACHING DISCUSSION:
${conversationContext}

COACH'S NEW DEVELOPMENT METHODOLOGY / PLAN:
"${coachingPlan}"

Generate the JSON projection for all 7 horizons [6, 12, 18, 24, 36, 60, 120] months, plus actionable drills and motivational guidance.
`.trim();

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              coachReply: { type: Type.STRING },
              motivationNote: { type: Type.STRING },
              workPlan: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    drillTitle: { type: Type.STRING },
                    targetZone: {
                      type: Type.STRING,
                      enum: [
                        "mental",
                        "cardioRecovery",
                        "upperStrength",
                        "coreAgility",
                        "explosiveLegs",
                        "technicalFootwork",
                      ],
                    },
                    frequency: { type: Type.STRING },
                    expectedImpact: { type: Type.STRING },
                  },
                  required: ["drillTitle", "targetZone", "frequency", "expectedImpact"],
                },
              },
              projections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    months: { type: Type.INTEGER },
                    phaseTitle: { type: Type.STRING },
                    keyMilestone: { type: Type.STRING },
                    zones: {
                      type: Type.OBJECT,
                      properties: {
                        mental: { type: Type.INTEGER },
                        cardioRecovery: { type: Type.INTEGER },
                        upperStrength: { type: Type.INTEGER },
                        coreAgility: { type: Type.INTEGER },
                        explosiveLegs: { type: Type.INTEGER },
                        technicalFootwork: { type: Type.INTEGER },
                      },
                      required: [
                        "mental",
                        "cardioRecovery",
                        "upperStrength",
                        "coreAgility",
                        "explosiveLegs",
                        "technicalFootwork",
                      ],
                    },
                    metrics: {
                      type: Type.OBJECT,
                      properties: {
                        sprint30mSec: { type: Type.NUMBER },
                        verticalJumpCm: { type: Type.NUMBER },
                        passingAccuracyPct: { type: Type.NUMBER },
                        beepTestLevel: { type: Type.NUMBER },
                        focusScore: { type: Type.NUMBER },
                        overallReadiness: { type: Type.INTEGER },
                      },
                      required: [
                        "sprint30mSec",
                        "verticalJumpCm",
                        "passingAccuracyPct",
                        "beepTestLevel",
                        "focusScore",
                        "overallReadiness",
                      ],
                    },
                  },
                  required: ["months", "phaseTitle", "keyMilestone", "zones", "metrics"],
                },
              },
            },
            required: ["coachReply", "motivationNote", "workPlan", "projections"],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        return res.status(502).json({
          error: "AI model did not return valid data. Please try again.",
        });
      }

      const parsed = JSON.parse(rawText);
      const projectionMap = new Map<number, any>();
      for (const item of parsed.projections || []) {
        if (REQUIRED_HORIZONS.includes(item.months)) {
          projectionMap.set(item.months, item);
        }
      }

      const normalizedProjections = REQUIRED_HORIZONS.map((m, idx) => {
        const found = projectionMap.get(m);
        if (found) return found;
        const fallbackSource = (parsed.projections || [])[idx] || (parsed.projections || [])[0];
        return {
          ...fallbackSource,
          months: m,
        };
      });

      return res.json({
        coachReply: parsed.coachReply,
        motivationNote: parsed.motivationNote,
        workPlan: (parsed.workPlan || []).slice(0, 5),
        projections: normalizedProjections,
      });
    } catch (error: any) {
      console.error("Error in /api/athlete-evolution:", error);
      return res.status(500).json({
        error: error?.message || "Failed to analyze development plan with AI.",
      });
    }
  });

  app.post("/api/biometric-analysis", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(400).json({
          error:
            "GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.",
        });
      }

      const {
        athlete,
        activeNode,
        currentBiometrics,
        historicalAssessments = [],
        coachFocus = "",
        language = "en",
      } = req.body || {};

      if (!athlete || !currentBiometrics) {
        return res.status(400).json({
          error: "Incomplete athlete profile or current biometric measurements.",
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const effectiveLang =
        language === "ar" || language === "fr" || language === "es" || language === "en"
          ? language
          : /[\u0600-\u06FF]/.test(coachFocus)
          ? "ar"
          : "en";

      const langInstructionMap: Record<string, string> = {
        ar: "clear, authoritative professional Arabic with accurate sports biomechanics terminology",
        fr: "clear, authoritative professional French (Français) with accurate sports biomechanics terminology",
        es: "clear, authoritative professional Spanish (Español) with accurate sports biomechanics terminology",
        en: "clear, authoritative professional English with accurate sports biomechanics terminology",
      };

      const defaultFocusMap: Record<string, string> = {
        ar: "تحليل شامل ومقارنة التطور وخارطة طريق التحسين",
        fr: "Analyse complète, comparaison de progression et feuille de route d'amélioration",
        es: "Análisis integral, comparación de progreso y hoja de ruta de mejora",
        en: "Comprehensive comparison and improvement roadmap",
      };

      const systemInstruction = `
You are an Elite Sports Biomechanist & Long-Term Athletic Performance Analyst for PlayFit Sports Science.

Your task:
1. Compare the athlete's CURRENT muscle & joint biometric test results (Power, Agility, Endurance across key joints and muscle groups) against:
   - Their HISTORICAL assessment records (physical, technical, mental, readiness progression over time).
   - Their PROJECTED milestones across 6, 12, 18, 24, 36, 60, and 120 months.
2. Highlight where the athlete is currently ahead or lagging relative to their historical baseline and multi-year trajectory, with special attention to the selected muscle/joint node when specified.
3. Produce:
   - "executiveComparison": Clear, specific analytical comparison linking current node scores + historical trend + 6–120 month milestones.
   - "historicalTrendSummary": Concrete synthesis of their historical test trajectory (or baseline starting insight if no prior assessments exist).
   - "motivationMessage": An inspiring, grounded message addressed directly to the athlete referencing their actual numbers and milestone potential.
   - "improvementRoadmap": Exactly 4 structured training phases ("6 Months", "12-24 Months", "36-60 Months", "120 Months" localized into the requested output language) with specific drills and measurable target benchmarks.
4. Write all output fields in ${langInstructionMap[effectiveLang] || langInstructionMap.en}.
`.trim();

      const prompt = `
ATHLETE PROFILE:
${JSON.stringify(
  {
    fullName: athlete.fullName,
    age: athlete.age,
    gender: athlete.gender,
    sport: athlete.sport,
    position: athlete.position,
    heightCm: athlete.heightCm,
    weightKg: athlete.weightKg,
    ageGroup: athlete.ageGroup,
  },
  null,
  2
)}

CURRENTLY SELECTED MUSCLE/JOINT FOCUS:
${JSON.stringify(activeNode || null, null, 2)}

CURRENT & PROJECTED (6, 12, 18, 24, 36, 60, 120 MONTHS) BIOMETRIC NODES:
${JSON.stringify(currentBiometrics, null, 2)}

HISTORICAL TEST ASSESSMENTS (Chronological):
${JSON.stringify(
  (historicalAssessments || []).slice(-10).map((a: any) => ({
    date: a.assessmentDate,
    physicalScore30: a.physicalScore,
    technicalScore30: a.technicalScore,
    mentalScore20: a.mentalScore,
    nutritionRecovery20: a.nutritionRecoveryScore,
    totalScore100: a.totalScore,
    readinessPct: a.readinessScore,
    readinessLevel: a.readinessLevel,
    physicalMetrics: a.pillarMetrics?.physical || {},
    notes: a.notes || "",
  })),
  null,
  2
)}

COACH'S SPECIFIC FOCUS / GOAL:
"${coachFocus || defaultFocusMap[effectiveLang] || defaultFocusMap.en}"
`.trim();

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveComparison: { type: Type.STRING },
              historicalTrendSummary: { type: Type.STRING },
              motivationMessage: { type: Type.STRING },
              priorityNodeId: { type: Type.STRING },
              improvementRoadmap: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    horizonLabel: { type: Type.STRING },
                    focusArea: { type: Type.STRING },
                    targetDrills: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    expectedBenchmark: { type: Type.STRING },
                  },
                  required: [
                    "horizonLabel",
                    "focusArea",
                    "targetDrills",
                    "expectedBenchmark",
                  ],
                },
              },
            },
            required: [
              "executiveComparison",
              "historicalTrendSummary",
              "motivationMessage",
              "improvementRoadmap",
            ],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        return res.status(502).json({
          error: "Gemini model did not return valid analysis. Please try again.",
        });
      }

      const parsed = JSON.parse(rawText);

      return res.json({
        executiveComparison: parsed.executiveComparison,
        historicalTrendSummary: parsed.historicalTrendSummary,
        motivationMessage: parsed.motivationMessage,
        priorityNodeId: parsed.priorityNodeId || activeNode?.id,
        improvementRoadmap: (parsed.improvementRoadmap || []).slice(0, 6),
        generatedAt: new Date().toISOString(),
        language: effectiveLang,
      });
    } catch (error: any) {
      console.error("Error in /api/biometric-analysis:", error);
      return res.status(500).json({
        error:
          error?.message ||
          "An error occurred while running biomechanical analysis via Gemini API.",
      });
    }
  });

  app.post("/api/parse-assessment-text", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(400).json({
          error:
            "GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.",
        });
      }

      const { rawText, athlete, language = "ar" } = req.body || {};

      if (typeof rawText !== "string" || rawText.trim().length < 5) {
        return res.status(400).json({
          error: "Please enter written test results or field observations to analyze.",
        });
      }

      if (rawText.length > 8000) {
        return res.status(400).json({
          error: "Written report is too long (maximum 8,000 characters).",
        });
      }

      const safeAthlete = athlete && typeof athlete === "object"
        ? {
            fullName: typeof athlete.fullName === "string" ? athlete.fullName.slice(0, 120) : undefined,
            age: typeof athlete.age === "number" ? athlete.age : undefined,
            sport: typeof athlete.sport === "string" ? athlete.sport.slice(0, 80) : undefined,
            position: typeof athlete.position === "string" ? athlete.position.slice(0, 80) : undefined,
          }
        : null;

      const effectiveLang =
        language === "ar" || language === "fr" || language === "es" || language === "en"
          ? language
          : /[\u0600-\u06FF]/.test(rawText)
          ? "ar"
          : "en";

      const langNames: Record<string, string> = {
        ar: "clear professional Arabic (العربية الرياضية)",
        en: "clear professional English",
        fr: "clear professional French",
        es: "clear professional Spanish",
      };

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const systemInstruction = `
You are an Elite Sports Science Data Extraction & Assessment Specialist for PlayFit.
A coach has completed on-field tests with an athlete and typed/pasted raw manual notes (possibly in Arabic, English, Egyptian dialect, French, Spanish, or mixed units).

Your job:
1. Extract ONLY the metrics explicitly stated or clearly quantified in the coach's text and place each into its exact section:
   - physical:
     * sprint30mSec (seconds, e.g. 3.95 — valid range 2.5 to 9.0)
     * verticalJumpCm (centimeters, e.g. 52 — valid range 10 to 120)
     * beepTestLevel (level, e.g. 13.2 — valid range 1 to 21)
     * agilityTTestSec (seconds, e.g. 9.4 — valid range 5 to 25)
     * flexibilityCm (sit-and-reach cm, e.g. 8 — valid range -20 to 40)
     * endurancePushups (integer count, e.g. 42 — valid range 0 to 200)
   - technical:
     * ballControl (1-10 scale; if given as percentage like 85%, convert to 8.5)
     * passingAccuracyPct (0-100%; if given as X/10 like 9/10, convert to 90)
     * decisionMakingSpeed (1-10 scale)
     * tacticalDiscipline (1-10 scale)
   - mental:
     * focusUnderPressure (1-10 scale)
     * resilience (1-10 scale)
     * leadershipCommunication (1-10 scale)
   - nutritionRecovery:
     * sleepHoursAvg (hours, e.g. 8.0 — valid range 2 to 14)
     * hydrationScore (1-10 scale)
     * recoveryAdherence (1-10 scale)
2. CRITICAL: If a metric is NOT mentioned in the coach's text, return null for that field. Do NOT invent or guess missing metrics. If the coach gives a purely qualitative label for a 1-10 metric (e.g. "excellent control / تحكم ممتاز"), you may omit it or only note it inside the pillar summary unless clearly numeric — prefer exact numbers from the text.
3. Also classify ANY extra field tests or observations (e.g., 10m sprint, Yo-Yo, juggling, shooting, injury tightness, diet notes, attitude) into the 4 section summary arrays: physicalNotes, technicalNotes, mentalNotes, nutritionNotes.
4. Provide:
   - summaryNote: concise executive evaluator summary combining the key findings & recommendations.
   - detectedItems: flat list of extracted tests with { pillar, label, valueText } so the coach can verify every extracted measurement before saving.
5. Write all text outputs (summaryNote, pillar notes, labels) in ${langNames[effectiveLang] || langNames.ar}.
`.trim();

      const prompt = `
ATHLETE CONTEXT:
${JSON.stringify(safeAthlete, null, 2)}

COACH'S RAW WRITTEN FIELD TEST REPORT:
"""
${rawText.trim()}
"""

Analyze the report, extract numeric test metrics into their exact sections (returning null for unmentioned metrics), categorize extra field observations into the 4 sections, and return strict JSON.
`.trim();

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              physical: {
                type: Type.OBJECT,
                properties: {
                  sprint30mSec: { type: Type.NUMBER, nullable: true },
                  verticalJumpCm: { type: Type.NUMBER, nullable: true },
                  beepTestLevel: { type: Type.NUMBER, nullable: true },
                  agilityTTestSec: { type: Type.NUMBER, nullable: true },
                  flexibilityCm: { type: Type.NUMBER, nullable: true },
                  endurancePushups: { type: Type.INTEGER, nullable: true },
                },
              },
              technical: {
                type: Type.OBJECT,
                properties: {
                  ballControl: { type: Type.NUMBER, nullable: true },
                  passingAccuracyPct: { type: Type.NUMBER, nullable: true },
                  decisionMakingSpeed: { type: Type.NUMBER, nullable: true },
                  tacticalDiscipline: { type: Type.NUMBER, nullable: true },
                },
              },
              mental: {
                type: Type.OBJECT,
                properties: {
                  focusUnderPressure: { type: Type.NUMBER, nullable: true },
                  resilience: { type: Type.NUMBER, nullable: true },
                  leadershipCommunication: { type: Type.NUMBER, nullable: true },
                },
              },
              nutritionRecovery: {
                type: Type.OBJECT,
                properties: {
                  sleepHoursAvg: { type: Type.NUMBER, nullable: true },
                  hydrationScore: { type: Type.NUMBER, nullable: true },
                  recoveryAdherence: { type: Type.NUMBER, nullable: true },
                },
              },
              sectionNotes: {
                type: Type.OBJECT,
                properties: {
                  physical: { type: Type.ARRAY, items: { type: Type.STRING } },
                  technical: { type: Type.ARRAY, items: { type: Type.STRING } },
                  mental: { type: Type.ARRAY, items: { type: Type.STRING } },
                  nutritionRecovery: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["physical", "technical", "mental", "nutritionRecovery"],
              },
              detectedItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    pillar: {
                      type: Type.STRING,
                      enum: ["physical", "technical", "mental", "nutrition"],
                    },
                    label: { type: Type.STRING },
                    valueText: { type: Type.STRING },
                  },
                  required: ["pillar", "label", "valueText"],
                },
              },
              summaryNote: { type: Type.STRING },
            },
            required: [
              "physical",
              "technical",
              "mental",
              "nutritionRecovery",
              "sectionNotes",
              "detectedItems",
              "summaryNote",
            ],
          },
        },
      });

      const outText = response.text;
      if (!outText) {
        return res.status(502).json({
          error: "AI model did not return a structured assessment analysis. Please try again.",
        });
      }

      const parsed = JSON.parse(outText);

      const bound = (val: unknown, min: number, max: number, decimals = 2): number | null => {
        if (typeof val !== "number" || !Number.isFinite(val)) return null;
        const clamped = Math.max(min, Math.min(max, val));
        const factor = Math.pow(10, decimals);
        return Math.round(clamped * factor) / factor;
      };

      const sanitizedResult = {
        physical: {
          sprint30mSec: bound(parsed?.physical?.sprint30mSec, 2.5, 9.0, 2),
          verticalJumpCm: bound(parsed?.physical?.verticalJumpCm, 10, 120, 1),
          beepTestLevel: bound(parsed?.physical?.beepTestLevel, 1, 21, 1),
          agilityTTestSec: bound(parsed?.physical?.agilityTTestSec, 5, 25, 2),
          flexibilityCm: bound(parsed?.physical?.flexibilityCm, -20, 40, 1),
          endurancePushups: bound(parsed?.physical?.endurancePushups, 0, 200, 0),
        },
        technical: {
          ballControl: bound(parsed?.technical?.ballControl, 1, 10, 1),
          passingAccuracyPct: bound(parsed?.technical?.passingAccuracyPct, 0, 100, 0),
          decisionMakingSpeed: bound(parsed?.technical?.decisionMakingSpeed, 1, 10, 1),
          tacticalDiscipline: bound(parsed?.technical?.tacticalDiscipline, 1, 10, 1),
        },
        mental: {
          focusUnderPressure: bound(parsed?.mental?.focusUnderPressure, 1, 10, 1),
          resilience: bound(parsed?.mental?.resilience, 1, 10, 1),
          leadershipCommunication: bound(parsed?.mental?.leadershipCommunication, 1, 10, 1),
        },
        nutritionRecovery: {
          sleepHoursAvg: bound(parsed?.nutritionRecovery?.sleepHoursAvg, 2, 14, 1),
          hydrationScore: bound(parsed?.nutritionRecovery?.hydrationScore, 1, 10, 1),
          recoveryAdherence: bound(parsed?.nutritionRecovery?.recoveryAdherence, 1, 10, 1),
        },
        sectionNotes: {
          physical: Array.isArray(parsed?.sectionNotes?.physical)
            ? parsed.sectionNotes.physical.filter((s: unknown) => typeof s === "string").slice(0, 10)
            : [],
          technical: Array.isArray(parsed?.sectionNotes?.technical)
            ? parsed.sectionNotes.technical.filter((s: unknown) => typeof s === "string").slice(0, 10)
            : [],
          mental: Array.isArray(parsed?.sectionNotes?.mental)
            ? parsed.sectionNotes.mental.filter((s: unknown) => typeof s === "string").slice(0, 10)
            : [],
          nutritionRecovery: Array.isArray(parsed?.sectionNotes?.nutritionRecovery)
            ? parsed.sectionNotes.nutritionRecovery.filter((s: unknown) => typeof s === "string").slice(0, 10)
            : [],
        },
        detectedItems: Array.isArray(parsed?.detectedItems)
          ? parsed.detectedItems
              .filter(
                (it: any) =>
                  it &&
                  typeof it.label === "string" &&
                  typeof it.valueText === "string" &&
                  ["physical", "technical", "mental", "nutrition"].includes(it.pillar)
              )
              .slice(0, 30)
          : [],
        summaryNote: typeof parsed?.summaryNote === "string" ? parsed.summaryNote.slice(0, 1500) : "",
      };

      return res.json(sanitizedResult);
    } catch (error: any) {
      console.error("Error in /api/parse-assessment-text:", error);
      return res.status(500).json({
        error:
          error?.message ||
          "An error occurred while analyzing the written test report.",
      });
    }
  });

  // Vite Integration
  const distPath = path.join(process.cwd(), "dist");
  const hasDist = fs.existsSync(path.join(distPath, "index.html"));
  const isProduction = process.env.NODE_ENV === "production" && hasDist;

  if (!isProduction) {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log(`Starting server in production mode on port ${PORT}...`);
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      const indexPath = path.join(distPath, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(503).send("Application build in progress. Please refresh.");
      }
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
