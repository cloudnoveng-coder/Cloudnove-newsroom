import { NextRequest, NextResponse } from "next/server";
import { SOURCES } from "@/data/sources";
import { searchSources } from "@/lib/connectors";
import { completeJSON } from "@/lib/openai";
import { CLOUDNOVE_VOICE, searchAnalysisPrompt } from "@/lib/content";
import { getSupabaseServiceClient } from "@/lib/supabase";
import type { SearchResult } from "@/lib/types";

export const dynamic = "force-dynamic";

type AIShape = {
  aiSummary: string;
  marketImpact: string;
  founderInsight: string;
  contentDrafts: { xThread: string; linkedinPost: string; newsletterParagraph: string };
};

// Secondary search — kept for one-off keyword lookups outside the entity
// registry (e.g. "Nigeria fintech"). The primary workflow is now the
// newsroom dashboard at "/", which surfaces registry-driven signals directly.
export async function POST(req: NextRequest) {
  try {
    const { keyword } = await req.json();
    if (!keyword || typeof keyword !== "string") {
      return NextResponse.json({ error: "keyword is required" }, { status: 400 });
    }

    const items = await searchSources(keyword, SOURCES, 15);

    const ai = await completeJSON<AIShape>(CLOUDNOVE_VOICE, searchAnalysisPrompt(keyword, items.map((it) => ({
      title: it.title,
      source: it.sourceLabel,
      snippet: it.snippet,
      url: it.url
    }))));

    const result: SearchResult = {
      keyword,
      topStories: items.map((it) => ({
        title: it.title,
        url: it.url,
        source: it.sourceLabel,
        publishedAt: it.publishedAt,
        snippet: it.snippet
      })),
      aiSummary: ai.aiSummary,
      marketImpact: ai.marketImpact,
      founderInsight: ai.founderInsight,
      contentDrafts: ai.contentDrafts
    };

    try {
      const supabase = getSupabaseServiceClient();
      await supabase.from("search_runs").insert({ keyword, result });
    } catch (persistErr) {
      console.error("search_runs persistence failed:", persistErr);
    }

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("search route error:", err);
    return NextResponse.json({ error: err.message ?? "search failed" }, { status: 500 });
  }
}
