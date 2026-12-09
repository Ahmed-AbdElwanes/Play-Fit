import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  // CORS configuration
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed. Use POST." });
    return;
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      res.status(400).json({
        error: "Gemini API key is not configured. Please configure GEMINI_API_KEY in your Vercel Project Settings > Environment Variables."
      });
      return;
    }

    const { transactions, debts, brands, targets } = req.body || {};

    const ai = new GoogleGenAI({
      apiKey: apiKey,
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

Please write a brief, professional, and elegant executive financial summary in English. Include:
1. A 2-sentence general health summary.
2. 3 or 4 high-impact, actionable bulleted insights (e.g. "This month expenses increased by X%", "Play Fit generated the highest revenue", "Transportation expenses are higher than average", "Net profit improved by Y%").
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
    res.status(200).json({ summary: summaryText });
  } catch (error: any) {
    console.error("Error in AI Summary Vercel serverless function:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
}
