import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServiceClient } from "@/lib/supabase";
import { clusterNarratives, dominantNarrative } from "@/lib/narrative";
import type { ScoredSignal } from "@/lib/signals";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const windowHours = Number(req.nextUrl.searchParams.get("windowHours") ?? 48);
  const supabase = getSupabaseServiceClient();

  const { data, error } = await supabase
    .from("signals")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const scored: ScoredSignal[] = (data ?? []).map((row) => ({
    title: row.title,
    url: row.url,
    sourceId: row.source_id,
    sourceLabel: row.source_label,
    sourceType: row.source_type,
    entityId: row.entity_id,
    publishedAt: row.published_at,
    snippet: row.raw_snippet ?? "",
    dedupKey: "",
    score: row.score ?? 0
  }));

  const clusters = clusterNarratives(scored, windowHours);
  const dominant = dominantNarrative(clusters);

  return NextResponse.json({ dominant, clusters: clusters.slice(0, 12) });
}
