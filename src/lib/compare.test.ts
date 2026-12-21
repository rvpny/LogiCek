import { describe, expect, it } from "vitest";
import { compareResults } from "./compare";
import type { AnalyzeResponse, FallacyCategory, FallacyType } from "./types";

function makeResult(
  score: number,
  fallacies: Array<{ type: FallacyType; category: FallacyCategory }>
): AnalyzeResponse {
  const categoryCounts: Record<FallacyCategory, number> = {
    Relevance: 0,
    Presumption: 0,
    Induction: 0,
    Ambiguity: 0,
  };
  for (const f of fallacies) {
    categoryCounts[f.category] += 1;
  }

  return {
    language: "id",
    overallScore: score,
    summary: "Ringkasan uji perbandingan.",
    totalSentences: 2,
    engineUsed: "local",
    fallbackUsed: false,
    analyzedAt: "2026-12-21T00:00:00.000Z",
    sensitivity: "balanced",
    outputLanguage: "id",
    categoryCounts,
    findings: fallacies.map((f, idx) => ({
      id: `f-${idx + 1}`,
      sentenceIndex: idx,
      exactQuote: "Kutipan contoh.",
      fallacyType: f.type,
      category: f.category,
      severity: "medium",
      confidence: 0.85,
      explanation: "Penjelasan uji.",
      suggestion: "Saran perbaikan uji.",
    })),
  };
}

describe("compareResults", () => {
  it("menghitung selisih estimasi skor, kategori, serta fallacy berkurang/bertambah/tetap", () => {
    const a = makeResult(58, [
      { type: "Ad Hominem", category: "Relevance" },
      { type: "False Dilemma", category: "Presumption" },
    ]);
    const b = makeResult(82, [
      { type: "False Dilemma", category: "Presumption" },
      { type: "Post Hoc", category: "Induction" },
    ]);

    const cmp = compareResults(a, b);
    expect(cmp.scoreDelta).toBe(24);
    expect(cmp.findingCountDelta).toBe(0);
    expect(cmp.categoryDeltas.Relevance).toEqual({ a: 1, b: 0, delta: -1 });
    expect(cmp.categoryDeltas.Presumption).toEqual({ a: 1, b: 1, delta: 0 });
    expect(cmp.categoryDeltas.Induction).toEqual({ a: 0, b: 1, delta: 1 });
    expect(cmp.resolvedTypes).toEqual(["Ad Hominem"]);
    expect(cmp.newTypes).toEqual(["Post Hoc"]);
    expect(cmp.persistingTypes).toEqual(["False Dilemma"]);
  });

  it("menangani kasus dua dokumen sama-sama bersih (0 temuan)", () => {
    const clean = makeResult(94, []);
    const cmp = compareResults(clean, clean);
    expect(cmp.scoreDelta).toBe(0);
    expect(cmp.findingCountDelta).toBe(0);
    expect(cmp.resolvedTypes).toEqual([]);
    expect(cmp.newTypes).toEqual([]);
    expect(cmp.persistingTypes).toEqual([]);
  });
});
