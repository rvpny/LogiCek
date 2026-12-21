import { describe, expect, it } from "vitest";
import { buildHighlightSegments, findQuoteOffset } from "./highlight";
import type { Finding } from "./types";

const sampleFinding: Finding = {
  id: "f-001",
  sentenceIndex: 0,
  exactQuote: "Kamu tidak pantas bicara soal ekonomi.",
  fallacyType: "Ad Hominem",
  category: "Relevance",
  severity: "high",
  confidence: 0.86,
  explanation: "Menyerang pribadi pembicara.",
  suggestion: "Fokus pada data ekonomi.",
};

describe("Inline highlight matcher", () => {
  it("mencocokkan exactQuote secara langsung", () => {
    const text = "Awal kalimat. Kamu tidak pantas bicara soal ekonomi. Penutup.";
    const match = findQuoteOffset(text, sampleFinding.exactQuote);
    expect(match).not.toBeNull();
    expect(text.slice(match!.start, match!.end)).toBe(sampleFinding.exactQuote);
  });

  it("mencocokkan dengan toleransi spasi ganda dan tanda kutip lengkung", () => {
    const text = "Ia berkata “kamu tidak pantas  bicara soal ekonomi.”";
    const match = findQuoteOffset(text, '"kamu tidak pantas bicara soal ekonomi."');
    expect(match).not.toBeNull();
  });

  it("mendukung lebih dari 1 fallacy dalam satu kalimat yang sama", () => {
    const text = "Kamu tidak pantas bicara soal ekonomi.";
    const secondFinding: Finding = {
      ...sampleFinding,
      id: "f-002",
      fallacyType: "Appeal to Emotion",
    };

    const { segments, unmatchedFindingIds } = buildHighlightSegments(text, [
      sampleFinding,
      secondFinding,
    ]);

    expect(unmatchedFindingIds).toHaveLength(0);
    expect(segments).toHaveLength(1);
    expect(segments[0].findings).toHaveLength(2);
  });
});
