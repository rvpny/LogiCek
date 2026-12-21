import { z } from "zod";

export const FALLACY_TYPES = [
  "Ad Hominem",
  "Red Herring",
  "Appeal to Emotion",
  "Appeal to Authority",
  "Bandwagon",
  "Tu Quoque",
  "Strawman",
  "False Dilemma",
  "Slippery Slope",
  "Circular Reasoning",
  "Loaded Question",
  "Hasty Generalization",
  "Post Hoc",
  "Cherry Picking",
  "Equivocation",
] as const;

export const FALLACY_CATEGORIES = [
  "Relevance",
  "Presumption",
  "Induction",
  "Ambiguity",
] as const;

export const SEVERITY_LEVELS = ["low", "medium", "high"] as const;
export const SUPPORTED_LANGUAGES = ["id", "en"] as const;
export const LANGUAGE_MODES = ["auto", "id", "en"] as const;
export const SENSITIVITY_LEVELS = ["strict", "balanced", "lenient"] as const;
export const ENGINE_MODES = ["auto", "local", "ai"] as const;

export type FallacyType = (typeof FALLACY_TYPES)[number];
export type FallacyCategory = (typeof FALLACY_CATEGORIES)[number];
export type SeverityLevel = (typeof SEVERITY_LEVELS)[number];
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export type LanguageMode = (typeof LANGUAGE_MODES)[number];
export type SensitivityLevel = (typeof SENSITIVITY_LEVELS)[number];
export type EngineMode = (typeof ENGINE_MODES)[number];
export type EngineUsed = "local" | "gemini" | "openai";

/**
 * Pemetaan tunggal (single source of truth) antara 15 jenis fallacy dan kategorinya.
 * Digunakan untuk validasi skema Zod agar kategori selalu konsisten dengan fallacyType.
 */
export const FALLACY_CATEGORY_MAP: Record<FallacyType, FallacyCategory> = {
  "Ad Hominem": "Relevance",
  "Red Herring": "Relevance",
  "Appeal to Emotion": "Relevance",
  "Appeal to Authority": "Relevance",
  Bandwagon: "Relevance",
  "Tu Quoque": "Relevance",
  Strawman: "Presumption",
  "False Dilemma": "Presumption",
  "Slippery Slope": "Presumption",
  "Circular Reasoning": "Presumption",
  "Loaded Question": "Presumption",
  "Hasty Generalization": "Induction",
  "Post Hoc": "Induction",
  "Cherry Picking": "Induction",
  Equivocation: "Ambiguity",
};

export const FallacyTypeSchema = z.enum(FALLACY_TYPES);
export const FallacyCategorySchema = z.enum(FALLACY_CATEGORIES);
export const SeveritySchema = z.enum(SEVERITY_LEVELS);
export const LanguageSchema = z.enum(SUPPORTED_LANGUAGES);
export const LanguageModeSchema = z.enum(LANGUAGE_MODES);
export const SensitivitySchema = z.enum(SENSITIVITY_LEVELS);
export const EngineModeSchema = z.enum(ENGINE_MODES);

/**
 * Validasi ketat untuk satu temuan fallacy.
 * - `fallacyType` wajib salah satu dari 15 enum resmi.
 * - `category` wajib konsisten dengan `FALLACY_CATEGORY_MAP[fallacyType]`.
 */
export const FindingSchema = z
  .object({
    id: z.string().min(1).max(64),
    sentenceIndex: z.number().int().min(0),
    exactQuote: z.string().min(3).max(1500),
    fallacyType: FallacyTypeSchema,
    category: FallacyCategorySchema,
    severity: SeveritySchema,
    confidence: z.number().min(0).max(1),
    explanation: z.string().min(5).max(1000),
    suggestion: z.string().min(5).max(1000),
  })
  .superRefine((val, ctx) => {
    const expectedCategory = FALLACY_CATEGORY_MAP[val.fallacyType];
    if (val.category !== expectedCategory) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["category"],
        message: `Kategori "${val.category}" tidak konsisten untuk "${val.fallacyType}". Seharusnya "${expectedCategory}".`,
      });
    }
  });

export const LLMOutputSchema = z.object({
  language: LanguageSchema,
  summary: z.string().min(5).max(1000),
  totalSentences: z.number().int().min(1),
  findings: z.array(FindingSchema).max(30),
});

export const AnalyzeResponseSchema = z.object({
  language: LanguageSchema,
  overallScore: z.number().int().min(0).max(100),
  summary: z.string().min(1),
  totalSentences: z.number().int().min(1),
  findings: z.array(FindingSchema),
  engineUsed: z.enum(["local", "gemini", "openai"]),
  fallbackUsed: z.boolean().default(false),
  notice: z.string().optional(),
  analyzedAt: z.string(),
  sensitivity: SensitivitySchema,
  outputLanguage: LanguageSchema,
  categoryCounts: z.object({
    Relevance: z.number().int().min(0),
    Presumption: z.number().int().min(0),
    Induction: z.number().int().min(0),
    Ambiguity: z.number().int().min(0),
  }),
});

export const AnalyzeRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Teks tidak boleh kosong.")
    .max(10000, "Teks melebihi batas maksimal 10.000 karakter."),
  languageMode: LanguageModeSchema.default("auto"),
  outputLanguage: LanguageSchema.default("id"),
  sensitivity: SensitivitySchema.default("balanced"),
  engineMode: EngineModeSchema.default("auto"),
});

export type Finding = z.infer<typeof FindingSchema>;
export type LLMOutput = z.infer<typeof LLMOutputSchema>;
export type AnalyzeResponse = z.infer<typeof AnalyzeResponseSchema>;
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

export interface PublicAppConfig {
  aiConfigured: boolean;
  provider: "gemini" | "openai" | null;
  model: string | null;
  defaultEngine: "local" | "ai";
}

export interface FeedbackEntry {
  findingId: string;
  historyId: string;
  verdict: "accurate" | "inaccurate";
  fallacyType: FallacyType;
  updatedAt: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  text: string;
  result: AnalyzeResponse;
  createdAt: string;
}

export const WORD_LIMITS = {
  min: 10,
  max: 1500,
  maxChars: 10000,
} as const;

export const SENSITIVITY_THRESHOLDS: Record<SensitivityLevel, number> = {
  strict: 0.5,
  balanced: 0.65,
  lenient: 0.78,
};

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}
