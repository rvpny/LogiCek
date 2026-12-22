import { describe, expect, it } from "vitest";
import { SAMPLE_TEXTS } from "../samples";
import { calculateOverallScore, filterBySensitivity } from "../scoring";
import { runLocalHeuristicEngine } from "./local-heuristic";
import { FALLACY_CATEGORY_MAP, FindingSchema } from "../types";

const ID_DEBATE_FIXTURE =
  "Kamu tidak pantas bicara soal kebijakan ekonomi karena bisnis kamu sendiri pernah bangkrut lima tahun lalu. Lagipula, kenapa kita sibuk membahas inflasi pangan ketika masih banyak masalah lain yang lebih menarik perhatian? Kamu harus pilih: dukung penuh paket kebijakan ini atau berarti kamu ingin negara ini hancur. Jangan menegur kami soal anggaran perjalanan dinas, dulu pihak kamu sendiri juga melakukan hal yang sama.";

const EN_DEBATE_FIXTURE =
  "You have no right to lecture anyone on fiscal policy because your own startup failed last year. Either you support this proposal completely or you want the entire economy to collapse. Millions of people already believe this quick-fix plan works, so it must be the right solution. If we allow remote work two days a week, soon nobody will work at all and the whole company will go bankrupt.";

describe("Local Heuristic Engine", () => {
  it("mendeteksi potensi fallacy pada teks debat (ID) dengan kategori konsisten", () => {
    const result = runLocalHeuristicEngine(ID_DEBATE_FIXTURE, "auto", "id");

    expect(result.language).toBe("id");
    expect(result.findings.length).toBeGreaterThanOrEqual(3);

    const detectedTypes = result.findings.map((f) => f.fallacyType);
    expect(detectedTypes).toContain("Ad Hominem");
    expect(detectedTypes).toContain("False Dilemma");
    expect(detectedTypes).toContain("Tu Quoque");

    for (const finding of result.findings) {
      expect(FindingSchema.safeParse(finding).success).toBe(true);
      expect(finding.category).toBe(FALLACY_CATEGORY_MAP[finding.fallacyType]);
    }
  });

  it("mendeteksi potensi fallacy pada teks debat bahasa Inggris", () => {
    const result = runLocalHeuristicEngine(EN_DEBATE_FIXTURE, "auto", "en");

    expect(result.language).toBe("en");
    expect(result.findings.length).toBeGreaterThanOrEqual(3);
  });

  it("seluruh SAMPLE_TEXTS bersumber nyata memiliki atribusi sumber dan kontrol negatif tetap 0 temuan", () => {
    expect(SAMPLE_TEXTS.length).toBe(5);
    for (const sample of SAMPLE_TEXTS) {
      expect(sample.source.length).toBeGreaterThan(5);
      expect(sample.text.trim().length).toBeGreaterThan(30);
    }

    const negativeControl = SAMPLE_TEXTS.find((s) => s.isControlNegative);
    expect(negativeControl).toBeDefined();

    const result = runLocalHeuristicEngine(negativeControl!.text, "auto", "id");
    expect(result.findings).toHaveLength(0);
    expect(calculateOverallScore(result.findings, result.totalSentences)).toBe(94);
  });

  it("menerapkan threshold sensitivitas dengan benar", () => {
    const result = runLocalHeuristicEngine(ID_DEBATE_FIXTURE, "id", "id");
    const strict = filterBySensitivity(result.findings, "strict");
    const lenient = filterBySensitivity(result.findings, "lenient");

    expect(strict.length).toBeGreaterThanOrEqual(lenient.length);
  });
});
