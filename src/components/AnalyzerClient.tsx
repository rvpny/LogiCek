"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Cpu,
  Download,
  Edit3,
  Eye,
  Info,
  Loader2,
  RotateCcw,
  ScanText,
  Upload,
  ArrowRight,
} from "lucide-react";
import { HighlightViewer } from "@/components/HighlightViewer";
import { FindingCard } from "@/components/FindingCard";
import { findQuoteOffset } from "@/lib/highlight";
import { SAMPLE_TEXTS } from "@/lib/samples";
import { CATEGORY_META } from "@/lib/taxonomy";
import {
  addHistoryItem,
  consumePendingOpenHistoryId,
  loadFeedbackMap,
  loadHistory,
  makeHistoryTitle,
  saveFeedback,
} from "@/lib/storage";
import {
  countWords,
  WORD_LIMITS,
  type AnalyzeResponse,
  type EngineMode,
  type FallacyCategory,
  type FeedbackEntry,
  type LanguageMode,
  type PublicAppConfig,
  type SensitivityLevel,
  type SupportedLanguage,
} from "@/lib/types";

const CATEGORIES: FallacyCategory[] = [
  "Relevance",
  "Presumption",
  "Induction",
  "Ambiguity",
];

function formatMarkdownSummary(text: string, result: AnalyzeResponse): string {
  const lines: string[] = [
    `# Ringkasan Analisis LogiCek`,
    `- **Mesin:** ${result.engineUsed === "local" ? "Mode Lokal Heuristik" : `Mode AI (${result.engineUsed})`}`,
    `- **Bahasa Teks:** ${result.language.toUpperCase()}`,
    `- **Sensitivitas:** ${result.sensitivity}`,
    `- **Estimasi Skor Logika:** ~${result.overallScore}/100 (estimasi, bukan ukuran pasti)`,
    `- **Jumlah Temuan:** ${result.findings.length} dari ${result.totalSentences} kalimat`,
    ``,
    `## Ringkasan`,
    result.summary,
    ``,
  ];

  if (result.findings.length > 0) {
    lines.push(`## Daftar Temuan`);
    result.findings.forEach((f, idx) => {
      lines.push(
        `### ${idx + 1}. ${f.fallacyType} (${f.category} • ${f.severity} • estimasi ${Math.round(
          f.confidence * 100
        )}%)`
      );
      lines.push(`> "${f.exactQuote}"`);
      lines.push(`- **Penjelasan:** ${f.explanation}`);
      lines.push(`- **Saran Perbaikan:** ${f.suggestion}`);
      lines.push(``);
    });
  } else {
    lines.push(
      `Tidak ditemukan indikasi kuat logical fallacy pada ambang batas saat ini.`
    );
  }

  lines.push(`---`);
  lines.push(`Cuplikan teks asli (${countWords(text)} kata):`);
  lines.push(text.slice(0, 300) + (text.length > 300 ? "…" : ""));

  return lines.join("\n");
}

function getScoreBadge(score: number, lang: SupportedLanguage) {
  if (score >= 85) {
    return {
      label: lang === "en" ? "Relatively Sound" : "Cukup Sehat",
      color: "text-teal-800 bg-teal-50 border-teal-200",
      bar: "bg-teal-600",
    };
  }
  if (score >= 60) {
    return {
      label: lang === "en" ? "Needs Review" : "Perlu Ditinjau",
      color: "text-amber-900 bg-amber-50 border-amber-200",
      bar: "bg-amber-500",
    };
  }
  return {
    label: lang === "en" ? "Several Patterns Found" : "Banyak Pola Terdeteksi",
    color: "text-rose-800 bg-rose-50 border-rose-200",
    bar: "bg-rose-600",
  };
}

