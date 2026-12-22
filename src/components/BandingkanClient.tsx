"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  GitCompareArrows,
  Loader2,
  TrendingDown,
  TrendingUp,
  Minus,
} from "lucide-react";
import { compareResults } from "@/lib/compare";
import { SAMPLE_TEXTS } from "@/lib/samples";
import { loadHistory } from "@/lib/storage";
import { CATEGORY_META } from "@/lib/taxonomy";
import {
  countWords,
  WORD_LIMITS,
  type AnalyzeResponse,
  type FallacyCategory,
  type HistoryItem,
  type SensitivityLevel,
} from "@/lib/types";

const CATEGORIES: FallacyCategory[] = [
  "Relevance",
  "Presumption",
  "Induction",
  "Ambiguity",
];

function formatDelta(value: number): string {
  if (value > 0) return `+${value}`;
  return String(value);
}

export function BandingkanClient() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");
  const [resultA, setResultA] = useState<AnalyzeResponse | null>(null);
  const [resultB, setResultB] = useState<AnalyzeResponse | null>(null);
  const [sensitivity, setSensitivity] = useState<SensitivityLevel>("balanced");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHistory(loadHistory());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const comparison = useMemo(() => {
    if (!resultA || !resultB) return null;
    return compareResults(resultA, resultB);
  }, [resultA, resultB]);

  function loadSamplePair() {
    const retoris = SAMPLE_TEXTS.find((s) => !s.isControlNegative && s.language === "id");
    const objektif = SAMPLE_TEXTS.find((s) => s.isControlNegative);
    if (retoris && objektif) {
      setTextA(retoris.text);
      setTextB(objektif.text);
      setResultA(null);
      setResultB(null);
      setError(null);
    }
  }

  function handleSelectHistory(side: "A" | "B", id: string) {
    const found = history.find((item) => item.id === id);
    if (!found) return;
    setError(null);
    if (side === "A") {
      setTextA(found.text);
      setResultA(found.result);
    } else {
      setTextB(found.text);
      setResultB(found.result);
    }
  }

  async function analyzeOne(text: string): Promise<AnalyzeResponse> {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        languageMode: "auto",
        outputLanguage: "id",
        sensitivity,
        engineMode: "auto",
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error || "Gagal menganalisis salah satu dokumen.");
    }
    return data as AnalyzeResponse;
  }

  async function handleCompare() {
    setError(null);
    const wordsA = countWords(textA);
    const wordsB = countWords(textB);

    if (wordsA < WORD_LIMITS.min || wordsB < WORD_LIMITS.min) {
      setError(
        `Kedua dokumen wajib memiliki minimal ${WORD_LIMITS.min} kata (saat ini A: ${wordsA}, B: ${wordsB}).`
      );
      return;
    }

    if (wordsA > WORD_LIMITS.max || wordsB > WORD_LIMITS.max) {
      setError(
        `Salah satu dokumen melebihi batas ${WORD_LIMITS.max} kata (A: ${wordsA}, B: ${wordsB}).`
      );
      return;
    }

    setIsLoading(true);
    try {
      const [resA, resB] = await Promise.all([
        analyzeOne(textA),
        analyzeOne(textB),
      ]);
      setResultA(resA);
      setResultB(resB);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat membandingkan dokumen."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-line">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink leading-[1.15]">
            Bandingkan dokumen A dan B
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            Bandingkan dua teks berdampingan (misalnya draf sebelum vs sesudah revisi)
            atau pilih langsung dari riwayat lokal tanpa memanggil ulang API.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSamplePair}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-line text-xs font-medium text-ink hover:bg-surface-muted transition-colors self-start sm:self-auto"
        >
          Muat Contoh Perbandingan
        </button>
      </section>

      {/* Input 2 Kolom */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {(
          [
            {
              side: "A" as const,
              title: "Dokumen A (Awal / Pembanding)",
              text: textA,
              setText: (val: string) => {
                setTextA(val);
                setResultA(null);
              },
              placeholder: "Tempel teks pertama di sini (minimal 10 kata)...",
            },
            {
              side: "B" as const,
              title: "Dokumen B (Revisi / Alternatif)",
              text: textB,
              setText: (val: string) => {
                setTextB(val);
                setResultB(null);
              },
              placeholder: "Tempel teks kedua di sini (minimal 10 kata)...",
            },
          ]
        ).map((doc) => (
          <section
            key={doc.side}
            className="rounded-2xl bg-surface border border-line overflow-hidden shadow-xs"
          >
            <div className="px-4 py-3 border-b border-line bg-surface-muted/60 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-ink">{doc.title}</h2>
              <span className="font-mono text-xs text-ink-muted">
                {countWords(doc.text)} kata
              </span>
            </div>

            {history.length > 0 && (
              <div className="px-4 pt-3">
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleSelectHistory(doc.side, e.target.value);
                    }
                  }}
                  className="w-full h-8 rounded-lg border border-line bg-surface-muted/40 px-2.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
                  aria-label={`Ambil Dokumen ${doc.side} dari riwayat`}
                >
                  <option value="">Ambil dari riwayat lokal...</option>
                  {history.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} (~{item.result.overallScore})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="p-4">
              <textarea
                value={doc.text}
                onChange={(e) => doc.setText(e.target.value)}
                placeholder={doc.placeholder}
                className="w-full min-h-[200px] resize-y bg-transparent font-serif text-[16px] leading-[1.75] text-ink placeholder:text-ink-muted/60 focus:outline-none"
                aria-label={doc.title}
              />
            </div>
          </section>
        ))}
      </div>

      {/* Kontrol Bandingkan */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface border border-line px-4 py-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-ink-muted font-medium">Sensitivitas:</span>
          <select
            value={sensitivity}
            onChange={(e) => setSensitivity(e.target.value as SensitivityLevel)}
            className="h-9 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
          >
            <option value="strict">Ketat (≥50% est.)</option>
            <option value="balanced">Seimbang (≥65% est.)</option>
            <option value="lenient">Ringan (≥78% est.)</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleCompare}
          disabled={isLoading}
          className="inline-flex items-center gap-2 h-10 px-5 rounded-lg text-sm font-semibold text-white bg-accent hover:bg-accent-hover disabled:opacity-60 transition-colors shadow-xs"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Membandingkan...</span>
            </>
          ) : (
            <>
              <GitCompareArrows className="w-4 h-4" />
              <span>Bandingkan Sekarang</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-800"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Hasil Perbandingan */}
      {comparison && (
        <section className="space-y-5">
          {/* Ringkasan Estimasi Skor A vs B */}
          <div className="rounded-2xl bg-surface border border-line p-5 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="rounded-xl bg-surface-muted/60 border border-line/80 p-4 text-center">
                <div className="text-xs font-medium text-ink-muted">
                  Dokumen A (estimasi)
                </div>
                <div className="font-mono text-3xl font-medium tabular-nums text-ink mt-1">
                  ~{comparison.scoreA}
                </div>
                <div className="text-xs text-ink-muted mt-0.5">
                  {comparison.findingsCountA} temuan
                </div>
              </div>

              <div className="flex flex-col items-center justify-center gap-1.5 py-2">
                <div className="flex items-center gap-2 text-ink-muted">
                  <span className="text-xs font-medium">A</span>
                  <ArrowRight className="w-4 h-4" />
                  <span className="text-xs font-medium">B</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-sm font-semibold border ${
                    comparison.scoreDelta > 0
                      ? "bg-teal-50 text-teal-800 border-teal-200"
                      : comparison.scoreDelta < 0
                        ? "bg-rose-50 text-rose-800 border-rose-200"
                        : "bg-surface-muted text-ink-muted border-line"
                  }`}
                >
                  {comparison.scoreDelta > 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : comparison.scoreDelta < 0 ? (
                    <TrendingDown className="w-4 h-4" />
                  ) : (
                    <Minus className="w-4 h-4" />
                  )}
                  {formatDelta(comparison.scoreDelta)} poin est.
                </span>
                <span className="text-[11px] text-ink-muted">
                  {formatDelta(comparison.findingCountDelta)} temuan
                </span>
              </div>

              <div className="rounded-xl bg-surface-muted/60 border border-line/80 p-4 text-center">
                <div className="text-xs font-medium text-ink-muted">
                  Dokumen B (estimasi)
                </div>
                <div className="font-mono text-3xl font-medium tabular-nums text-ink mt-1">
                  ~{comparison.scoreB}
                </div>
                <div className="text-xs text-ink-muted mt-0.5">
                  {comparison.findingsCountB} temuan
                </div>
              </div>
            </div>
          </div>

          {/* Perbandingan Kategori & Perubahan Fallacy */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-surface border border-line p-5 shadow-xs space-y-3">
              <h3 className="text-base font-semibold text-ink">
                Perubahan per Kategori
              </h3>
              <div className="divide-y divide-line/80 text-sm">
                {CATEGORIES.map((category) => {
                  const meta = CATEGORY_META[category];
                  const row = comparison.categoryDeltas[category];
                  return (
                    <div
                      key={category}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <span className="inline-flex items-center gap-2 font-medium text-ink">
                        <span className={`w-2.5 h-2.5 rounded-full ${meta.dotClass}`} />
                        {meta.labelId}
                      </span>
                      <div className="flex items-center gap-3 font-mono text-xs">
                        <span className="text-ink-muted">
                          {row.a} → {row.b}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-semibold ${
                            row.delta < 0
                              ? "bg-teal-50 text-teal-800"
                              : row.delta > 0
                                ? "bg-rose-50 text-rose-800"
                                : "bg-surface-muted text-ink-muted"
                          }`}
                        >
                          {formatDelta(row.delta)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-surface border border-line p-5 shadow-xs space-y-4">
              <h3 className="text-base font-semibold text-ink">
                Perubahan Jenis Fallacy
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="font-semibold text-teal-800 mb-1.5">
                    Berkurang di Dokumen B ({comparison.resolvedTypes.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {comparison.resolvedTypes.length === 0 ? (
                      <span className="text-ink-muted">Tidak ada</span>
                    ) : (
                      comparison.resolvedTypes.map((type) => (
                        <span
                          key={type}
                          className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-medium"
                        >
                          {type}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-rose-800 mb-1.5">
                    Baru Muncul di Dokumen B ({comparison.newTypes.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {comparison.newTypes.length === 0 ? (
                      <span className="text-ink-muted">Tidak ada</span>
                    ) : (
                      comparison.newTypes.map((type) => (
                        <span
                          key={type}
                          className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 font-medium"
                        >
                          {type}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-ink-muted mb-1.5">
                    Masih Muncul di Keduanya ({comparison.persistingTypes.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {comparison.persistingTypes.length === 0 ? (
                      <span className="text-ink-muted">Tidak ada</span>
                    ) : (
                      comparison.persistingTypes.map((type) => (
                        <span
                          key={type}
                          className="px-2.5 py-1 rounded-full bg-surface-muted text-ink border border-line font-medium"
                        >
                          {type}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
