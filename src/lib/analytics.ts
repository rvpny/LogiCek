import type {
  FallacyCategory,
  FallacyType,
  FeedbackEntry,
  HistoryItem,
} from "./types";

export interface FallacyCount {
  type: FallacyType;
  count: number;
  category: FallacyCategory;
}

export interface FeedbackStats {
  accurate: number;
  inaccurate: number;
  total: number;
  helpfulRatePct: number | null;
}

export interface AnalyticsSummary {
  totalAnalyses: number;
  totalFindings: number;
  averageEstimatedScore: number | null;
  categoryDistribution: Record<FallacyCategory, number>;
  topFallacies: FallacyCount[];
  feedbackStats: FeedbackStats;
  languageCounts: { id: number; en: number };
}

export function computeAnalyticsSummary(
  history: HistoryItem[],
  feedbackMap: Record<string, FeedbackEntry>
): AnalyticsSummary {
  const categoryDistribution: Record<FallacyCategory, number> = {
    Relevance: 0,
    Presumption: 0,
    Induction: 0,
    Ambiguity: 0,
  };
  const languageCounts = { id: 0, en: 0 };
  const fallacyMap = new Map<FallacyType, FallacyCount>();

  let scoreSum = 0;
  let totalFindings = 0;

  for (const item of history) {
    scoreSum += item.result.overallScore;
    if (item.result.language === "en") {
      languageCounts.en += 1;
    } else {
      languageCounts.id += 1;
    }

    for (const finding of item.result.findings) {
      totalFindings += 1;
      categoryDistribution[finding.category] += 1;

      const existing = fallacyMap.get(finding.fallacyType);
      if (existing) {
        existing.count += 1;
      } else {
        fallacyMap.set(finding.fallacyType, {
          type: finding.fallacyType,
          category: finding.category,
          count: 1,
        });
      }
    }
  }

  const topFallacies = Array.from(fallacyMap.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.type.localeCompare(b.type);
  });

  let accurate = 0;
  let inaccurate = 0;
  for (const entry of Object.values(feedbackMap)) {
    if (entry.verdict === "accurate") accurate += 1;
    else if (entry.verdict === "inaccurate") inaccurate += 1;
  }

  const totalFeedback = accurate + inaccurate;
  const helpfulRatePct =
    totalFeedback > 0 ? Math.round((accurate / totalFeedback) * 100) : null;

  return {
    totalAnalyses: history.length,
    totalFindings,
    averageEstimatedScore:
      history.length > 0 ? Math.round(scoreSum / history.length) : null,
    categoryDistribution,
    topFallacies,
    feedbackStats: {
      accurate,
      inaccurate,
      total: totalFeedback,
      helpfulRatePct,
    },
    languageCounts,
  };
}
