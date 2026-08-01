import type { RawSignal } from "@/lib/connectors";

export type ScoredSignal = RawSignal & {
  score: number;
  dedupKey: string;
};

// Normalizes a title for fuzzy duplicate detection: lowercase, strip
// punctuation, collapse whitespace. Two articles about the same story from
// different outlets usually still share most of their significant words.
export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Cheap similarity check: word-overlap ratio between two normalized titles.
function titleSimilarity(a: string, b: string): number {
  const wordsA = new Set(a.split(" ").filter((w) => w.length > 3));
  const wordsB = new Set(b.split(" ").filter((w) => w.length > 3));
  if (wordsA.size === 0 || wordsB.size === 0) return 0;
  let shared = 0;
  for (const w of wordsA) if (wordsB.has(w)) shared++;
  return shared / Math.min(wordsA.size, wordsB.size);
}

// Source "tier" weighting — a rough, editable proxy for how much a hit from
// a given source type should count. Primary-source hits (a company's own
// blog/GitHub/YouTube) score higher than general press coverage, since a
// direct announcement is the more decisive signal.
function sourceTierWeight(sourceType: RawSignal["sourceType"], entityId: string) {
  if (entityId === "general") return 1;
  if (sourceType === "github") return 1.6; // a release is a concrete, hard-to-fake event
  if (sourceType === "rss") return 1.4; // official blog post
  if (sourceType === "youtube") return 1.2;
  return 1;
}

function recencyWeight(publishedAt: string | null) {
  if (!publishedAt) return 0.6;
  const hoursAgo = (Date.now() - new Date(publishedAt).getTime()) / 3_600_000;
  if (hoursAgo < 1) return 2;
  if (hoursAgo < 6) return 1.6;
  if (hoursAgo < 24) return 1.2;
  if (hoursAgo < 72) return 0.8;
  return 0.4;
}

// Scores every raw signal, then deduplicates near-identical stories (same
// event covered by multiple sources) by keeping the highest-scored copy and
// folding the rest into its `relatedCount`.
export function scoreAndDedupe(raw: RawSignal[]): { scored: ScoredSignal[]; duplicatesRemoved: number } {
  const scored: ScoredSignal[] = raw.map((s) => ({
    ...s,
    dedupKey: normalizeTitle(s.title),
    score: Math.round(recencyWeight(s.publishedAt) * sourceTierWeight(s.sourceType, s.entityId) * 100) / 100
  }));

  scored.sort((a, b) => b.score - a.score);

  const kept: ScoredSignal[] = [];
  let duplicatesRemoved = 0;

  for (const candidate of scored) {
    const dup = kept.find(
      (k) => k.url === candidate.url || titleSimilarity(k.dedupKey, candidate.dedupKey) > 0.6
    );
    if (dup) {
      duplicatesRemoved++;
      continue;
    }
    kept.push(candidate);
  }

  return { scored: kept, duplicatesRemoved };
}

export function rankByPriority(signals: ScoredSignal[], limit = 10): ScoredSignal[] {
  return [...signals].sort((a, b) => b.score - a.score).slice(0, limit);
}