export function AnalyzerClient() {
  const [text, setText] = useState("");
  const [languageMode, setLanguageMode] = useState<LanguageMode>("auto");
  const [outputLanguage, setOutputLanguage] = useState<SupportedLanguage>("id");
  const [sensitivity, setSensitivity] = useState<SensitivityLevel>("balanced");
  const [engineMode, setEngineMode] = useState<EngineMode>("auto");
  const [config, setConfig] = useState<PublicAppConfig | null>(null);

  const [viewMode, setViewMode] = useState<"edit" | "highlight">("edit");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);
  const [activeFindingId, setActiveFindingId] = useState<string | null>(null);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, FeedbackEntry>>({});
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [editHint, setEditHint] = useState<string | null>(null);
  const [pendingSelection, setPendingSelection] = useState<{
    start: number;
    end: number;
  } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeSample = useMemo(
    () => SAMPLE_TEXTS.find((s) => s.id === activeSampleId) ?? null,
    [activeSampleId]
  );

  const wordCount = useMemo(() => countWords(text), [text]);
  const charCount = text.length;
  const estSeconds = wordCount > 0 ? Math.max(1, Math.ceil(wordCount / 180)) : 0;

  useEffect(() => {
    fetch("/api/config")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicAppConfig | null) => {
        if (data) setConfig(data);
      })
      .catch(() => {});

    // Muat state lokal secara asinkron untuk menghindari cascading render & hydration mismatch
    const timer = window.setTimeout(() => {
      setFeedbackMap(loadFeedbackMap());

      const pendingId = consumePendingOpenHistoryId();
      if (pendingId) {
        const history = loadHistory();
        const found = history.find((item) => item.id === pendingId);
        if (found) {
          setText(found.text);
          setResult(found.result);
          setCurrentHistoryId(found.id);
          setOutputLanguage(found.result.outputLanguage);
          setSensitivity(found.result.sensitivity);
          setActiveFindingId(found.result.findings[0]?.id ?? null);
          setViewMode("highlight");
        }
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Fokus dan sorot kutipan di textarea saat pengguna menekan "Terapkan Saran"
  useEffect(() => {
    if (viewMode === "edit" && pendingSelection && textareaRef.current) {
      const el = textareaRef.current;
      el.focus();
      el.setSelectionRange(pendingSelection.start, pendingSelection.end);
      setPendingSelection(null);
    }
  }, [viewMode, pendingSelection]);

  async function handleAnalyze() {
    setError(null);

    if (!text.trim()) {
      setError("Teks tidak boleh kosong. Tempel teks atau pilih salah satu contoh cepat.");
      return;
    }
    if (wordCount < WORD_LIMITS.min) {
      setError(
        `Teks terlalu pendek (${wordCount} kata). Masukkan minimal ${WORD_LIMITS.min} kata agar struktur argumen dapat dianalisis.`
      );
      return;
    }
    if (wordCount > WORD_LIMITS.max) {
      setError(
        `Teks terlalu panjang (${wordCount} kata). Batas maksimal adalah ${WORD_LIMITS.max} kata.`
      );
      return;
    }
    if (charCount > WORD_LIMITS.maxChars) {
      setError(
        `Jumlah karakter (${charCount}) melebihi batas maksimal ${WORD_LIMITS.maxChars.toLocaleString(
          "id-ID"
        )} karakter.`
      );
      return;
    }

    setIsLoading(true);
    setLoadingStage("Membaca struktur kalimat...");
    const timer = window.setTimeout(() => {
      setLoadingStage(
        config?.aiConfigured && engineMode !== "local"
          ? "Menganalisis argumen dengan model AI..."
          : "Memeriksa pola sesat pikir secara lokal..."
      );
    }, 350);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          languageMode,
          outputLanguage,
          sensitivity,
          engineMode,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload?.error || "Gagal menganalisis teks. Silakan coba lagi.");
        return;
      }

      const analyzed = payload as AnalyzeResponse;
      const historyId = `h-${Date.now()}`;

      setResult(analyzed);
      setCurrentHistoryId(historyId);
      setActiveFindingId(analyzed.findings[0]?.id ?? null);
      setViewMode("highlight");

      addHistoryItem({
        id: historyId,
        title: makeHistoryTitle(text),
        text,
        result: analyzed,
        createdAt: analyzed.analyzedAt,
      });
    } catch {
      setError("Koneksi terputus saat menghubungi server lokal. Coba ulangi analisis.");
    } finally {
      window.clearTimeout(timer);
      setIsLoading(false);
      setLoadingStage("");
    }
  }

  function handleSelectSample(
    sampleId: string,
    sampleText: string,
    sampleLang: SupportedLanguage
  ) {
    setActiveSampleId(sampleId);
    setText(sampleText);
    setLanguageMode(sampleLang);
    setError(null);
    setResult(null);
    setActiveFindingId(null);
    setViewMode("edit");
  }

  function handleSelectFinding(findingId: string) {
    setActiveFindingId(findingId);
    const cardEl = document.getElementById(`finding-card-${findingId}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    const highlightEl = document.querySelector<HTMLElement>(
      `[data-highlight-id="${findingId}"]`
    );
    if (highlightEl) {
      highlightEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function handleFeedback(
    findingId: string,
    fallacyType: FeedbackEntry["fallacyType"],
    verdict: "accurate" | "inaccurate"
  ) {
    if (!currentHistoryId) return;
    const nextMap = saveFeedback({
      historyId: currentHistoryId,
      findingId,
      fallacyType,
      verdict,
      updatedAt: new Date().toISOString(),
    });
    setFeedbackMap(nextMap);
  }

  function handleReset() {
    setText("");
    setResult(null);
    setError(null);
    setEditHint(null);
    setPendingSelection(null);
    setActiveFindingId(null);
    setActiveSampleId(null);
    setCurrentHistoryId(null);
    setViewMode("edit");
  }

  function handleFocusQuoteInEditor(exactQuote: string, fallacyType: string) {
    setActiveSampleId(null);
    const match = findQuoteOffset(text, exactQuote);
    setViewMode("edit");
    if (match) {
      setPendingSelection({ start: match.start, end: match.end });
      setEditHint(
        `Kutipan terkait "${fallacyType}" disorot di Editor. Silakan revisi secara manual lalu klik "Analisis Argumen" untuk menguji ulang.`
      );
    } else {
      setEditHint(
        `Berpindah ke Editor untuk merevisi temuan "${fallacyType}". Kutipan tidak cocok persis di teks saat ini.`
      );
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Reset value agar file yang sama bisa dipilih ulang
    e.target.value = "";
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".txt") && !lowerName.endsWith(".md")) {
      setError("Format file tidak didukung. Unggah file .txt atau .md.");
      return;
    }

    try {
      const content = await file.text();
      if (content.length > WORD_LIMITS.maxChars) {
        setError(
          `Isi file "${file.name}" (${content.length.toLocaleString(
            "id-ID"
          )} karakter) melebihi batas maksimal ${WORD_LIMITS.maxChars.toLocaleString(
            "id-ID"
          )} karakter.`
        );
        return;
      }

      setText(content);
      setActiveSampleId(null);
      setResult(null);
      setActiveFindingId(null);
      setEditHint(null);
      setError(null);
      setViewMode("edit");
    } catch {
      setError("Gagal membaca file yang diunggah.");
    }
  }

  function handleDownloadMarkdown() {
    if (!result) return;
    const markdown = formatMarkdownSummary(text, result);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const a = document.createElement("a");
    a.href = url;
    a.download = `logicek-laporan-${dateStamp}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function handleCopySummary() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(formatMarkdownSummary(text, result));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Abaikan error clipboard
    }
  }

  const scoreMeta = result ? getScoreBadge(result.overallScore, outputLanguage) : null;

  return (
    <div className="space-y-6">
      {/* Header ringkas editorial */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2 border-b border-line/80">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink leading-[1.15]">
            Periksa struktur logika argumen
          </h1>
          <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed">
            Tempel artikel, esai, atau diskusi untuk menyorot potensi{" "}
            <span className="font-medium text-ink">15 jenis logical fallacy</span>{" "}
            lengkap dengan penjelasan kontekstual dan saran penyusunan ulang kalimat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/kamus"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-line text-ink hover:bg-surface-muted transition-colors font-medium"
          >
            Lihat Kamus 15 Fallacy
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Layout 2 kolom responsif */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Editor / Teks Tersorot (sticky di desktop saat scroll temuan) */}
        <section className="lg:col-span-7 lg:sticky lg:top-20 bg-surface border border-line rounded-2xl overflow-hidden">
          {/* Toolbar atas editor */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-line bg-surface-muted/60">
            <div className="inline-flex items-center rounded-lg bg-surface border border-line p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("edit")}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  viewMode === "edit"
                    ? "bg-accent text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                Editor
              </button>
              <button
                type="button"
                onClick={() => setViewMode("highlight")}
                disabled={!result}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                  viewMode === "highlight"
                    ? "bg-accent text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Sorotan
                {result && result.findings.length > 0 && (
                  <span className="ml-0.5 px-1.5 py-0 rounded-full text-[10px] bg-white/20">
                    {result.findings.length}
                  </span>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                onChange={handleFileUpload}
                className="hidden"
                aria-label="Unggah file teks atau markdown"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-surface border border-line text-ink hover:bg-surface-muted transition-colors"
                title="Muat teks dari file .txt atau .md"
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Unggah .txt/.md</span>
              </button>

              <div className="flex items-center gap-3 text-xs text-ink-muted font-mono">
              <span
                className={
                  wordCount > WORD_LIMITS.max ? "text-rose-700 font-semibold" : ""
                }
              >
                {wordCount}/{WORD_LIMITS.max} kata
              </span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:inline">
                {charCount.toLocaleString("id-ID")} kar
              </span>
              {estSeconds > 0 && (
                <>
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden sm:inline">~{estSeconds} dtk</span>
                </>
              )}
              </div>
            </div>
          </div>

          {/* Contoh Cepat */}
          <div className="px-4 sm:px-5 pt-3 pb-2 flex flex-wrap items-center gap-1.5 border-b border-line/60">
            <span className="text-[11px] font-medium text-ink-muted mr-1">
              Contoh cepat:
            </span>
            {SAMPLE_TEXTS.map((sample) => {
              const isActive = activeSampleId === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() =>
                    handleSelectSample(sample.id, sample.text, sample.language)
                  }
                  title={sample.tagId}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                    isActive
                      ? "bg-accent text-white border-accent"
                      : "bg-canvas text-ink-muted border-line hover:text-ink hover:border-line-strong"
                  }`}
                >
                  {sample.labelId}
                </button>
              );
            })}
          </div>

          {/* Atribusi sumber saat contoh cepat aktif */}
          {activeSample && (
            <div className="px-4 sm:px-5 py-2 border-b border-line/60 bg-canvas/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
              <span className="truncate">
                Sumber: <span className="text-ink">{activeSample.source}</span>
              </span>
              {activeSample.sourceUrl && (
                <a
                  href={activeSample.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline font-medium shrink-0"
                >
                  Lihat sumber
                </a>
              )}
            </div>
          )}

          {/* Area Editor / Highlight (scroll internal di desktop agar tetap sticky rapi) */}
          <div className="p-4 sm:p-5 min-h-[260px] lg:max-h-[calc(100vh-22rem)] lg:overflow-y-auto">
            {viewMode === "highlight" && result ? (
              <HighlightViewer
                text={text}
                findings={result.findings}
                activeFindingId={activeFindingId}
                onSelectFinding={handleSelectFinding}
                outputLanguage={result.outputLanguage}
              />
            ) : (
              <div className="space-y-2.5">
                {editHint && (
                  <div className="flex items-start justify-between gap-2 rounded-lg bg-accent-soft border border-accent/20 px-3 py-2 text-xs text-accent">
                    <span>{editHint}</span>
                    <button
                      type="button"
                      onClick={() => setEditHint(null)}
                      className="font-semibold hover:underline shrink-0"
                    >
                      Tutup
                    </button>
                  </div>
                )}
                <textarea
                  ref={textareaRef}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    if (activeSampleId) setActiveSampleId(null);
                    if (error) setError(null);
                  }}
                  placeholder="Tempel teks opini, berita, esai, atau komentar yang ingin diuji logikanya di sini (minimal 10 kata)..."
                  className="w-full min-h-[270px] resize-y bg-transparent font-serif text-[17px] leading-[1.8] text-ink placeholder:text-ink-muted/60 focus:outline-none"
                  aria-label="Teks yang akan dianalisis"
                />
              </div>
            )}
          </div>

          {/* Kontrol Analisis */}
          <div className="px-4 sm:px-5 py-4 border-t border-line bg-surface-muted/40 space-y-3">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2.5 text-xs text-rose-800"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-ink-muted">
                  Sensitivitas
                </span>
                <select
                  value={sensitivity}
                  onChange={(e) => setSensitivity(e.target.value as SensitivityLevel)}
                  className="h-9 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
                >
                  <option value="strict">Ketat (≥50% est.)</option>
                  <option value="balanced">Seimbang (≥65% est.)</option>
                  <option value="lenient">Ringan (≥78% est.)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-ink-muted">
                  Bahasa Penjelasan
                </span>
                <select
                  value={outputLanguage}
                  onChange={(e) =>
                    setOutputLanguage(e.target.value as SupportedLanguage)
                  }
                  className="h-9 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-ink-muted">
                  Mesin Analisis
                </span>
                <select
                  value={engineMode}
                  onChange={(e) => setEngineMode(e.target.value as EngineMode)}
                  className="h-9 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
                >
                  <option value="auto">
                    Otomatis ({config?.aiConfigured ? "AI + Fallback" : "Lokal"})
                  </option>
                  <option value="local">Lokal Heuristik (Instan)</option>
                  <option value="ai" disabled={!config?.aiConfigured}>
                    Mode AI {config?.aiConfigured ? `(${config.provider})` : "(Belum dikonfigurasi)"}
                  </option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!text && !result}
                  className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-xs font-medium text-ink-muted border border-line bg-surface hover:bg-surface-muted hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              <button
                type="button"
                onClick={handleAnalyze}
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-lg text-sm font-medium text-white bg-accent hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60 transition-[background-color,transform,opacity]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{loadingStage || "Menganalisis..."}</span>
                  </>
                ) : (
                  <>
                    <ScanText className="w-4 h-4" strokeWidth={1.75} />
                    <span>Analisis argumen</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Kolom Kanan: Ringkasan Skor & Kartu Temuan */}
        <aside className="lg:col-span-5 space-y-4">
          {!result ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface/60 p-6 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center">
                <Info className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-base font-semibold text-ink">
                  Siap Menganalisis Argumen
                </h2>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Hasil analisis akan menampilkan estimasi skor kualitas logika,
                  distribusi kategori, serta kartu penjelasan untuk setiap kutipan yang disorot.
                </p>
              </div>
              <div className="rounded-xl bg-surface-muted/80 border border-line/80 p-3.5 text-xs text-ink-muted space-y-1.5">
                <div className="flex items-center gap-1.5 font-medium text-ink">
                  <Cpu className="w-3.5 h-3.5 text-accent" />
                  <span>Pendekatan Hybrid & Pluggable</span>
                </div>
                <p className="leading-relaxed">
                  <strong>Mode Lokal Heuristik</strong> langsung aktif tanpa API key.
                  Ingin deteksi kontekstual lebih dalam? Tambahkan{" "}
                  <code className="font-mono text-[11px] bg-surface px-1 py-0.5 rounded border border-line">
                    GEMINI_API_KEY
                  </code>{" "}
                  atau{" "}
                  <code className="font-mono text-[11px] bg-surface px-1 py-0.5 rounded border border-line">
                    OPENAI_API_KEY
                  </code>{" "}
                  di <code className="font-mono text-[11px]">.env.local</code>.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Notice fallback bila ada */}
              {result.notice && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{result.notice}</span>
                </div>
              )}

              {/* Kartu Ringkasan & Estimasi Skor */}
              <div className="rounded-2xl bg-surface border border-line p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-ink-muted">
                      Estimasi skor logika
                    </div>
                    <div className="flex items-baseline gap-1.5 mt-1">
                      <span className="font-mono text-4xl font-medium tabular-nums tracking-tight text-ink">
                        ~{result.overallScore}
                      </span>
                      <span className="font-mono text-sm tabular-nums text-ink-subtle">/100</span>
                    </div>
                    <p className="text-[11px] text-ink-subtle mt-1">
                      Estimasi heuristik/AI, bukan ukuran kebenaran faktual
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {scoreMeta && (
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${scoreMeta.color}`}
                      >
                        {scoreMeta.label}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-canvas border border-line text-[11px] font-medium text-ink-muted">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          result.engineUsed === "local" ? "bg-ink-subtle" : "bg-accent"
                        }`}
                        aria-hidden="true"
                      />
                      {result.engineUsed === "local"
                        ? "Lokal heuristik"
                        : result.engineUsed === "gemini"
                          ? "Gemini AI"
                          : "OpenAI"}
                    </span>
                  </div>
                </div>

                {/* Progress bar estimasi skor */}
                <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      scoreMeta?.bar ?? "bg-accent"
                    }`}
                    style={{ width: `${result.overallScore}%` }}
                  />
                </div>

                <p className="text-sm text-ink leading-relaxed">{result.summary}</p>

                {/* Distribusi Kategori */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-line/80">
                  {CATEGORIES.map((category) => {
                    const meta = CATEGORY_META[category];
                    const count = result.categoryCounts[category];
                    return (
                      <div
                        key={category}
                        className="rounded-lg bg-surface-muted/70 border border-line/70 px-2.5 py-2"
                      >
                        <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                          <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                          <span className="truncate">{meta.labelId}</span>
                        </div>
                        <div className="font-mono text-lg font-semibold text-ink mt-0.5">
                          {count}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Aksi ringkasan */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <span className="text-ink-muted">
                    Bahasa: <strong className="text-ink">{result.language.toUpperCase()}</strong> •{" "}
                    {result.totalSentences} kalimat
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-line bg-surface hover:bg-surface-muted text-ink font-medium transition-colors"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-teal-700" />
                          <span>Disalin</span>
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadMarkdown}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-line bg-surface hover:bg-surface-muted text-ink font-medium transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh .md</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Empty state positif atau daftar kartu temuan */}
              {result.findings.length === 0 ? (
                <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-5 flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-teal-700 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-teal-950">
                      Tidak Ditemukan Indikasi Kuat Fallacy
                    </h3>
                    <p className="text-sm text-teal-900/85 leading-relaxed">
                      {result.sensitivity === "strict"
                        ? result.engineUsed === "local"
                          ? "Sensitivitas sudah berada di tingkat paling sensitif (Ketat) pada Mode Lokal Heuristik, namun tidak ada pola sesat pikir yang melewati ambang batas. Kamu tetap dapat memeriksa fakta eksternal secara terpisah atau mengaktifkan Mode AI untuk analisis konteks lebih dalam."
                          : `Sensitivitas sudah berada di tingkat paling sensitif (Ketat) menggunakan Mode AI (${result.engineUsed === "gemini" ? "Gemini" : "OpenAI"}), namun tidak ada pola sesat pikir yang melewati ambang batas. Kamu tetap dapat memeriksa fakta eksternal secara terpisah.`
                        : result.sensitivity === "balanced"
                          ? `Pada ambang batas sensitivitas Seimbang (${result.engineUsed === "local" ? "Mode Lokal Heuristik" : `Mode AI ${result.engineUsed === "gemini" ? "Gemini" : "OpenAI"}`}), struktur argumen terlihat relatif objektif. Kamu dapat menurunkan ambang ke Ketat atau memeriksa fakta eksternal secara terpisah.`
                          : `Pada ambang batas sensitivitas Ringan (${result.engineUsed === "local" ? "Mode Lokal Heuristik" : `Mode AI ${result.engineUsed === "gemini" ? "Gemini" : "OpenAI"}`}), tidak ada temuan berkeyakinan tinggi. Kamu dapat menurunkan ambang ke Seimbang atau Ketat untuk pemeriksaan lebih teliti.`}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <h2 className="text-sm font-semibold text-ink px-0.5">
                    Detail Temuan ({result.findings.length})
                  </h2>
                  {result.findings.map((finding, index) => {
                    const key = currentHistoryId
                      ? `${currentHistoryId}::${finding.id}`
                      : "";
                    return (
                      <FindingCard
                        key={finding.id}
                        finding={finding}
                        index={index}
                        isActive={finding.id === activeFindingId}
                        onSelect={() => handleSelectFinding(finding.id)}
                        onEditInEditor={() =>
                          handleFocusQuoteInEditor(
                            finding.exactQuote,
                            finding.fallacyType
                          )
                        }
                        feedback={feedbackMap[key]?.verdict}
                        onFeedback={(verdict) =>
                          handleFeedback(finding.id, finding.fallacyType, verdict)
                        }
                        outputLanguage={result.outputLanguage}
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
