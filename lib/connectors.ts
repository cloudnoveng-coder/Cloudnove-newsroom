import { feedParser as parser } from "@/lib/rss";
import type { Source } from "@/data/sources";

export type RawSignal = {
  title: string;
  url: string;
  sourceId: string;
  sourceLabel: string;
  sourceType: Source["type"];
  entityId: string;
  publishedAt: string | null;
  snippet: string;
};

export type SourceHealth = {
  sourceId: string;
  ok: boolean;
  itemCount: number;
  error?: string;
  checkedAt: string;
};

// All three source types (rss, youtube, github) are XML feeds under the hood,
// so one parser handles them all — this function just normalizes the output
// and tags it with entity/source metadata for downstream scoring.
export async function fetchSource(source: Source): Promise<{ signals: RawSignal[]; health: SourceHealth }> {
  const checkedAt = new Date().toISOString();
  try {
    const feed = await parser.parseURL(source.url);
    const signals: RawSignal[] = (feed.items ?? [])
      .filter((item) => item.link && item.title)
      .map((item) => ({
        title: item.title!,
        url: item.link!,
        sourceId: source.id,
        sourceLabel: source.label,
        sourceType: source.type,
        entityId: source.entityId,
        publishedAt: item.isoDate ?? item.pubDate ?? null,
        snippet: (item.contentSnippet ?? "").slice(0, 400)
      }));
    return {
      signals,
      health: { sourceId: source.id, ok: true, itemCount: signals.length, checkedAt }
    };
  } catch (err: any) {
    return {
      signals: [],
      health: { sourceId: source.id, ok: false, itemCount: 0, error: err.message ?? "fetch failed", checkedAt }
    };
  }
}

// Fetches every source in the registry (or a filtered subset) in parallel.
// Tolerant of individual source failures — one dead feed never blocks a sweep.
export async function fetchAllSources(sources: Source[]): Promise<{ signals: RawSignal[]; health: SourceHealth[] }> {
  const results = await Promise.all(sources.map(fetchSource));
  return {
    signals: results.flatMap((r) => r.signals),
    health: results.map((r) => r.health)
  };
}

// Ad-hoc keyword search across the general/entity feeds — used by the
// secondary /search page rather than the main ingestion sweep.
export async function searchSources(keyword: string, sources: Source[], limit = 15): Promise<RawSignal[]> {
  const { signals } = await fetchAllSources(sources);
  const needle = keyword.toLowerCase();
  const matched = signals.filter(
    (s) => s.title.toLowerCase().includes(needle) || s.snippet.toLowerCase().includes(needle)
  );
  matched.sort((a, b) => {
    const da = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const db = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return db - da;
  });
  return matched.slice(0, limit);
}
