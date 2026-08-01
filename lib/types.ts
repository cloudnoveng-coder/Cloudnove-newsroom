export type Keyword = {
  id: string;
  term: string;
  category: string | null;
  created_at: string;
  active: boolean;
};

export type Signal = {
  id: string;
  entity_id: string | null;
  source_id: string | null;
  source_type: "rss" | "youtube" | "github" | null;
  source_label: string | null;
  title: string;
  url: string;
  published_at: string | null;
  raw_snippet: string | null;
  score: number | null;
  created_at: string;
};

export type ContentItem = {
  id: string;
  signal_id: string | null;
  entity_id: string | null;
  title: string;
  summary: string;
  why_it_matters: string;
  startup_impact: string;
  cloudnove_angle: string;
  x_post: string;
  thread_outline: string;
  linkedin_post: string;
  instagram_caption: string;
  newsletter_draft: string;
  source_urls: string[];
  created_at: string;
};

export type SourceHealthRow = {
  source_id: string;
  ok: boolean;
  item_count: number;
  error: string | null;
  checked_at: string;
};

export type SearchResult = {
  keyword: string;
  topStories: { title: string; url: string; source: string; publishedAt: string | null; snippet: string }[];
  aiSummary: string;
  marketImpact: string;
  founderInsight: string;
  contentDrafts: {
    xThread: string;
    linkedinPost: string;
    newsletterParagraph: string;
  };
};
