import type {
  FallacyCategory,
  Finding,
  SensitivityLevel,
  SeverityLevel,
  SupportedLanguage,
} from "./types";
import { SENSITIVITY_THRESHOLDS } from "./types";

const SEVERITY_WEIGHT: Record<SeverityLevel, number> = {
  low: 7,
  medium: 13,
  high: 20,
};

/**
 * Memecah teks menjadi daftar kalimat dengan offset awal dan akhir yang presisi.
 */
export interface SentenceSpan {
  index: number;
  text: string;
  start: number;
  end: number;
}

export function splitSentencesWithOffsets(text: string): SentenceSpan[] {
  const sentences: SentenceSpan[] = [];
  // Pisahkan pada tanda akhir kalimat (. ! ?) diikuti spasi/akhir string, atau baris baru ganda
  const regex = /[^.!?\n]+(?:[.!?]+["'”’)]*|\n+|$)/g;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    const raw = match[0];
    const leadingWs = raw.match(/^\s*/)?.[0].length ?? 0;
    const trailingWs = raw.match(/\s*$/)?.[0].length ?? 0;
    const trimmed = raw.trim();

    if (trimmed.length >= 3) {
      sentences.push({
        index: idx,
        text: trimmed,
        start: match.index + leadingWs,
        end: match.index + raw.length - trailingWs,
      });
      idx += 1;
    }
  }

  if (sentences.length === 0 && text.trim().length > 0) {
    const leadingWs = text.match(/^\s*/)?.[0].length ?? 0;
    const trailingWs = text.match(/\s*$/)?.[0].length ?? 0;
    sentences.push({
      index: 0,
      text: text.trim(),
      start: leadingWs,
      end: text.length - trailingWs,
    });
  }

  return sentences;
}

/**
 * Deteksi bahasa sederhana berbasis kosakata fungsi ID vs EN.
 */
export function detectLanguage(text: string): SupportedLanguage {
  const lower = text.toLowerCase();
  const idMarkers = [
    "yang",
    "dan",
    "tidak",
    "bukan",
    "dengan",
    "untuk",
    "karena",
    "akan",
    "dari",
    "pada",
    "dalam",
    "ini",
    "itu",
    "juga",
    "kamu",
    "saya",
    "kita",
    "kami",
    "pasti",
    "sudah",
    "belum",
    "sejak",
    "atau",
    "jadi",
  ];
  const enMarkers = [
    "the",
    "and",
    "not",
    "with",
    "for",
    "because",
    "will",
    "from",
    "this",
    "that",
    "have",
    "your",
    "you",
    "they",
    "their",
    "would",
    "should",
    "either",
    "since",
    "about",
    "never",
    "always",
    "everyone",
    "people",
  ];

  const tokens = lower.match(/\b[a-z]+\b/g) ?? [];
  let idScore = 0;
  let enScore = 0;

  for (const token of tokens) {
    if (idMarkers.includes(token)) idScore += 1;
    if (enMarkers.includes(token)) enScore += 1;
  }

  return enScore > idScore ? "en" : "id";
}

/**
 * Filter temuan berdasarkan ambang confidence dari mode sensitivitas.
 */
export function filterBySensitivity(
  findings: Finding[],
  sensitivity: SensitivityLevel
): Finding[] {
  const threshold = SENSITIVITY_THRESHOLDS[sensitivity];
  return findings.filter((f) => f.confidence >= threshold);
}

/**
 * Hitung estimasi skor kualitas logika (0-100) secara deterministik.
 * Bukan ukuran kebenaran faktual, melainkan estimasi heuristik dari kepadatan & keparahan temuan.
 */
export function calculateOverallScore(
  findings: Finding[],
  totalSentences: number
): number {
  if (findings.length === 0) return 94;

  const safeSentences = Math.max(1, totalSentences);
  const rawPenalty = findings.reduce((sum, f) => {
    const base = SEVERITY_WEIGHT[f.severity];
    const confidenceFactor = 0.65 + 0.35 * f.confidence;
    return sum + base * confidenceFactor;
  }, 0);

  // Normalisasi ringan agar teks panjang tidak langsung jatuh ke 0 karena 1-2 temuan
  const densityMultiplier = Math.min(1.35, Math.max(0.6, 4 / safeSentences));
  const penalty = rawPenalty * (0.55 + 0.45 * densityMultiplier);

  return Math.max(8, Math.min(92, Math.round(100 - penalty)));
}

export function countByCategory(
  findings: Finding[]
): Record<FallacyCategory, number> {
  const counts: Record<FallacyCategory, number> = {
    Relevance: 0,
    Presumption: 0,
    Induction: 0,
    Ambiguity: 0,
  };

  for (const finding of findings) {
    counts[finding.category] += 1;
  }

  return counts;
}
