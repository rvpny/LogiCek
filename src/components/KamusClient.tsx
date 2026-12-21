"use client";

import { useMemo, useState } from "react";
import { Search, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";
import { CATEGORY_META, FALLACY_TAXONOMY } from "@/lib/taxonomy";
import type { FallacyCategory, SupportedLanguage } from "@/lib/types";

const CATEGORIES: Array<"All" | FallacyCategory> = [
  "All",
  "Relevance",
  "Presumption",
  "Induction",
  "Ambiguity",
];

export function KamusClient() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | FallacyCategory>("All");
  const [lang, setLang] = useState<SupportedLanguage>("id");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FALLACY_TAXONOMY.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.type.toLowerCase().includes(q) ||
        item.aliasId.toLowerCase().includes(q) ||
        item.aliasEn.toLowerCase().includes(q) ||
        item.shortDescriptionId.toLowerCase().includes(q) ||
        item.shortDescriptionEn.toLowerCase().includes(q) ||
        item.fullDefinitionId.toLowerCase().includes(q) ||
        item.fullDefinitionEn.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-line">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink leading-[1.15]">
            Kamus 15 logical fallacy
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            Panduan referensi lengkap untuk mengenali, membedakan, dan menghindari
            15 jenis sesat pikir inti yang digunakan oleh LogiCek.
          </p>
        </div>

        <div className="inline-flex items-center rounded-lg bg-surface border border-line p-0.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setLang("id")}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              lang === "id"
                ? "bg-accent text-white"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Indonesia
          </button>
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              lang === "en"
                ? "bg-accent text-white"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            English
          </button>
        </div>
      </section>

      {/* Filter & pencarian */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            const label =
              category === "All"
                ? lang === "en"
                  ? "All (15)"
                  : "Semua (15)"
                : lang === "en"
                  ? CATEGORY_META[category].labelEn
                  : CATEGORY_META[category].labelId;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  isActive
                    ? "bg-accent text-white border-accent"
                    : "bg-surface text-ink-muted border-line hover:text-ink hover:bg-surface-muted"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === "en" ? "Search fallacy..." : "Cari nama atau definisi..."
            }
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface border border-line text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
        </div>
      </div>

      {/* Daftar kartu */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-sm text-ink-muted">
          {lang === "en"
            ? "No fallacies match your search filter."
            : "Tidak ada fallacy yang cocok dengan pencarian Anda."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const meta = CATEGORY_META[item.category];
            return (
              <article
                key={item.type}
                className={`rounded-2xl bg-surface border border-line border-l-4 ${meta.borderAccentClass} p-5 flex flex-col gap-3 shadow-xs`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-medium tracking-tight text-ink">
                      {item.type}
                    </h2>
                    <p className="text-xs text-ink-muted font-medium">
                      {lang === "en" ? item.aliasEn : item.aliasId}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${meta.badgeClass}`}
                  >
                    {lang === "en" ? meta.labelEn : meta.labelId}
                  </span>
                </div>

                <p className="text-sm text-ink leading-relaxed">
                  {lang === "en" ? item.fullDefinitionEn : item.fullDefinitionId}
                </p>

                <div className="space-y-2 mt-auto pt-1">
                  <div className="rounded-lg bg-rose-50/60 border border-rose-200/70 p-3 space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-800">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {lang === "en" ? "Fallacy Example" : "Contoh Sesat Pikir"}
                    </div>
                    <p className="font-serif text-xs text-ink italic leading-relaxed">
                      “{lang === "en" ? item.exampleEn : item.exampleId}”
                    </p>
                  </div>

                  <div className="rounded-lg bg-teal-50/60 border border-teal-200/70 p-3 space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-teal-800">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {lang === "en"
                        ? "Healthier Counter-Example"
                        : "Contoh Bukan Fallacy / Lebih Sehat"}
                    </div>
                    <p className="font-serif text-xs text-ink italic leading-relaxed">
                      “{lang === "en" ? item.counterExampleEn : item.counterExampleId}”
                    </p>
                  </div>

                  <div className="flex items-start gap-1.5 text-xs text-ink-muted pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-ink">
                        {lang === "en" ? "How to avoid: " : "Cara menghindari: "}
                      </strong>
                      {lang === "en" ? item.howToAvoidEn : item.howToAvoidId}
                    </span>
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
