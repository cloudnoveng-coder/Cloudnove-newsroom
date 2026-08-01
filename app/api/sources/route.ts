import { NextResponse } from "next/server";
import { SOURCES } from "@/data/sources";
import { getEntity } from "@/data/entities";
import { getSupabaseServiceClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabaseServiceClient();
  const { data: health, error } = await supabase.from("source_health").select("*");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const healthMap = new Map((health ?? []).map((h) => [h.source_id, h]));

  const sources = SOURCES.map((s) => ({
    ...s,
    entityName: s.entityId === "general" ? "General" : getEntity(s.entityId)?.name ?? s.entityId,
    health: healthMap.get(s.id) ?? null
  }));

  return NextResponse.json({ sources });
}
