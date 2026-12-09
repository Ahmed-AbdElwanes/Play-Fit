import { GoogleGenAI, Type } from "@google/genai";

const REQUIRED_HORIZONS = [6, 12, 18, 24, 36, 60, 120] as const;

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
          "GEMINI_API_KEY غير مفعّل على السيرفر. برجاء إضافته في إعدادات البيئة (Secrets / Environment Variables).",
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

    const conversationContext = Array.isArray(chatHistory) && chatHistory.length > 0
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
        error: "لم يُرجِع نموذج الذكاء الاصطناعي بيانات صالحة. حاول مرة أخرى.",
      });
    }

    const parsed = JSON.parse(rawText);

    // Ensure all 7 exact horizons are present and cleanly ordered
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

    return res.status(200).json({
      coachReply: parsed.coachReply,
      motivationNote: parsed.motivationNote,
      workPlan: (parsed.workPlan || []).slice(0, 5),
      projections: normalizedProjections,
    });
  } catch (error: any) {
    console.error("Athlete evolution AI error:", error);
    return res.status(500).json({
      error: error?.message || "حدث خطأ أثناء تحليل خطة التطوير بالذكاء الاصطناعي.",
    });
  }
}
