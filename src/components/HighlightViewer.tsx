"use client";

import { useMemo } from "react";
import { buildHighlightSegments } from "@/lib/highlight";
import { CATEGORY_META } from "@/lib/taxonomy";
import type { FallacyCategory, Finding, SupportedLanguage } from "@/lib/types";

interface HighlightViewerProps {
  text: string;
  findings: Finding[];
  activeFindingId: string | null;
  onSelectFinding: (findingId: string) => void;
  outputLanguage: SupportedLanguage;
}

const CATEGORIES: FallacyCategory[] = [
  "Relevance",
  "Presumption",
  "Induction",
  "Ambiguity",
];

export function HighlightViewer({
  text,
  findings,
  activeFindingId,
  onSelectFinding,
  outputLanguage,
}: HighlightViewerProps) {
  const { segments, unmatchedFindingIds } = useMemo(
    () => buildHighlightSegments(text, findings),
    [text, findings]
  );

  return (
    <div className="space-y-4">
      {/* Legenda ramah buta warna: warna + pola garis bawah */}
      {findings.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted border-b border-line pb-3">
          <span className="font-medium text-ink">
            {outputLanguage === "en" ? "Legend:" : "Keterangan:"}
          </span>
          {CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category];
            const count = findings.filter((f) => f.category === category).length;
            if (count === 0) return null;

            return (
              <span key={category} className="inline-flex items-center gap-1.5">
                <span
                  className={`inline-block w-5 h-3 rounded-xs ${meta.highlightClass}`}
                  aria-hidden="true"
                />
                <span>
                  {outputLanguage === "en" ? meta.labelEn : meta.labelId} ({count})
                </span>
              </span>
            );
          })}
        </div>
      )}

      {/* Teks asli dengan sorotan inline aman (React text nodes, bebas XSS) */}
      <div className="font-serif text-[17px] leading-[1.85] text-ink whitespace-pre-wrap break-words">
        {segments.map((segment, index) => {
          if (segment.findings.length === 0) {
            return <span key={`${segment.start}-${index}`}>{segment.text}</span>;
          }

          const primary = segment.findings[0];
          const isSelected = segment.findings.some(
            (f) => f.id === activeFindingId
          );
          const meta = CATEGORY_META[primary.category];
          const labelList = segment.findings
            .map((f) => f.fallacyType)
            .join(", ");

          return (
            <button
              key={`${segment.start}-${index}`}
              type="button"
              data-highlight-id={primary.id}
              onClick={() => onSelectFinding(primary.id)}
              title={`${labelList} — ${
                outputLanguage === "en"
                  ? "Click to inspect details"
                  : "Klik untuk lihat detail"
              }`}
              className={`inline text-left cursor-pointer rounded-xs px-0.5 py-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/40 ${
                isSelected ? meta.activeHighlightClass : meta.highlightClass
              }`}
            >
              {segment.text}
              <sup className="ml-1 inline-flex items-center px-1 py-0 text-[10px] font-sans font-semibold rounded bg-surface/90 text-ink border border-line/80 align-super">
                {segment.findings.length > 1
                  ? `${segment.findings.length}×`
                  : meta.id[0]}
              </sup>
            </button>
          );
        })}
      </div>

      {unmatchedFindingIds.length > 0 && (
        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
          {outputLanguage === "en"
            ? `${unmatchedFindingIds.length} finding(s) could not be matched verbatim in the text, but remain listed in the detail panel.`
            : `${unmatchedFindingIds.length} temuan tidak cocok persis dengan potongan teks, namun tetap ditampilkan pada panel detail di samping.`}
        </p>
      )}
    </div>
  );
}
