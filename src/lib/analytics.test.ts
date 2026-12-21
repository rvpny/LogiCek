import { describe, expect, it } from "vitest";
import { computeAnalyticsSummary } from "./analytics";
import type { FeedbackEntry, HistoryItem } from "./types";

function makeHistoryItem(
  id: string,
  score: number,
  language: "id" | "en",
  fallacies: Array<{ type: "Ad Hominem" | "False Dilemma" | "Post Hoc"; category: "Relevance" | "Presumption" | "Induction" }>
): HistoryItem {
  return {
    id,
    title: `Sample ${id}`,
    text: "Contoh teks untuk pengujian analitik riwayat lokal.",
    createdAt: "2026-12-21T00:00:00.000Z",
    result: {
      language,
      overallScore: score,
      summary: "Ringkasan uji.",
      totalSentences: 2,
      engineUsed: "local",
      fallbackUsed: false,
      analyzedAt: "2026-12-21T00:00:00.000Z",
      sensitivity: "balanced",
      outputLanguage: "id",
      categoryCounts: {
        Relevance: fallacies.filter((f) => f.category === "Relevance").length,
        Presumption: fallacies.filter((f) => f.category === "Presumption").length,
        Induction: fallacies.filter((f) => f.category === "Induction").length,
        Ambiguity: 0,
      },
      findings: fallacies.map((f, idx) => ({
        id: `f-${idx + 1}`,
        sentenceIndex: idx,
        exactQuote: "Kutipan teks uji.",
        fallacyType: f.type,
        category: f.category,
        severity: "medium",
        confidence: 0.82,
        explanation: "Penjelasan uji.",
        suggestion: "Saran perbaikan uji.",
      })),
    },
  };
}

describe("computeAnalyticsSummary", () => {
  it("menangani riwayat dan feedback kosong dengan aman", () => {
    const summary = computeAnalyticsSummary([], {});
    expect(summary.totalAnalyses).toBe(0);
    expect(summary.totalFindings).toBe(0);
    expect(summary.averageEstimatedScore).toBeNull();
    expect(summary.topFallacies).toHaveLength(0);
    expect(summary.feedbackStats).toEqual({
      accurate: 0,
      inaccurate: 0,
      total: 0,
      helpfulRatePct: null,
    });
  });

  it("menghitung rata-rata estimasi skor, distribusi kategori, urutan fallacy, dan rasio feedback", () => {
    const history: HistoryItem[] = [
      makeHistoryItem("h-1", 60, "id", [
        { type: "Ad Hominem", category: "Relevance" },
        { type: "False Dilemma", category: "Presumption" },
      ]),
      makeHistoryItem("h-2", 80, "en", [
        { type: "Ad Hominem", category: "Relevance" },
        { type: "Post Hoc", category: "Induction" },
      ]),
      makeHistoryItem("h-3", 94, "id", []),
    ];

    const feedback: Record<string, FeedbackEntry> = {
      "h-1::f-1": {
        historyId: "h-1",
        findingId: "f-1",
        fallacyType: "Ad Hominem",
        verdict: "accurate",
        updatedAt: "2026-12-21T00:00:00.000Z",
      },
      "h-1::f-2": {
        historyId: "h-1",
        findingId: "f-2",
        fallacyType: "False Dilemma",
        verdict: "accurate",
        updatedAt: "2026-12-21T00:00:00.000Z",
      },
      "h-2::f-1": {
        historyId: "h-2",
        findingId: "f-1",
        fallacyType: "Ad Hominem",
        verdict: "accurate",
        updatedAt: "2026-12-21T00:00:00.000Z",
      },
      "h-2::f-2": {
        historyId: "h-2",
        findingId: "f-2",
        fallacyType: "Post Hoc",
        verdict: "inaccurate",
        updatedAt: "2026-12-21T00:00:00.000Z",
      },
    };

    const summary = computeAnalyticsSummary(history, feedback);
    expect(summary.totalAnalyses).toBe(3);
    expect(summary.totalFindings).toBe(4);
    expect(summary.averageEstimatedScore).toBe(78); // (60+80+94)/3 = 78
    expect(summary.languageCounts).toEqual({ id: 2, en: 1 });
    expect(summary.categoryDistribution).toEqual({
      Relevance: 2,
      Presumption: 1,
      Induction: 1,
      Ambiguity: 0,
    });
    expect(summary.topFallacies[0]).toEqual({
      type: "Ad Hominem",
      category: "Relevance",
      count: 2,
    });
    expect(summary.feedbackStats).toEqual({
      accurate: 3,
      inaccurate: 1,
      total: 4,
      helpfulRatePct: 75,
    });
  });
});
