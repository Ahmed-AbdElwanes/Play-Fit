import { GoogleGenAI, Type } from "@google/genai";

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      return res.status(400).json({
        error:
          "GEMINI_API_KEY غير مفعّل على السيرفر. برجاء إضافته في إعدادات البيئة (Settings > Secrets).",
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

    return res.status(200).json({
      executiveComparison: parsed.executiveComparison,
      historicalTrendSummary: parsed.historicalTrendSummary,
      motivationMessage: parsed.motivationMessage,
      priorityNodeId: parsed.priorityNodeId || activeNode?.id,
      improvementRoadmap: (parsed.improvementRoadmap || []).slice(0, 6),
      generatedAt: new Date().toISOString(),
      language: effectiveLang,
    });
  } catch (error: any) {
    console.error("Biometric AI analysis error:", error);
    return res.status(500).json({
      error:
        error?.message ||
        "An error occurred while running biomechanical analysis via Gemini API.",
    });
  }
}
