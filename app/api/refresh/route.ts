import { NextRequest, NextResponse } from "next/server";
import { SOURCES } from "@/data/sources";
import { fetchAllSources } from "@/lib/connectors";
import { scoreAndDedupe } from "@/lib/signals";
import { clusterNarratives, dominantNarrative } from "@/lib/narrative";
import { buildDailyBriefMarkdown } from "@/lib/markdown";
import { getSupabaseServiceClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Triggered by Vercel Cron (see vercel.json) every 15 minutes, and also
// callable directly from the dashboard's "Refresh now" button for local/demo
// use. Deliberately left unauthenticated: it only reads public RSS/YouTube/
// GitHub feeds and writes to Supabase, so there's no cost or destructive
// action to protect against — CRON_SECRET is still validated when a caller
// bothers to send it (Vercel Cron does), but its absence isn't a rejection.
// If you expose this app publicly and want to lock the endpoint down further,
// tighten this check to always require the secret.
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseServiceClient();
  const { signals: raw, health } = await fetchAllSources(SOURCES);
  const { scored, duplicatesRemoved } = scoreAndDedupe(raw);

  let inserted = 0;
  if (scored.length > 0) {
    const { error, count } = await supabase
      .from("signals")
      .upsert(
        scored.map((s) => ({
          entity_id: s.entityId,
          source_id: s.sourceId,
          source_type: s.sourceType,
          source_label: s.sourceLabel,
          title: s.title,
          url: s.url,
          published_at: s.publishedAt,
          raw_snippet: s.snippet,
          score: s.score
        })),
        { onConflict: "url", ignoreDuplicates: true, count: "exact" }
      );
    if (error) console.error("signal upsert error:", error);
    else inserted = count ?? 0;
  }

  // Source health — one row per source, overwritten each sweep.
  const { error: healthErr } = await supabase
    .from("source_health")
    .upsert(
      health.map((h) => ({
        source_id: h.sourceId,
        ok: h.ok,
        item_count: h.itemCount,
        error: h.error ?? null,
        checked_at: h.checkedAt
      })),
      { onConflict: "source_id" }
    );
  if (healthErr) console.error("source_health upsert error:", healthErr);

  const wantsBrief = req.nextUrl.searchParams.get("brief") === "true";
  let dailyBriefMarkdown: string | null = null;
  if (wantsBrief) {
    const clusters = clusterNarratives(scored);
    const dominant = dominantNarrative(clusters);
    dailyBriefMarkdown = buildDailyBriefMarkdown(dominant, scored.slice(0, 10));
  }

  return NextResponse.json({
    ok: true,
    sourcesSwept: SOURCES.length,
    rawFetched: raw.length,
    duplicatesRemoved,
    newSignals: inserted,
    sourceHealth: health.map((h) => ({ sourceId: h.sourceId, ok: h.ok, itemCount: h.itemCount })),
    ...(wantsBrief ? { dailyBriefMarkdown } : {})
  });
}
