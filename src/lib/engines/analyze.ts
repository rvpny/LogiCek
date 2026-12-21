import {
  type AnalyzeRequest,
  type AnalyzeResponse,
  type EngineUsed,
  type LLMOutput,
} from "../types";
import {
  calculateOverallScore,
  countByCategory,
  filterBySensitivity,
} from "../scoring";
import { runLocalHeuristicEngine } from "./local-heuristic";
import {
  AIProviderError,
  resolveAIConfig,
  runAIAnalysis,
} from "./ai-provider";

export async function analyzeTextHybrid(
  request: AnalyzeRequest
): Promise<AnalyzeResponse> {
  const aiConfig = resolveAIConfig();
  const wantsAI =
    request.engineMode === "ai" ||
    (request.engineMode === "auto" && Boolean(aiConfig));

  let rawOutput: LLMOutput;
  let engineUsed: EngineUsed = "local";
  let fallbackUsed = false;
  let notice: string | undefined;

  if (wantsAI && aiConfig) {
    try {
      const aiResult = await runAIAnalysis(
        request.text,
        request.outputLanguage,
        request.sensitivity
      );
      rawOutput = aiResult.output;
      engineUsed = aiResult.provider;
    } catch (error) {
      fallbackUsed = true;
      rawOutput = runLocalHeuristicEngine(
        request.text,
        request.languageMode,
        request.outputLanguage
      );
      engineUsed = "local";

      if (error instanceof AIProviderError && error.isRateLimit) {
        notice =
          request.outputLanguage === "en"
            ? "AI API rate limit reached (HTTP 429). LogiCek fell back immediately to Local Heuristic Mode without retrying to preserve your quota."
            : "Batas kuota AI API tercapai (HTTP 429). LogiCek langsung beralih ke Mode Lokal Heuristik tanpa retry agar kuota tidak terbuang.";
      } else {
        notice =
          request.outputLanguage === "en"
            ? "AI Mode was unavailable or returned invalid output, so LogiCek automatically fell back to Local Heuristic Mode."
            : "Mode AI sedang tidak tersedia atau mengembalikan format tidak valid, sehingga LogiCek otomatis beralih ke Mode Lokal Heuristik.";
      }
    }
  } else {
    if (request.engineMode === "ai" && !aiConfig) {
      fallbackUsed = true;
      notice =
        request.outputLanguage === "en"
          ? "AI API key is not configured in .env.local. Running in Local Heuristic Mode."
          : "API key AI belum dikonfigurasi di .env.local. Analisis dijalankan menggunakan Mode Lokal Heuristik.";
    }
    rawOutput = runLocalHeuristicEngine(
      request.text,
      request.languageMode,
      request.outputLanguage
    );
    engineUsed = "local";
  }

  const filteredFindings = filterBySensitivity(
    rawOutput.findings,
    request.sensitivity
  );
  const overallScore = calculateOverallScore(
    filteredFindings,
    rawOutput.totalSentences
  );
  const categoryCounts = countByCategory(filteredFindings);

  // Perbarui ringkasan jika filter sensitivitas menyaring sebagian temuan
  let summary = rawOutput.summary;
  if (filteredFindings.length !== rawOutput.findings.length) {
    summary =
      request.outputLanguage === "en"
        ? filteredFindings.length === 0
          ? `After applying ${request.sensitivity} sensitivity filtering, no findings exceeded the confidence threshold.`
          : `${filteredFindings.length} finding(s) met the confidence threshold for ${request.sensitivity} sensitivity mode.`
        : filteredFindings.length === 0
          ? `Setelah filter sensitivitas ${request.sensitivity}, tidak ada temuan yang melewati ambang batas keyakinan.`
          : `Ditemukan ${filteredFindings.length} potensi sesat pikir yang melewati ambang batas sensitivitas ${request.sensitivity}.`;
  }

  return {
    language: rawOutput.language,
    overallScore,
    summary,
    totalSentences: rawOutput.totalSentences,
    findings: filteredFindings,
    engineUsed,
    fallbackUsed,
    notice,
    analyzedAt: new Date().toISOString(),
    sensitivity: request.sensitivity,
    outputLanguage: request.outputLanguage,
    categoryCounts,
  };
}
