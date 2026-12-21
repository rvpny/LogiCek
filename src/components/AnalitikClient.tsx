"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  FileSearch,
  Gauge,
  ThumbsUp,
  ArrowRight,
} from "lucide-react";
import { computeAnalyticsSummary } from "@/lib/analytics";
import { loadFeedbackMap, loadHistory } from "@/lib/storage";
import { CATEGORY_META } from "@/lib/taxonomy";
import type {
  FallacyCategory,
  FeedbackEntry,
  HistoryItem,
} from "@/lib/types";

const CATEGORIES: FallacyCategory[] = [
  "Relevance",
  "Presumption",
  "Induction",
  "Ambiguity",
];

export function AnalitikClient() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, FeedbackEntry>>(
    {}
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHistory(loadHistory());
      setFeedbackMap(loadFeedbackMap());
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const summary = useMemo(
    () => computeAnalyticsSummary(history, feedbackMap),
    [history, feedbackMap]
  );

  const maxCategoryCount = Math.max(
    1,
    ...CATEGORIES.map((c) => summary.categoryDistribution[c])
  );
  const maxFallacyCount = Math.max(1, summary.topFallacies[0]?.count ?? 1);

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-line">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink leading-[1.15]">
            Analitik dan pelacakan tren
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            Ringkasan pola sesat pikir dan umpan balik yang dihitung langsung dari{" "}
            <code className="font-mono text-xs">localStorage</code> perangkat ini.
            Seluruh skor merupakan <strong>estimasi heuristik/AI</strong>, bukan ukuran pasti.
          </p>
        </div>

        <Link
          href="/riwayat"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-line text-xs font-medium text-ink hover:bg-surface-muted transition-colors self-start sm:self-auto"
        >
          Lihat Riwayat
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      {!mounted ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-ink-muted">
          Memuat data analitik lokal...
        </div>
      ) : summary.totalAnalyses === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center space-y-3">
          <div className="w-10 h-10 mx-auto rounded-xl bg-surface-muted text-ink-muted flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-ink">
            Belum Ada Data Tren
          </h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Jalankan minimal satu analisis argumen di halaman utama agar distribusi
            kategori, peringkat fallacy, dan rasio umpan balik mulai tampil di sini.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors"
          >
            Mulai Analisis
          </Link>
        </div>
      ) : (
        <>
          {/* Kartu KPI Ringkasan */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-surface border border-line p-5 shadow-xs space-y-1.5">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Total Analisis</span>
                <FileSearch className="w-4 h-4 text-accent" />
              </div>
              <div className="font-mono text-3xl font-medium tabular-nums text-ink">
                {summary.totalAnalyses}
              </div>
              <p className="text-[11px] text-ink-muted">
                ID: {summary.languageCounts.id} • EN: {summary.languageCounts.en}
              </p>
            </div>

            <div className="rounded-2xl bg-surface border border-line p-5 shadow-xs space-y-1.5">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Total Temuan</span>
                <BarChart3 className="w-4 h-4 text-accent" />
              </div>
              <div className="font-mono text-3xl font-medium tabular-nums text-ink">
                {summary.totalFindings}
              </div>
              <p className="text-[11px] text-ink-muted">
                Rata-rata{" "}
                {(summary.totalFindings / summary.totalAnalyses).toFixed(1)} temuan/teks
              </p>
            </div>

            <div className="rounded-2xl bg-surface border border-line p-5 shadow-xs space-y-1.5">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Rata-rata Estimasi Skor</span>
                <Gauge className="w-4 h-4 text-accent" />
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-3xl font-medium tabular-nums text-ink">
                  ~{summary.averageEstimatedScore}
                </span>
                <span className="font-mono text-xs text-ink-muted">/100</span>
              </div>
              <p className="text-[11px] text-ink-muted">
                Estimasi heuristik/AI lintas riwayat
              </p>
            </div>

            <div className="rounded-2xl bg-surface border border-line p-5 shadow-xs space-y-1.5">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Rasio Feedback Akurat</span>
                <ThumbsUp className="w-4 h-4 text-accent" />
              </div>
              <div className="font-mono text-3xl font-medium tabular-nums text-ink">
                {summary.feedbackStats.helpfulRatePct !== null
                  ? `${summary.feedbackStats.helpfulRatePct}%`
                  : "—"}
              </div>
              <p className="text-[11px] text-ink-muted">
                {summary.feedbackStats.total > 0
                  ? `${summary.feedbackStats.accurate} akurat • ${summary.feedbackStats.inaccurate} kurang tepat (target ≥80%)`
                  : "Beri umpan balik pada kartu temuan"}
              </p>
            </div>
          </section>

          {/* Grafik Batang Horizontal */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-surface border border-line p-5 shadow-xs space-y-4">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Distribusi Kategori
                </h2>
                <p className="text-xs text-ink-muted">
                  Akumulasi jumlah temuan di seluruh riwayat analisis.
                </p>
              </div>

              <div className="space-y-3.5">
                {CATEGORIES.map((category) => {
                  const meta = CATEGORY_META[category];
                  const count = summary.categoryDistribution[category];
                  const pct =
                    summary.totalFindings > 0
                      ? Math.round((count / summary.totalFindings) * 100)
                      : 0;
                  const widthPct = Math.round((count / maxCategoryCount) * 100);

                  return (
                    <div key={category} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-2 font-medium text-ink">
                          <span className={`w-2.5 h-2.5 rounded-full ${meta.dotClass}`} />
                          {meta.labelId}
                        </span>
                        <span className="font-mono text-ink-muted">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-surface-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full ${meta.barClass}`}
                          style={{ width: `${count > 0 ? Math.max(4, widthPct) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-surface border border-line p-5 shadow-xs space-y-4">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Fallacy Paling Sering Muncul
                </h2>
                <p className="text-xs text-ink-muted">
                  Peringkat berdasarkan frekuensi temuan dalam riwayat lokal.
                </p>
              </div>

              {summary.topFallacies.length === 0 ? (
                <div className="rounded-xl bg-teal-50/70 border border-teal-200 p-4 flex items-center gap-2.5 text-sm text-teal-900">
                  <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />
                  <span>
                    Seluruh teks yang dianalisis sejauh ini tidak memiliki temuan fallacy.
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  {summary.topFallacies.slice(0, 8).map((item, idx) => {
                    const meta = CATEGORY_META[item.category];
                    const widthPct = Math.round(
                      (item.count / maxFallacyCount) * 100
                    );

                    return (
                      <div key={item.type} className="space-y-1">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-medium text-ink truncate">
                            <span className="font-mono text-ink-muted mr-1.5">
                              {idx + 1}.
                            </span>
                            {item.type}
                          </span>
                          <span className="font-mono text-ink-muted shrink-0">
                            {item.count}×
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                          <div
                            className={`h-full rounded-full ${meta.barClass}`}
                            style={{ width: `${Math.max(5, widthPct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
