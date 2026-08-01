import Parser from "rss-parser";

// Single shared parser instance. RSS, YouTube channel feeds, and GitHub
// releases.atom feeds are all valid Atom/RSS XML, so this one parser backs
// every connector in lib/connectors.ts.
export const feedParser = new Parser({
  timeout: 8000,
  headers: { "User-Agent": "CloudnoveIntelligence/1.0" }
});

export type ParsedFeedItem = {
  title: string | null;
  link: string | null;
  isoDate: string | null;
  pubDate: string | null;
  contentSnippet: string | null;
};

export async function parseFeed(url: string): Promise<ParsedFeedItem[]> {
  const feed = await feedParser.parseURL(url);
  return (feed.items ?? []).map((item) => ({
    title: item.title ?? null,
    link: item.link ?? null,
    isoDate: item.isoDate ?? null,
    pubDate: item.pubDate ?? null,
    contentSnippet: item.contentSnippet ?? null
  }));
}
