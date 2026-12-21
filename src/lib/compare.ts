import type { AnalyzeResponse, FallacyCategory, FallacyType } from "./types";

export interface ComparisonSummary {
  scoreA: number;
  scoreB: number;
  scoreDelta: number;
  findingsCountA: number;
  findingsCountB: number;
  findingCountDelta: number;
  categoryDeltas: Record<FallacyCategory, { a: number; b: number; delta: number }>;
  resolvedTypes: FallacyType[];
  newTypes: FallacyType[];
  persistingTypes: FallacyType[];
}

export function compareResults(
  resultA: AnalyzeResponse,
  resultB: AnalyzeResponse
): ComparisonSummary {
  const categories: FallacyCategory[] = [
    "Relevance",
    "Presumption",
    "Induction",
    "Ambiguity",
  ];

  const categoryDeltas = {} as Record<
    FallacyCategory,
    { a: number; b: number; delta: number }
  >;

  for (const category of categories) {
    const a = resultA.categoryCounts[category] ?? 0;
    const b = resultB.categoryCounts[category] ?? 0;
    categoryDeltas[category] = { a, b, delta: b - a };
  }

  const typesA = new Set<FallacyType>(resultA.findings.map((f) => f.fallacyType));
  const typesB = new Set<FallacyType>(resultB.findings.map((f) => f.fallacyType));

  const resolvedTypes = Array.from(typesA)
    .filter((t) => !typesB.has(t))
    .sort();
  const newTypes = Array.from(typesB)
    .filter((t) => !typesA.has(t))
    .sort();
  const persistingTypes = Array.from(typesA)
    .filter((t) => typesB.has(t))
    .sort();

  return {
    scoreA: resultA.overallScore,
    scoreB: resultB.overallScore,
    scoreDelta: resultB.overallScore - resultA.overallScore,
    findingsCountA: resultA.findings.length,
    findingsCountB: resultB.findings.length,
    findingCountDelta: resultB.findings.length - resultA.findings.length,
    categoryDeltas,
    resolvedTypes,
    newTypes,
    persistingTypes,
  };
}
