import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServiceClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const limit = Number(req.nextUrl.searchParams.get("limit") ?? 40);
  const entityId = req.nextUrl.searchParams.get("entity");
  const orderBy = req.nextUrl.searchParams.get("order") ?? "created_at"; // 'created_at' | 'score'

  const supabase = getSupabaseServiceClient();
  let query = supabase.from("signals").select("*");

  if (entityId) query = query.eq("entity_id", entityId);

  query = query.order(orderBy, { ascending: false }).limit(limit);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ signals: data });
}
