import { completeJSON } from "@/lib/openai";

export const CLOUDNOVE_VOICE = `You are the lead analyst at Cloudnove, a technology intelligence newsroom that
covers startups, AI, and the creator economy, with a strong lens on emerging-market
(especially Nigerian and African) tech. Your voice is direct, well-informed, a little
contrarian, and never generic corporate-speak. You write like an operator who has built
and shipped, not like a press release. Avoid hedging and filler.`;

export type GeneratedContent = {
  summary: string;
  whyItMatters: string;
  startupImpact: string;
  cloudnoveAngle: string;
  xPost: string;
  threadOutline: string;
  linkedinPost: string;
  instagramCaption: string;
  newsletterDraft: string;
};

export type StoryInput = {
  title: string;
  url: string;
  source: string;
  snippet: string;
  entityName?: string | null;
};

function buildPrompt(story: StoryInput) {
  return `Generate a full Cloudnove intelligence package for this story:

Title: ${story.title}
Source: ${story.source}
${story.entityName ? `Entity: ${story.entityName}\n` : ""}URL: ${story.url}
Snippet/context: ${story.snippet || "(no snippet available — use the title and general knowledge, stay conservative about specifics)"}

Return a JSON object with this exact shape:
{
  "summary": string,            // 2-4 sentence neutral summary of what happened
  "whyItMatters": string,       // 2-3 sentences on why this is significant right now
  "startupImpact": string,      // 2-3 sentences on how this affects startups/founders building nearby
  "cloudnoveAngle": string,     // 2-3 sentences: Cloudnove's distinct, slightly contrarian take
  "xPost": string,              // single standalone X/Twitter post, punchy, under 280 characters
  "threadOutline": string,      // a 5-7 point outline for a longer X thread, one point per line prefixed "1." "2." etc — outline only, not full tweets
  "linkedinPost": string,       // 150-250 word LinkedIn post, professional but opinionated
  "instagramCaption": string,   // short, visual-first Instagram caption (2-4 sentences) plus 4-6 relevant hashtags on a final line
  "newsletterDraft": string     // one tight paragraph (80-120 words) suitable for a newsletter roundup
}

Only reference facts present above (or clearly general knowledge) — do not invent funding
amounts, names, dates, or numbers that weren't given to you. Respond with ONLY the JSON object.`;
}

export async function generateContentForStory(story: StoryInput): Promise<GeneratedContent> {
  return completeJSON<GeneratedContent>(CLOUDNOVE_VOICE, buildPrompt(story));
}

// Used by the secondary /search page — same voice, lighter-weight output
// (no full content package, just the analysis + drafts shown inline).
export function searchAnalysisPrompt(keyword: string, items: { title: string; source: string; snippet: string; url: string }[]) {
  const digest = items
    .map((it, i) => `[${i + 1}] ${it.title} — ${it.source}\n${it.snippet}\nURL: ${it.url}`)
    .join("\n\n");

  return `Keyword: "${keyword}"

Recent items gathered for this keyword:

${digest || "(No recent items found — reason from general knowledge and flag that coverage is thin.)"}

Return a JSON object with this exact shape:
{
  "aiSummary": string,
  "marketImpact": string,
  "founderInsight": string,
  "contentDrafts": {
    "xThread": string,
    "linkedinPost": string,
    "newsletterParagraph": string
  }
}

Respond with ONLY the JSON object.`;
}
