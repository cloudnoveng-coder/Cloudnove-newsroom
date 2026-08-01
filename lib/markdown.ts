import type { NarrativeCluster } from "@/lib/narrative";
import type { ScoredSignal } from "@/lib/signals";
import type { ContentItem } from "@/lib/types";

export function buildDailyBriefMarkdown(dominant: NarrativeCluster | null, topSignals: ScoredSignal[]): string {
  const date = new Date().toISOString().slice(0, 10);
  const lines: string[] = [`# Cloudnove Daily Intelligence Brief — ${date}`, ""];

  if (dominant) {
    lines.push("## Dominant narrative", "", `**${dominant.headline}**`, "", `${dominant.signalCount} sources corroborating. Key terms: ${dominant.keyTerms.join(", ")}`, "");
    lines.push("Related coverage:");
    for (const s of dominant.signals.slice(0, 6)) {
      lines.push(`- [${s.title}](${s.url}) — ${s.sourceLabel}`);
    }
    lines.push("");
  }

  lines.push("## Top signals", "");
  topSignals.slice(0, 10).forEach((s, i) => {
    lines.push(`${i + 1}. [${s.title}](${s.url}) — ${s.sourceLabel} (score ${s.score})`);
  });

  return lines.join("\n");
}

export function buildContentMarkdown(item: ContentItem): string {
  return [
    `# ${item.title}`,
    "",
    `_${new Date(item.created_at).toLocaleString()}_`,
    "",
    "## Summary", item.summary, "",
    "## Why it matters", item.why_it_matters, "",
    "## Startup impact", item.startup_impact, "",
    "## Cloudnove angle", item.cloudnove_angle, "",
    "## X post", item.x_post, "",
    "## Thread outline", item.thread_outline, "",
    "## LinkedIn post", item.linkedin_post, "",
    "## Instagram caption", item.instagram_caption, "",
    "## Newsletter draft", item.newsletter_draft, "",
    "## Sources", ...item.source_urls.map((u) => `- ${u}`)
  ].join("\n");
}
