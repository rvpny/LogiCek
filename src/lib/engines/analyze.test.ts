import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { analyzeTextHybrid } from "./analyze";
import { DEFAULT_GEMINI_MODEL } from "./ai-provider";

const SAMPLE_INPUT =
  "Kamu tidak pantas bicara soal kebijakan ekonomi karena bisnis kamu sendiri pernah bangkrut lima tahun lalu.";

describe("Hybrid Orchestrator (analyzeTextHybrid)", () => {
  beforeEach(() => {
    vi.stubEnv("AI_PROVIDER", "");
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("GEMINI_MODEL", "");
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("OPENAI_MODEL", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("menggunakan model default Flash-Lite terbaru (bukan Helium)", () => {
    expect(DEFAULT_GEMINI_MODEL).toBe("gemini-3.5-flash-lite");
    expect(DEFAULT_GEMINI_MODEL.toLowerCase()).not.toContain("helium");
  });

  it("berjalan di Mode Lokal tanpa error ketika tidak ada API key", async () => {
    const res = await analyzeTextHybrid({
      text: SAMPLE_INPUT,
      languageMode: "auto",
      outputLanguage: "id",
      sensitivity: "balanced",
      engineMode: "auto",
    });

    expect(res.engineUsed).toBe("local");
    expect(res.fallbackUsed).toBe(false);
    expect(res.findings.length).toBeGreaterThanOrEqual(1);
  });

  it("memakai Mode AI saat Gemini API mengembalikan JSON valid sesuai Zod", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-fake-key-for-unit-test");

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      language: "id",
                      summary: "Ditemukan satu serangan pribadi.",
                      totalSentences: 1,
                      findings: [
                        {
                          id: "f-001",
                          sentenceIndex: 0,
                          exactQuote: SAMPLE_INPUT,
                          fallacyType: "Ad Hominem",
                          category: "Relevance",
                          severity: "high",
                          confidence: 0.91,
                          explanation: "Argumen menyerang latar belakang pembicara.",
                          suggestion: "Fokuskan sanggahan pada data ekonomi.",
                        },
                      ],
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const res = await analyzeTextHybrid({
      text: SAMPLE_INPUT,
      languageMode: "auto",
      outputLanguage: "id",
      sensitivity: "balanced",
      engineMode: "auto",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res.engineUsed).toBe("gemini");
    expect(res.fallbackUsed).toBe(false);
    expect(res.findings).toHaveLength(1);
    expect(res.findings[0].fallacyType).toBe("Ad Hominem");
  });

  it("fallback ke Mode Lokal jika AI mengembalikan fallacyType di luar 15 enum", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-fake-key-for-unit-test");

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      language: "id",
                      summary: "Ringkasan AI tidak valid.",
                      totalSentences: 1,
                      findings: [
                        {
                          id: "f-001",
                          sentenceIndex: 0,
                          exactQuote: SAMPLE_INPUT,
                          fallacyType: "Invented Fallacy",
                          category: "Relevance",
                          severity: "high",
                          confidence: 0.9,
                          explanation: "Jenis fallacy fiktif.",
                          suggestion: "Saran perbaikan.",
                        },
                      ],
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const res = await analyzeTextHybrid({
      text: SAMPLE_INPUT,
      languageMode: "auto",
      outputLanguage: "id",
      sensitivity: "balanced",
      engineMode: "auto",
    });

    expect(res.engineUsed).toBe("local");
    expect(res.fallbackUsed).toBe(true);
    expect(res.notice).toBeTruthy();
  });

  it("fallback ke Mode Lokal jika category tidak konsisten dengan fallacyType", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-fake-key-for-unit-test");

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      language: "id",
                      summary: "Ringkasan kategori salah.",
                      totalSentences: 1,
                      findings: [
                        {
                          id: "f-001",
                          sentenceIndex: 0,
                          exactQuote: SAMPLE_INPUT,
                          fallacyType: "Ad Hominem",
                          category: "Induction", // Salah! Seharusnya Relevance
                          severity: "high",
                          confidence: 0.9,
                          explanation: "Kategori tidak cocok.",
                          suggestion: "Saran perbaikan.",
                        },
                      ],
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const res = await analyzeTextHybrid({
      text: SAMPLE_INPUT,
      languageMode: "auto",
      outputLanguage: "id",
      sensitivity: "balanced",
      engineMode: "auto",
    });

    expect(res.engineUsed).toBe("local");
    expect(res.fallbackUsed).toBe(true);
  });

  it("langsung fallback ke Mode Lokal tanpa retry saat API membalas HTTP 429", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-fake-key-for-unit-test");

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("RESOURCE_EXHAUSTED: Quota exceeded", { status: 429 })
    );

    const res = await analyzeTextHybrid({
      text: SAMPLE_INPUT,
      languageMode: "auto",
      outputLanguage: "id",
      sensitivity: "balanced",
      engineMode: "auto",
    });

    // Pastikan TIDAK ada retry berulang
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res.engineUsed).toBe("local");
    expect(res.fallbackUsed).toBe(true);
    expect(res.notice).toMatch(/429|kuota/i);
  });

  it("fallback ke Mode Lokal saat API membalas HTTP 500", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-fake-key-for-unit-test");

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("Internal Server Error", { status: 500 })
    );

    const res = await analyzeTextHybrid({
      text: SAMPLE_INPUT,
      languageMode: "auto",
      outputLanguage: "id",
      sensitivity: "balanced",
      engineMode: "auto",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res.engineUsed).toBe("local");
    expect(res.fallbackUsed).toBe(true);
    expect(res.notice).toBeTruthy();
  });

  it("menerapkan filter sensitivitas pada temuan dari AI", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-fake-key-for-unit-test");

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      language: "id",
                      summary: "Temuan keyakinan rendah.",
                      totalSentences: 1,
                      findings: [
                        {
                          id: "f-001",
                          sentenceIndex: 0,
                          exactQuote: SAMPLE_INPUT,
                          fallacyType: "Ad Hominem",
                          category: "Relevance",
                          severity: "low",
                          confidence: 0.58,
                          explanation: "Potensi tipis serangan pribadi.",
                          suggestion: "Fokuskan pada bukti.",
                        },
                      ],
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const res = await analyzeTextHybrid({
      text: SAMPLE_INPUT,
      languageMode: "auto",
      outputLanguage: "id",
      sensitivity: "balanced", // ambang 0.65 -> menyaring 0.58
      engineMode: "auto",
    });

    expect(res.engineUsed).toBe("gemini");
    expect(res.findings).toHaveLength(0);
  });
});
