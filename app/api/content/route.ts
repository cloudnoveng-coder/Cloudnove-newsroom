import { NextRequest, NextResponse } from "next/server";
import { generateContentForStory } from "@/lib/content";
import { getSupabaseServiceClient } from "@/lib/supabase";
import { getEntity } from "@/data/entities";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { signalId, title, url, source, snippet, entityId } = body;

    if (!title || !url) {
      return NextResponse.json({ error: "title and url are required" }, { status: 400 });
    }

    const entityName = entityId ? getEntity(entityId)?.name ?? null : null;

    const generated = await generateContentForStory({
      title,
      url,
      source: source ?? "unknown",
      snippet: snippet ?? "",
      entityName
    });

    const supabase = getSupabaseServiceClient();
    const { data, error } = await supabase
      .from("content_items")
      .insert({
        signal_id: signalId ?? null,
        entity_id: entityId ?? null,
        title,
        summary: generated.summary,
        why_it_matters: generated.whyItMatters,
        startup_impact: generated.startupImpact,
        cloudnove_angle: generated.cloudnoveAngle,
        x_post: generated.xPost,
        thread_outline: generated.threadOutline,
        linkedin_post: generated.linkedinPost,
        instagram_caption: generated.instagramCaption,
        newsletter_draft: generated.newsletterDraft,
        source_urls: [url]
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ content: data });
  } catch (err: any) {
    console.error("content generate error:", err);
    return NextResponse.json({ error: err.message ?? "content generation failed" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const limit = Number(req.nextUrl.searchParams.get("limit") ?? 20);
  const id = req.nextUrl.searchParams.get("id");
  const supabase = getSupabaseServiceClient();

  if (id) {
    const { data, error } = await supabase.from("content_items").select("*").eq("id", id).maybeSingle();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ content: data });
  }

  const { data, error } = await supabase
    .from("content_items")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data });
}
