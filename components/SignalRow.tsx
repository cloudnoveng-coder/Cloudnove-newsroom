"use client";

import { useState } from "react";
import type { Signal } from "@/lib/types";
import { getEntity } from "@/data/entities";

function timeAgo(iso: string | null) {
  if (!iso) return "—";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

const SOURCE_TYPE_LABEL: Record<string, string> = { rss: "RSS", youtube: "YT", github: "GH" };

export default function SignalRow({ signal, rank }: { signal: Signal; rank?: number }) {
  const [generating, setGenerating] = useState(false);
  const [contentId, setContentId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const entity = signal.entity_id ? getEntity(signal.entity_id) : null;

  async function generateContent() {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          signalId: signal.id,
          title: signal.title,
          url: signal.url,
          source: signal.source_label,
          snippet: signal.raw_snippet,
          entityId: signal.entity_id
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Content generation failed");
      setContentId(data.content.id);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 py-2 px-3 border-b border-line/60 hover:bg-panel2/60 transition-colors">
      <span className="font-mono text-xs text-ash tabular-nums">{rank != null ? String(rank).padStart(2, "0") : ""}</span>

      <div className="min-w-0">
        <a href={signal.url} target="_blank" rel="noreferrer" className="text-sm font-medium leading-snug hover:text-amber transition-colors line-clamp-1">
          {signal.title}
        </a>
        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-ash font-mono">
          {entity && <span className="text-wire">{entity.name}</span>}
          <span>{signal.source_label}</span>
          {signal.source_type && <span className="border border-line rounded px-1">{SOURCE_TYPE_LABEL[signal.source_type] ?? signal.source_type}</span>}
          <span>{timeAgo(signal.published_at ?? signal.created_at)}</span>
          {signal.score != null && <span className="text-amber">{signal.score.toFixed(1)}</span>}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {contentId ? (
          <a href={`/content/${contentId}`} className="cn-btn-ghost text-[11px] px-2 py-1">View →</a>
        ) : (
          <button onClick={generateContent} disabled={generating} className="cn-btn-primary text-[11px] px-2 py-1">
            {generating ? "…" : "Generate"}
          </button>
        )}
      </div>
      {error && <p className="col-span-3 text-[11px] text-down">{error}</p>}
    </div>
  );
}
