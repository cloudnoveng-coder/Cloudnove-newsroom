export type SourceType = "rss" | "youtube" | "github";

export type Source = {
  id: string;
  entityId: string; // matches Entity.id in data/entities.ts, or "general" for non-entity feeds
  type: SourceType;
  url: string;
  label: string;
};

// --- helpers -----------------------------------------------------------
// YouTube only exposes RSS by channel ID (the UC... string), not by @handle.
// Build the feed URL from a verified channel ID.
export function youtubeFeedUrl(channelId: string) {
  return `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
}

// GitHub exposes a per-repo Atom feed of releases — there's no org-wide feed,
// so this points at each org's flagship/most-signal repo.
export function githubReleasesUrl(owner: string, repo: string) {
  return `https://github.com/${owner}/${repo}/releases.atom`;
}

// --- registry ------------------------------------------------------------
// This is intentionally a curated starting set, not a fabricated 200+ list —
// every URL here follows a real, documented feed pattern. Expand it by adding
// entries; the ingestion pipeline in lib/connectors.ts handles all three
// types uniformly and skips anything that fails to fetch, so bad entries
// degrade gracefully instead of breaking a sweep.
//
// TODO before relying on this in production: verify each URL still resolves
// (blogs change their feed paths over time), and add YouTube channel IDs for
// the entities below that don't have one yet — look them up via
// youtube.com/@handle → "Share channel" → copy channel ID, then add a
// `youtubeFeedUrl("UC...")` entry.
export const SOURCES: Source[] = [
  // OpenAI
  { id: "openai-blog", entityId: "openai", type: "rss", url: "https://openai.com/blog/rss.xml", label: "OpenAI Blog" },
  { id: "openai-youtube", entityId: "openai", type: "youtube", url: youtubeFeedUrl("UCXZCJLdBC09xxGZ6gcdrc6A"), label: "OpenAI YouTube" },
  { id: "openai-github", entityId: "openai", type: "github", url: githubReleasesUrl("openai", "openai-python"), label: "openai/openai-python releases" },

  // Anthropic
  { id: "anthropic-blog", entityId: "anthropic", type: "rss", url: "https://www.anthropic.com/rss.xml", label: "Anthropic News" },
  { id: "anthropic-github", entityId: "anthropic", type: "github", url: githubReleasesUrl("anthropics", "anthropic-sdk-python"), label: "anthropics/anthropic-sdk-python releases" },

  // Google AI
  { id: "google-ai-blog", entityId: "google-ai", type: "rss", url: "https://blog.google/technology/ai/rss/", label: "Google AI Blog" },
  { id: "google-github", entityId: "google-ai", type: "github", url: githubReleasesUrl("google-deepmind", "gemma"), label: "google-deepmind/gemma releases" },

  // Meta AI
  { id: "meta-ai-blog", entityId: "meta-ai", type: "rss", url: "https://ai.meta.com/blog/rss/", label: "Meta AI Blog" },
  { id: "meta-github", entityId: "meta-ai", type: "github", url: githubReleasesUrl("facebookresearch", "llama"), label: "facebookresearch/llama releases" },

  // xAI — no confirmed public RSS/GitHub yet; monitored via general tech feeds until a source is added.

  // Microsoft
  { id: "microsoft-blog", entityId: "microsoft", type: "rss", url: "https://blogs.microsoft.com/feed/", label: "Official Microsoft Blog" },

  // Amazon
  { id: "amazon-news", entityId: "amazon", type: "rss", url: "https://www.aboutamazon.com/news/rss", label: "About Amazon News" },

  // Stripe
  { id: "stripe-blog", entityId: "stripe", type: "rss", url: "https://stripe.com/blog/feed.rss", label: "Stripe Blog" },

  // Y Combinator
  { id: "yc-blog", entityId: "yc", type: "rss", url: "https://www.ycombinator.com/blog/rss", label: "YC Blog" },

  // Techstars — no confirmed public RSS yet.

  // a16z
  { id: "a16z-blog", entityId: "a16z", type: "rss", url: "https://a16z.com/feed/", label: "a16z" },

  // Sequoia / Benchmark — no confirmed public RSS yet; add if/when found.

  // Product Hunt
  { id: "product-hunt-feed", entityId: "product-hunt", type: "rss", url: "https://www.producthunt.com/feed", label: "Product Hunt" },

  // Hugging Face
  { id: "hf-blog", entityId: "hugging-face", type: "rss", url: "https://huggingface.co/blog/feed.xml", label: "Hugging Face Blog" },
  { id: "hf-github", entityId: "hugging-face", type: "github", url: githubReleasesUrl("huggingface", "transformers"), label: "huggingface/transformers releases" },

  // African tech ecosystem
  { id: "techcabal", entityId: "african-tech", type: "rss", url: "https://techcabal.com/feed/", label: "TechCabal" },
  { id: "techpoint-africa", entityId: "african-tech", type: "rss", url: "https://techpoint.africa/feed/", label: "Techpoint Africa" },

  // General tech/AI coverage — not tied to a single entity, used for narrative
  // clustering and the general signal feed.
  { id: "techcrunch", entityId: "general", type: "rss", url: "https://techcrunch.com/feed/", label: "TechCrunch" },
  { id: "techcrunch-ai", entityId: "general", type: "rss", url: "https://techcrunch.com/category/artificial-intelligence/feed/", label: "TechCrunch AI" },
  { id: "theverge", entityId: "general", type: "rss", url: "https://www.theverge.com/rss/index.xml", label: "The Verge" },
  { id: "technologyreview", entityId: "general", type: "rss", url: "https://www.technologyreview.com/feed/", label: "MIT Technology Review" },
  { id: "stratechery", entityId: "general", type: "rss", url: "https://stratechery.com/feed/", label: "Stratechery" }
];

export function sourcesForEntity(entityId: string) {
  return SOURCES.filter((s) => s.entityId === entityId);
}
