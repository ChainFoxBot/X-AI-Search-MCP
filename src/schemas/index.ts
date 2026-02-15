import { z } from "zod";

// Web Search Schemas
export const WebSearchInputSchema = z.object({
  query: z.string().describe("Search query string"),
  allowed_domains: z.array(z.string()).optional().describe("Only search these domains (max 5)"),
  excluded_domains: z.array(z.string()).optional().describe("Exclude these domains from search (max 5)"),
  include_x_search: z.boolean().optional().default(false).describe("Also search X/Twitter posts for real-time social data"),
  return_format: z.enum(["markdown", "json"]).optional().default("markdown").describe("Output format"),

  // Generation parameters
  temperature: z.number().min(0).max(2).optional().describe("Controls randomness (0=deterministic, 2=creative). Default: 0 (env XAI_SEARCH_TEMPERATURE)"),
  max_output_tokens: z.number().min(1).optional().describe("Maximum number of tokens in the response (env XAI_MAX_OUTPUT_TOKENS)"),

  // X Search filtering
  x_from_date: z.string().optional().describe("X search start date in YYYY-MM-DD format"),
  x_to_date: z.string().optional().describe("X search end date in YYYY-MM-DD format"),
  x_allowed_handles: z.array(z.string()).optional().describe("Only search posts from these X handles (max 10)"),
  x_excluded_handles: z.array(z.string()).optional().describe("Exclude posts from these X handles (max 10)"),

  // Language priority
  locale: z.string().optional().describe("Language priority for sources, comma-separated. E.g. 'ja,en,zh' prioritizes Japanese first. Default: env XAI_DEFAULT_LOCALE or 'en,ja,zh'. Supported: en, ja, zh"),

  // Media understanding
  web_image_understanding: z.boolean().optional().default(false).describe("Enable image analysis during web search"),
  x_image_understanding: z.boolean().optional().default(false).describe("Enable image analysis in X posts"),
  x_video_understanding: z.boolean().optional().default(false).describe("Enable video analysis in X posts"),
});

// Web Fetch Schemas
export const WebFetchInputSchema = z.object({
  url: z.string().url().describe("URL to fetch content from"),
});

export type WebSearchInput = z.infer<typeof WebSearchInputSchema>;
export type WebFetchInput = z.infer<typeof WebFetchInputSchema>;

export type Citation = {
  url: string;
  title?: string;
};

export type WebSearchOutput = {
  text: string;
  citations: Citation[];
  query: string;
  search_calls: number;
  model?: string;
  usage?: {
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
  };
};
