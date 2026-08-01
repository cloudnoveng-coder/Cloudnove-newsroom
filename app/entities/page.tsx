"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ENTITIES } from "@/data/entities";
import type { EntityTimeline } from "@/lib/entities";

const SOURCE_TYPE_LABEL: Record<string, string> = { rss: "Blog", youtube: "YouTube", github: "GitHub" };

function timeAgo(iso: string | null) {
  if (!iso) return "—";
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function EntitiesPage() {
  return (
    <Suspense fallback={<main className="max-w-6xl mx-auto px-6 py-10 text-sm text-ash">Loading…</main>}>
      <EntitiesPageInner />
    </Suspense>
  );
}

function EntitiesPageInner() {
  const searchParams = useSearchParams();
  const focusId = searchParams.get("focus");
  const [selected, setSelected] = useState<string>(focusId ?? ENTITIES[0].id);
  const [timeline, setTimeline] = useState<EntityTimeline | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/entities?id=${selected}`)
      .then((r) => r.json())
      .then((data) => setTimeline(data.timeline ?? null))
      .finally(() => setLoading(false));
  }, [selected]);

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <Link href="/" className="text-ash hover:text-amber text-sm">← Dashboard</Link>
      <h1 className="font-display text-2xl font-bold mt-4 mb-1">Entity timelines</h1>
      <p className="text-ash text-sm mb-6">
        Blog posts, YouTube uploads, and GitHub releases merged into one timeline per company —
        a blue dot marks coordinated activity across multiple source types within a 12-hour window.
      </p>

      <div className="grid md:grid-cols-[220px_1fr] gap-6">
        <div className="cn-panel p-2 h-fit">
          {ENTITIES.map((e) => (
            <button
              key={e.id}
              onClick={() => setSelected(e.id)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                selected === e.id ? "bg-panel2 text-amber" : "hover:bg-panel2/60"
              }`}
            >
              {e.name}
              <span className="block text-[10px] text-ash font-mono uppercase">{e.category}</span>
            </button>
          ))}
        </div>

        <div className="cn-panel p-5">
          {loading ? (
            <p className="text-sm text-ash">Loading timeline…</p>
          ) : !timeline || timeline.events.length === 0 ? (
            <p className="text-sm text-ash">No signals collected for this entity yet.</p>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold">{timeline.entityName}</h2>
                {timeline.coordinatedActivity && (
                  <span className="text-[11px] font-mono text-wire border border-wire/40 rounded px-2 py-1">
                    Coordinated activity detected
                  </span>
                )}
              </div>
              <div className="space-y-4 border-l border-line pl-4">
                {timeline.events.map((ev, i) => (
                  <div key={i} className="relative">
                    <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-amber" />
                    <a href={ev.url} target="_blank" rel="noreferrer" className="text-sm font-medium hover:text-amber transition-colors">
                      {ev.title}
                    </a>
                    <p className="text-[11px] text-ash font-mono mt-0.5">
                      {SOURCE_TYPE_LABEL[ev.sourceType] ?? ev.sourceType} · {ev.sourceLabel} · {timeAgo(ev.publishedAt)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
