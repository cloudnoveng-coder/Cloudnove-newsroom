import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServiceClient } from "@/lib/supabase";
import { ENTITIES } from "@/data/entities";
import { buildEntityTimeline, buildAllEntityTimelines, acceleratingEntities } from "@/lib/entities";
import type { ScoredSignal } from "@/lib/signals";

export const dynamic = "force-dynamic";

async function loadScoredSignals(supabase: ReturnType<typeof getSupabaseServiceClient>, limit = 300) {
  const { data, error } = await supabase
    .from("signals")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;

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
  return scored;
}

export async function GET(req: NextRequest) {
  const supabase = getSupabaseServiceClient();
  const entityId = req.nextUrl.searchParams.get("id");

  try {
    const scored = await loadScoredSignals(supabase);

    if (entityId) {
      const timeline = buildEntityTimeline(entityId, scored);
      if (!timeline) return NextResponse.json({ error: "unknown entity" }, { status: 404 });
      return NextResponse.json({ timeline });
    }

    const timelines = buildAllEntityTimelines(scored);
    const accelerating = acceleratingEntities(scored);

    const roster = ENTITIES.map((e) => {
      const timeline = timelines.find((t) => t.entityId === e.id);
      return {
        ...e,
        eventCount: timeline?.events.length ?? 0,
        coordinatedActivity: timeline?.coordinatedActivity ?? false,
        lastEventAt: timeline?.events[0]?.publishedAt ?? null
      };
    });

    return NextResponse.json({ entities: roster, accelerating });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "failed to load entities" }, { status: 500 });
  }
}
