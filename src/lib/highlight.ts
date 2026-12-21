import type { Finding } from "./types";

export interface TextSegment {
  text: string;
  start: number;
  end: number;
  /** Mendukung lebih dari 1 fallacy pada rentang kalimat yang sama */
  findings: Finding[];
}

export interface QuoteMatch {
  start: number;
  end: number;
}

/**
 * Normalisasi karakter ringan sambil menjaga peta indeks kembali ke string asli.
 */
function buildNormalizedMap(source: string): {
  normalized: string;
  indexMap: number[];
} {
  let normalized = "";
  const indexMap: number[] = [];
  let prevWasSpace = false;

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    const isWs = /\s/.test(ch);
    if (isWs) {
      if (!prevWasSpace && normalized.length > 0) {
        normalized += " ";
        indexMap.push(i);
      }
      prevWasSpace = true;
      continue;
    }

    prevWasSpace = false;
    // Samakan kutip lengkung ke kutip lurus
    if (ch === "\u201C" || ch === "\u201D") {
      normalized += '"';
    } else if (ch === "\u2018" || ch === "\u2019") {
      normalized += "'";
    } else {
      normalized += ch.toLowerCase();
    }
    indexMap.push(i);
  }

  if (normalized.endsWith(" ")) {
    normalized = normalized.slice(0, -1);
    indexMap.pop();
  }

  return { normalized, indexMap };
}

/**
 * Mencari posisi `exactQuote` dalam teks asli dengan fallback normalisasi spasi/tanda baca/kapitalisasi.
 */
export function findQuoteOffset(
  sourceText: string,
  exactQuote: string
): QuoteMatch | null {
  const quote = exactQuote.trim();
  if (!quote) return null;

  // 1. Exact match langsung
  const directIndex = sourceText.indexOf(quote);
  if (directIndex !== -1) {
    return { start: directIndex, end: directIndex + quote.length };
  }

  // 2. Case-insensitive match langsung
  const lowerIndex = sourceText.toLowerCase().indexOf(quote.toLowerCase());
  if (lowerIndex !== -1) {
    return { start: lowerIndex, end: lowerIndex + quote.length };
  }

  // 3. Tolerant normalized match (spasi ganda / newline / kutip lengkung)
  const srcMap = buildNormalizedMap(sourceText);
  const qNorm = buildNormalizedMap(quote).normalized;
  if (!qNorm) return null;

  const normIdx = srcMap.normalized.indexOf(qNorm);
  if (normIdx !== -1) {
    const start = srcMap.indexMap[normIdx];
    const lastNormIdx = normIdx + qNorm.length - 1;
    const end = (srcMap.indexMap[lastNormIdx] ?? start) + 1;
    return { start, end: Math.min(sourceText.length, end) };
  }

  return null;
}

/**
 * Mengubah teks asli + daftar temuan menjadi segmen berurutan yang aman dirender (tanpa HTML mentah / XSS).
 * Mendukung lebih dari satu temuan pada satu kalimat atau rentang yang saling tumpang tindih.
 */
export function buildHighlightSegments(
  sourceText: string,
  findings: Finding[]
): { segments: TextSegment[]; unmatchedFindingIds: string[] } {
  if (!sourceText) {
    return { segments: [], unmatchedFindingIds: findings.map((f) => f.id) };
  }

  const matched: Array<{ start: number; end: number; finding: Finding }> = [];
  const unmatchedFindingIds: string[] = [];

  for (const finding of findings) {
    const offset = findQuoteOffset(sourceText, finding.exactQuote);
    if (offset && offset.end > offset.start) {
      matched.push({ start: offset.start, end: offset.end, finding });
    } else {
      unmatchedFindingIds.push(finding.id);
    }
  }

  if (matched.length === 0) {
    return {
      segments: [
        {
          text: sourceText,
          start: 0,
          end: sourceText.length,
          findings: [],
        },
      ],
      unmatchedFindingIds,
    };
  }

  // Kumpulkan seluruh titik batas (boundary points)
  const boundarySet = new Set<number>([0, sourceText.length]);
  for (const m of matched) {
    boundarySet.add(m.start);
    boundarySet.add(m.end);
  }
  const boundaries = Array.from(boundarySet).sort((a, b) => a - b);

  const segments: TextSegment[] = [];
  for (let i = 0; i < boundaries.length - 1; i += 1) {
    const start = boundaries[i];
    const end = boundaries[i + 1];
    if (end <= start) continue;

    const activeFindings = matched
      .filter((m) => m.start <= start && m.end >= end)
      .map((m) => m.finding);

    segments.push({
      text: sourceText.slice(start, end),
      start,
      end,
      findings: activeFindings,
    });
  }

  return { segments, unmatchedFindingIds };
}
