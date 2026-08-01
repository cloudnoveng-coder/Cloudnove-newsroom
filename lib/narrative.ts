import type { ScoredSignal } from "@/lib/signals";
import { normalizeTitle } from "@/lib/signals";

export type NarrativeCluster = {
  id: string;
  keyTerms: string[];
  signalCount: number;
  totalScore: number;
  entities: string[];
  headline: string; // the highest-scored signal's title, used as the cluster's label
  signals: ScoredSignal[];
};

const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "will", "have", "has",
  "are", "was", "were", "says", "say", "new", "how", "what", "why", "into",
  "after", "over", "its", "their", "about", "more", "than", "your", "you"
]);

function significantWords(title: string): string[] {
  return normalizeTitle(title)
    .split(" ")
    .filter((w) => w.length > 3 && !STOPWORDS.has(w));
}

// Lightweight clustering: signals within a rolling time window are grouped
// if they share enough significant words. This is a heuristic, not an
// embeddings-based model — good enough to spot "everyone is covering the
// same story" without another API call per signal.
export function clusterNarratives(signals: ScoredSignal[], windowHours = 48): NarrativeCluster[] {
  const cutoff = Date.now() - windowHours * 3_600_000;
  const recent = signals.filter((s) => {
    if (!s.publishedAt) return true; // keep undated items rather than dropping them
    return new Date(s.publishedAt).getTime() >= cutoff;
  });

  const clusters: { words: Set<string>; signals: ScoredSignal[] }[] = [];

  for (const signal of recent) {
    const words = new Set(significantWords(signal.title));
    let bestCluster: (typeof clusters)[number] | null = null;
    let bestOverlap = 0;

    for (const cluster of clusters) {
      let overlap = 0;
      for (const w of words) if (cluster.words.has(w)) overlap++;
      const ratio = overlap / Math.max(1, Math.min(words.size, cluster.words.size));
      if (ratio > 0.4 && ratio > bestOverlap) {
        bestOverlap = ratio;
        bestCluster = cluster;
      }
    }

    if (bestCluster) {
      bestCluster.signals.push(signal);
      for (const w of words) bestCluster.words.add(w);
    } else {
      clusters.push({ words, signals: [signal] });
    }
  }

  const named: NarrativeCluster[] = clusters
    .filter((c) => c.signals.length >= 1)
    .map((c, i) => {
      const sorted = [...c.signals].sort((a, b) => b.score - a.score);
      const entities = Array.from(new Set(c.signals.map((s) => s.entityId).filter((e) => e !== "general")));
      return {
        id: `cluster-${i}`,
        keyTerms: Array.from(c.words).slice(0, 6),
        signalCount: c.signals.length,
        totalScore: Math.round(c.signals.reduce((sum, s) => sum + s.score, 0) * 100) / 100,
        entities,
        headline: sorted[0]?.title ?? "",
        signals: sorted
      };
    });

  named.sort((a, b) => b.totalScore - a.totalScore || b.signalCount - a.signalCount);
  return named;
}

// The dominant narrative is simply the top-ranked cluster with more than one
// corroborating signal — a single article isn't a "narrative" yet.
export function dominantNarrative(clusters: NarrativeCluster[]): NarrativeCluster | null {
  return clusters.find((c) => c.signalCount > 1) ?? clusters[0] ?? null;
}
