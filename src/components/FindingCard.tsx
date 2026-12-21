"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Edit3,
  Lightbulb,
  ThumbsDown,
  ThumbsUp,
  AlertTriangle,
} from "lucide-react";
import { CATEGORY_META } from "@/lib/taxonomy";
import type { Finding, SupportedLanguage } from "@/lib/types";

interface FindingCardProps {
  finding: Finding;
  index: number;
  isActive: boolean;
  onSelect: () => void;
  onEditInEditor?: () => void;
  feedback?: "accurate" | "inaccurate";
  onFeedback: (verdict: "accurate" | "inaccurate") => void;
  outputLanguage: SupportedLanguage;
}

const SEVERITY_LABELS: Record<
  Finding["severity"],
  { id: string; en: string; className: string }
> = {
  low: {
    id: "Rendah",
    en: "Low",
    className: "bg-slate-100 text-slate-700 border border-slate-200",
  },
  medium: {
    id: "Sedang",
    en: "Medium",
    className: "bg-amber-50 text-amber-800 border border-amber-200",
  },
  high: {
    id: "Tinggi",
    en: "High",
    className: "bg-rose-50 text-rose-800 border border-rose-200",
  },
};

export function FindingCard({
  finding,
  index,
  isActive,
  onSelect,
  onEditInEditor,
  feedback,
  onFeedback,
  outputLanguage,
}: FindingCardProps) {
  const [copied, setCopied] = useState(false);
  const meta = CATEGORY_META[finding.category];
  const severity = SEVERITY_LABELS[finding.severity];
  const confidencePct = Math.round(finding.confidence * 100);

  async function handleCopySuggestion(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(finding.suggestion);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Abaikan jika clipboard ditolak
    }
  }

  return (
    <article
      id={`finding-card-${finding.id}`}
      onClick={onSelect}
      className={`rounded-xl bg-surface border border-line border-l-4 ${meta.borderAccentClass} p-4 cursor-pointer transition-all ${
        isActive
          ? "ring-2 ring-accent/30 shadow-sm border-accent/40"
          : "hover:border-ink/20 hover:shadow-xs"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] font-medium text-ink-muted">
              #{index + 1}
            </span>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${meta.badgeClass}`}
            >
              {outputLanguage === "en" ? meta.labelEn : meta.labelId}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${severity.className}`}
            >
              {finding.severity === "high" && (
                <AlertTriangle className="w-3 h-3" />
              )}
              {outputLanguage === "en" ? severity.en : severity.id}
            </span>
          </div>
          <h3 className="text-base font-semibold text-ink tracking-tight">
            {finding.fallacyType}
          </h3>
        </div>

        <div className="text-right shrink-0">
          <div className="font-mono text-sm font-semibold text-ink">
            ~{confidencePct}%
          </div>
          <div className="text-[10px] text-ink-muted leading-tight">
            {outputLanguage === "en" ? "est. confidence" : "estimasi keyakinan"}
          </div>
        </div>
      </div>

      {/* Kutipan kalimat */}
      <blockquote className="mt-3 pl-3 border-l-2 border-line font-serif text-sm text-ink-muted italic leading-relaxed">
        “{finding.exactQuote}”
      </blockquote>

      {/* Penjelasan kontekstual */}
      <p className="mt-3 text-sm text-ink leading-relaxed">
        {finding.explanation}
      </p>

      {/* Saran reframing */}
      <div className="mt-3 rounded-lg bg-surface-muted border border-line/80 p-3">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
            <Lightbulb className="w-3.5 h-3.5" />
            {outputLanguage === "en" ? "Suggested Reframing" : "Saran Perbaikan Argumen"}
          </span>
          <div className="flex items-center gap-2.5">
            {onEditInEditor && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditInEditor();
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:text-accent-hover transition-colors"
                title={
                  outputLanguage === "en"
                    ? "Switch to Editor and focus this quote for manual revision"
                    : "Buka tab Editor dan sorot kutipan ini untuk diedit manual"
                }
              >
                <Edit3 className="w-3 h-3" />
                <span>
                  {outputLanguage === "en" ? "Edit in Editor" : "Terapkan Saran"}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopySuggestion}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted hover:text-ink transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-teal-700" />
                  <span>{outputLanguage === "en" ? "Copied" : "Disalin"}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>{outputLanguage === "en" ? "Copy" : "Salin"}</span>
                </>
              )}
            </button>
          </div>
        </div>
        <p className="text-xs text-ink leading-relaxed">{finding.suggestion}</p>
      </div>

      {/* Umpan balik sederhana */}
      <div className="mt-3 pt-2.5 border-t border-line/70 flex items-center justify-between gap-2">
        <span className="text-[11px] text-ink-muted">
          {outputLanguage === "en"
            ? "Is this detection helpful?"
            : "Apakah temuan ini tepat?"}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFeedback("accurate");
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              feedback === "accurate"
                ? "bg-teal-50 text-teal-800 border-teal-300"
                : "bg-surface text-ink-muted border-line hover:text-ink hover:bg-surface-muted"
            }`}
          >
            <ThumbsUp className="w-3 h-3" />
            <span>{outputLanguage === "en" ? "Accurate" : "Akurat"}</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFeedback("inaccurate");
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              feedback === "inaccurate"
                ? "bg-rose-50 text-rose-800 border-rose-300"
                : "bg-surface text-ink-muted border-line hover:text-ink hover:bg-surface-muted"
            }`}
          >
            <ThumbsDown className="w-3 h-3" />
            <span>{outputLanguage === "en" ? "Inaccurate" : "Kurang Tepat"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
