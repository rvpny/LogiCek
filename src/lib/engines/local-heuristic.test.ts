import { describe, expect, it } from "vitest";
import { SAMPLE_TEXTS } from "../samples";
import { calculateOverallScore, filterBySensitivity } from "../scoring";
import { runLocalHeuristicEngine } from "./local-heuristic";
import { FALLACY_CATEGORY_MAP, FindingSchema } from "../types";

describe("Local Heuristic Engine", () => {
  it("mendeteksi potensi fallacy pada contoh Debat Politik (ID) dengan kategori konsisten", () => {
    const sample = SAMPLE_TEXTS.find((s) => s.id === "debat-politik")!;
    const result = runLocalHeuristicEngine(sample.text, "auto", "id");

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

  it("mendeteksi potensi fallacy pada contoh bahasa Inggris", () => {
    const sample = SAMPLE_TEXTS.find((s) => s.id === "en-debate")!;
    const result = runLocalHeuristicEngine(sample.text, "auto", "en");

    expect(result.language).toBe("en");
    expect(result.findings.length).toBeGreaterThanOrEqual(3);
  });

  it("tidak memaksakan deteksi palsu pada kontrol negatif Teks Objektif", () => {
    const sample = SAMPLE_TEXTS.find((s) => s.id === "teks-objektif")!;
    const result = runLocalHeuristicEngine(sample.text, "auto", "id");

    expect(result.findings).toHaveLength(0);
    expect(calculateOverallScore(result.findings, result.totalSentences)).toBe(94);
  });

  it("menerapkan threshold sensitivitas dengan benar", () => {
    const sample = SAMPLE_TEXTS.find((s) => s.id === "debat-politik")!;
    const result = runLocalHeuristicEngine(sample.text, "id", "id");
    const strict = filterBySensitivity(result.findings, "strict");
    const lenient = filterBySensitivity(result.findings, "lenient");

    expect(strict.length).toBeGreaterThanOrEqual(lenient.length);
  });
});
