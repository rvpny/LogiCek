import { describe, expect, it } from "vitest";
import {
  AnalyzeRequestSchema,
  FALLACY_CATEGORY_MAP,
  FALLACY_TYPES,
  FindingSchema,
  LLMOutputSchema,
} from "./types";

describe("Strict 15-fallacy Zod schema", () => {
  it("memiliki tepat 15 jenis logical fallacy", () => {
    expect(FALLACY_TYPES).toHaveLength(15);
    expect(Object.keys(FALLACY_CATEGORY_MAP)).toHaveLength(15);
  });

  it("menerima finding valid dengan kategori konsisten", () => {
    const valid = FindingSchema.safeParse({
      id: "f-001",
      sentenceIndex: 0,
      exactQuote: "Kamu tidak pantas bicara soal ekonomi.",
      fallacyType: "Ad Hominem",
      category: "Relevance",
      severity: "high",
      confidence: 0.9,
      explanation: "Menyerang pribadi pembicara, bukan argumen.",
      suggestion: "Fokus pada data dan premis argumen.",
    });

    expect(valid.success).toBe(true);
  });

  it("menolak fallacyType di luar 15 taksonomi resmi", () => {
    const invalid = FindingSchema.safeParse({
      id: "f-002",
      sentenceIndex: 0,
      exactQuote: "Ini adalah contoh kutipan bebas.",
      fallacyType: "Made Up Fallacy",
      category: "Relevance",
      severity: "low",
      confidence: 0.8,
      explanation: "Penjelasan uji coba yang cukup panjang.",
      suggestion: "Saran perbaikan uji coba yang cukup panjang.",
    });

    expect(invalid.success).toBe(false);
  });

  it("menolak kategori yang tidak konsisten dengan fallacyType", () => {
    const inconsistent = LLMOutputSchema.safeParse({
      language: "id",
      summary: "Ringkasan hasil uji coba.",
      totalSentences: 2,
      findings: [
        {
          id: "f-003",
          sentenceIndex: 0,
          exactQuote: "Kamu harus pilih: setuju atau hancur.",
          fallacyType: "False Dilemma",
          category: "Relevance", // Salah! Seharusnya "Presumption"
          severity: "high",
          confidence: 0.85,
          explanation: "Membingkai masalah menjadi hanya dua pilihan ekstrem.",
          suggestion: "Tawarkan opsi kompromi di antara kedua ekstrem.",
        },
      ],
    });

    expect(inconsistent.success).toBe(false);
  });

  it("menolak teks kosong atau melebihi 10.000 karakter", () => {
    expect(AnalyzeRequestSchema.safeParse({ text: "   " }).success).toBe(false);
    expect(
      AnalyzeRequestSchema.safeParse({ text: "a".repeat(10001) }).success
    ).toBe(false);
  });
});
