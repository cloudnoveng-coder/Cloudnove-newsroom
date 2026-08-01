"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import type { Signal, ContentItem } from "@/lib/types";
import type { NarrativeCluster } from "@/lib/narrative";
import SignalRow from "@/components/SignalRow";
import TickerBar from "@/components/TickerBar";
import NarrativePanel from "@/components/NarrativePanel";
import EntityTimelinePanel from "@/components/EntityTimelinePanel";
import SourceManagerPanel from "@/components/SourceManagerPanel";
import ContentQueuePanel from "@/components/ContentQueuePanel";
import EditorialRecommendations from "@/components/EditorialRecommendations";
import FilterBar from "@/components/FilterBar";

const AUTO_POLL_MS = 60_000; // dashboard re-reads stored data every 60s; actual
// ingestion cadence (every 15 min) is controlled by vercel.json's cron hitting /api/refresh

export default function NewsroomDashboard() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [dominant, setDominant] = useState<NarrativeCluster | null>(null);
  const [clusters, setClusters] = useState<NarrativeCluster[]>([]);
  const [entityRoster, setEntityRoster] = useState<any[]>([]);
  const [accelerating, setAccelerating] = useState<any[]>([]);
  const [sources, setSources] = useState<any[]>([]);
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [entityFilter, setEntityFilter] = useState("");
  const [query, setQuery] = useState("");

  const loadAll = useCallback(async () => {
    const [sigRes, narrRes, entRes, srcRes, contentRes] = await Promise.all([
      fetch("/api/signals?limit=60&order=score").then((r) => r.json()),
      fetch("/api/narrative").then((r) => r.json()),
      fetch("/api/entities").then((r) => r.json()),
      fetch("/api/sources").then((r) => r.json()),
      fetch("/api/content?limit=8").then((r) => r.json())
    ]);
    setSignals(sigRes.signals ?? []);
    setDominant(narrRes.dominant ?? null);
    setClusters(narrRes.clusters ?? []);
    setEntityRoster(entRes.entities ?? []);
    setAccelerating(entRes.accelerating ?? []);
    setSources(srcRes.sources ?? []);
    setContentItems(contentRes.items ?? []);
    setLastRefreshed(new Date());
  }, []);

  async function triggerRefresh() {
    setRefreshing(true);
    try {
      // Manual trigger for local/demo use — in production this also runs automatically via vercel.json's cron.
      await fetch("/api/refresh").catch(() => null);
      await loadAll();
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadAll();
    const id = setInterval(loadAll, AUTO_POLL_MS);
    return () => clearInterval(id);
  }, [loadAll]);

  const filteredSignals = useMemo(() => {
    return signals.filter((s) => {
      if (entityFilter && s.entity_id !== entityFilter) return false;
      if (query && !s.title.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [signals, entityFilter, query]);

  const top10 = filteredSignals.slice(0, 10);

  const signalsLastHour = signals.filter((s) => {
    const t = new Date(s.published_at ?? s.created_at).getTime();
    return Date.now() - t <= 3_600_000;
  }).length;

  const sourcesLive = sources.filter((s) => s.health?.ok).length;

  // "Publish today" = the dominant narrative's lead story plus the next
  // highest-scored signals not already part of that narrative.
  const editorialPicks = useMemo(() => {
    const narrativeUrls = new Set(dominant?.signals.map((s) => s.url) ?? []);
    const leadFromNarrative = dominant?.signals[0];
    const picks: Signal[] = [];
    if (leadFromNarrative) {
      const match = signals.find((s) => s.url === leadFromNarrative.url);
      if (match) picks.push(match);
    }
    for (const s of signals) {
      if (picks.length >= 4) break;
      if (narrativeUrls.has(s.url)) continue;
      if (picks.find((p) => p.id === s.id)) continue;
      picks.push(s);
    }
    return picks.slice(0, 4);
  }, [signals, dominant]);

  const momentumClusters = clusters.filter((c) => c.signalCount > 1).slice(0, 5);

  return (
    <main className="max-w-[1400px] mx-auto px-6 py-6">
      <header className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight">Cloudnove Intelligence Terminal</h1>
          <p className="cn-eyebrow">newsroom · v1</p>
        </div>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/entities" className="text-ash hover:text-amber transition-colors">Entities</Link>
          <Link href="/search" className="text-ash hover:text-amber transition-colors">Search</Link>
        </nav>
      </header>

      <div className="mb-6">
        <TickerBar
          signalsLastHour={signalsLastHour}
          totalSignals={signals.length}
          sourcesLive={sourcesLive}
          sourcesTotal={sources.length}
          accelerating={accelerating.length}
          lastRefreshed={lastRefreshed}
          refreshing={refreshing}
          onRefresh={triggerRefresh}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[2fr_1.1fr] gap-6">
        {/* Main column: top signals feed */}
        <section className="space-y-6">
          <div className="cn-panel overflow-hidden">
            <div className="flex items-center justify-between px-4 pt-3 pb-2">
              <p className="cn-eyebrow">Top 10 signals</p>
              <FilterBar entityFilter={entityFilter} setEntityFilter={setEntityFilter} query={query} setQuery={setQuery} />
            </div>
            <div>
              {top10.length === 0 ? (
                <p className="text-sm text-ash px-4 pb-4">
                  No signals yet. Click <span className="text-amber">Refresh now</span> above, or wait for the next scheduled sweep.
                </p>
              ) : (
                top10.map((s, i) => <SignalRow key={s.id} signal={s} rank={i + 1} />)
              )}
            </div>
          </div>

          {momentumClusters.length > 0 && (
            <div className="cn-panel p-4">
              <p className="cn-eyebrow mb-3">Gaining momentum across sources</p>
              <div className="space-y-2">
                {momentumClusters.map((c) => (
                  <div key={c.id} className="flex items-center justify-between text-sm">
                    <span className="truncate mr-3">{c.headline}</span>
                    <span className="font-mono text-[11px] text-wire shrink-0">{c.signalCount} sources</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Sidebar: narrative, editorial picks, entities, sources, queue */}
        <aside className="space-y-6">
          <NarrativePanel dominant={dominant} />
          <EditorialRecommendations picks={editorialPicks} />
          <EntityTimelinePanel roster={entityRoster} accelerating={accelerating} />
          <SourceManagerPanel sources={sources} />
          <ContentQueuePanel items={contentItems} />
        </aside>
      </div>
    </main>
  );
}
