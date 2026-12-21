"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Clock,
  ExternalLink,
  Search,
  Trash2,
} from "lucide-react";
import {
  clearHistory,
  deleteHistoryItem,
  loadHistory,
  setPendingOpenHistoryId,
} from "@/lib/storage";
import { FALLACY_TYPES, type HistoryItem } from "@/lib/types";

export function RiwayatClient() {
  const router = useRouter();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [langFilter, setLangFilter] = useState<"all" | "id" | "en">("all");
  const [fallacyFilter, setFallacyFilter] = useState<string>("all");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setItems(loadHistory());
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (langFilter !== "all" && item.result.language !== langFilter) {
        return false;
      }
      if (
        fallacyFilter !== "all" &&
        !item.result.findings.some((f) => f.fallacyType === fallacyFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.text.toLowerCase().includes(q) ||
        item.result.findings.some((f) =>
          f.fallacyType.toLowerCase().includes(q)
        )
      );
    });
  }, [items, query, langFilter, fallacyFilter]);

  function handleOpen(id: string) {
    setPendingOpenHistoryId(id);
    router.push("/");
  }

  function handleDelete(id: string) {
    setItems(deleteHistoryItem(id));
  }

  function handleClearAll() {
    if (
      items.length > 0 &&
      window.confirm("Hapus seluruh riwayat analisis dari perangkat ini?")
    ) {
      clearHistory();
      setItems([]);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-line">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink leading-[1.15]">
            Riwayat analisis lokal
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            Seluruh analisis disimpan di <code className="font-mono text-xs">localStorage</code>{" "}
            perangkat ini dan dapat dibuka kembali secara instan tanpa memanggil ulang API.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition-colors self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus Semua
          </button>
        )}
      </section>

      {/* Filter bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="relative md:col-span-6">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, kutipan, atau jenis fallacy..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface border border-line text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
        </div>

        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value as "all" | "id" | "en")}
          className="md:col-span-3 h-9 rounded-lg bg-surface border border-line px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
          aria-label="Filter bahasa"
        >
          <option value="all">Semua Bahasa</option>
          <option value="id">Bahasa Indonesia</option>
          <option value="en">English</option>
        </select>

        <select
          value={fallacyFilter}
          onChange={(e) => setFallacyFilter(e.target.value)}
          className="md:col-span-3 h-9 rounded-lg bg-surface border border-line px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
          aria-label="Filter jenis fallacy"
        >
          <option value="all">Semua Jenis Fallacy</option>
          {FALLACY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* Konten */}
      {!mounted ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-ink-muted">
          Memuat riwayat lokal...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center space-y-3">
          <div className="w-10 h-10 mx-auto rounded-xl bg-surface-muted text-ink-muted flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-ink">
            Belum Ada Riwayat Analisis
          </h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Analisis teks pertamamu di halaman utama, lalu hasil akan tersimpan
            otomatis di sini untuk ditinjau kapan saja.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors"
          >
            Mulai Analisis
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-sm text-ink-muted">
          Tidak ada riwayat yang cocok dengan filter saat ini.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const uniqueTypes = Array.from(
              new Set(item.result.findings.map((f) => f.fallacyType))
            );
            const dateLabel = new Date(item.createdAt).toLocaleString("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
            });

            return (
              <article
                key={item.id}
                className="rounded-2xl bg-surface border border-line p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-ink/20 transition-colors shadow-xs"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                    <span>{dateLabel}</span>
                    <span>•</span>
                    <span className="font-mono uppercase">{item.result.language}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.result.engineUsed === "local"
                            ? "bg-ink-subtle"
                            : "bg-accent"
                        }`}
                        aria-hidden="true"
                      />
                      {item.result.engineUsed === "local"
                        ? "Lokal"
                        : item.result.engineUsed}
                    </span>
                  </div>

                  <h2 className="text-base font-semibold text-ink truncate">
                    {item.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {uniqueTypes.length === 0 ? (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-teal-50 text-teal-800 border border-teal-200">
                        Tanpa temuan kuat
                      </span>
                    ) : (
                      uniqueTypes.map((type) => (
                        <span
                          key={type}
                          className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface-muted text-ink border border-line"
                        >
                          {type}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="font-mono text-lg font-medium tabular-nums text-ink">
                      ~{item.result.overallScore}
                    </div>
                    <div className="text-[11px] text-ink-subtle tabular-nums">
                      est. skor • {item.result.findings.length} temuan
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpen(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-accent-soft text-accent hover:bg-accent hover:text-white transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Buka
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Hapus riwayat ${item.title}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-ink-muted border border-line hover:text-rose-700 hover:bg-rose-50 hover:border-rose-200 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
