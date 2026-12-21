import {
  FALLACY_CATEGORY_MAP,
  FALLACY_TYPES,
  LLMOutputSchema,
  type LLMOutput,
  type PublicAppConfig,
  type SensitivityLevel,
  type SupportedLanguage,
} from "../types";

/**
 * Default menggunakan model Flash-Lite terbaru agar kuota free tier lebih hemat.
 * Pengguna dapat meng-override lewat GEMINI_MODEL di .env.local.
 */
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";
export const DEFAULT_OPENAI_BASE_URL = "https://api.openai.com/v1";

export class AIProviderError extends Error {
  public readonly status?: number;
  public readonly isRateLimit: boolean;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "AIProviderError";
    this.status = status;
    this.isRateLimit = status === 429;
  }
}

interface ResolvedProviderConfig {
  provider: "gemini" | "openai";
  apiKey: string;
  model: string;
  baseUrl?: string;
}

export function resolveAIConfig(): ResolvedProviderConfig | null {
  const explicitProvider = process.env.AI_PROVIDER?.trim().toLowerCase();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (explicitProvider === "gemini" && geminiKey) {
    return {
      provider: "gemini",
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
    };
  }

  if (explicitProvider === "openai" && openaiKey) {
    return {
      provider: "openai",
      apiKey: openaiKey,
      model: process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL,
      baseUrl: (process.env.OPENAI_BASE_URL?.trim() || DEFAULT_OPENAI_BASE_URL).replace(
        /\/+$/,
        ""
      ),
    };
  }

  if (geminiKey) {
    return {
      provider: "gemini",
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
    };
  }

  if (openaiKey) {
    return {
      provider: "openai",
      apiKey: openaiKey,
      model: process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL,
      baseUrl: (process.env.OPENAI_BASE_URL?.trim() || DEFAULT_OPENAI_BASE_URL).replace(
        /\/+$/,
        ""
      ),
    };
  }

  return null;
}

/**
 * Konfigurasi publik yang aman dikirim ke browser (tanpa API key).
 */
export function getPublicAppConfig(): PublicAppConfig {
  const ai = resolveAIConfig();
  return {
    aiConfigured: Boolean(ai),
    provider: ai?.provider ?? null,
    model: ai?.model ?? null,
    defaultEngine: ai ? "ai" : "local",
  };
}

function buildSystemPrompt(
  outputLanguage: SupportedLanguage,
  sensitivity: SensitivityLevel
): string {
  const taxonomyList = FALLACY_TYPES.map(
    (type) => `- "${type}" (category: "${FALLACY_CATEGORY_MAP[type]}")`
  ).join("\n");

  const langLabel =
    outputLanguage === "en" ? "English" : "Bahasa Indonesia";

  return `You are LogiCek, a rigorous logical fallacy analyst.
Your job is to inspect the user's text strictly for logical structure flaws — NOT external fact-checking.

STRICT RULES:
1. You MUST ONLY use the exact 15 fallacy types below (do NOT invent new types):
${taxonomyList}
2. Each finding's "category" MUST exactly match its fallacyType mapping above.
3. Analyze both explicit claims and implicit argumentative moves (such as implied premises, indirect dismissals, framing shifts, or unstated conclusions). Do NOT exempt a passage merely because it is presented as personal opinion, public speech, commentary, or rhetorical phrasing—evaluate the underlying logical move.
4. Still avoid false positives: do NOT flag well-reasoned opinions, polite evidence-based criticism, genuine factual disagreements, harmless jokes, or light non-argumentative sarcasm when no logical flaw is present.
5. If no clear fallacy exists, return an empty "findings" array.
6. "exactQuote" MUST be copied verbatim from the user's text so the UI can highlight it accurately.
7. Write "summary", "explanation", and "suggestion" in ${langLabel}.
8. Sensitivity mode: "${sensitivity}". (strict = flag subtler patterns; balanced = clear patterns only; lenient = only high-confidence clear fallacies).
9. Output ONLY valid JSON matching this schema:
{
  "language": "id" | "en",
  "summary": "string",
  "totalSentences": number,
  "findings": [
    {
      "id": "f-001",
      "sentenceIndex": number,
      "exactQuote": "verbatim substring from input",
      "fallacyType": one of the 15 exact strings above,
      "category": matching category,
      "severity": "low" | "medium" | "high",
      "confidence": number between 0 and 1,
      "explanation": "contextual explanation",
      "suggestion": "constructive reframing suggestion"
    }
  ]
}`;
}

function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  return trimmed;
}

export async function runAIAnalysis(
  text: string,
  outputLanguage: SupportedLanguage,
  sensitivity: SensitivityLevel
): Promise<{ output: LLMOutput; provider: "gemini" | "openai" }> {
  const config = resolveAIConfig();
  if (!config) {
    throw new Error("Mode AI belum dikonfigurasi di .env.local.");
  }

  const systemPrompt = buildSystemPrompt(outputLanguage, sensitivity);
  const rawText =
    config.provider === "gemini"
      ? await callGemini(config, systemPrompt, text)
      : await callOpenAI(config, systemPrompt, text);

  const jsonString = extractJsonString(rawText);
  const parsed = JSON.parse(jsonString);
  const validated = LLMOutputSchema.parse(parsed);

  return {
    output: validated,
    provider: config.provider,
  };
}

async function callGemini(
  config: ResolvedProviderConfig,
  systemPrompt: string,
  userText: string
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.model
  )}:generateContent`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": config.apiKey,
    },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: `Analyze the following text:\n\n${userText}` }],
        },
      ],
      generationConfig: {
        temperature: 0.15,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(25_000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new AIProviderError(
      `Gemini API HTTP ${response.status}: ${errText.slice(0, 200)}`,
      response.status
    );
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) {
    throw new Error("Respons Gemini API kosong.");
  }
  return content;
}

async function callOpenAI(
  config: ResolvedProviderConfig,
  systemPrompt: string,
  userText: string
): Promise<string> {
  const url = `${config.baseUrl}/chat/completions`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.15,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userText },
      ],
    }),
    signal: AbortSignal.timeout(25_000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new AIProviderError(
      `OpenAI API HTTP ${response.status}: ${errText.slice(0, 200)}`,
      response.status
    );
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Respons OpenAI API kosong.");
  }
  return content;
}
