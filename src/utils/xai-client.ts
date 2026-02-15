import { createXai } from "@ai-sdk/xai";
import { webSearch, xSearch } from "@ai-sdk/xai";
import { generateText } from "ai";
import type { WebSearchOutput, Citation } from "../schemas/index.js";

const DEFAULT_MODEL = "grok-4-1-fast-non-reasoning";

const FETCH_SYSTEM_PROMPT = "You are a precise web scraping assistant. Always follow the user's exact instructions for tool usage.";

const FETCH_INSTRUCTIONS = `Act as an advanced web scraper focused on extracting the primary meaningful content of the page. Completely ignore and do not describe any modal dialogs, overlays, popups, or interstitials including but not limited to: cookie consent banners, GDPR/CCPA notices, age verification gates (18+ confirmation), newsletter/email subscription prompts, promotional/discount popups, advertisement banners, login walls, or seasonal/holiday overlays.

Focus exclusively on the main article/content area. Extract and preserve the full hierarchical structure:
- Main title and subtitle
- All headings (H1, H2, H3, etc.)
- Paragraphs
- Ordered and unordered lists
- Tables (convert to Markdown tables)
- Code blocks (if present)
- Images with meaningful alt text or captions (describe briefly if relevant)
- Links (preserve meaningful anchor text and URLs)

If the page has multiple sections or tabs, prioritize the primary visible content on initial load. Do not summarize—provide the complete cleaned text in well-structured Markdown format with proper headings, lists, tables, and formatting. If any content is dynamically loaded, attempt to capture the most complete version available.`;

export class XAIClient {
  private xai: ReturnType<typeof createXai>;
  private model: string;
  private defaultTemperature: number;
  private defaultMaxOutputTokens: number | undefined;

  constructor() {
    const apiKey = process.env.XAI_API_KEY || "";
    if (!apiKey) throw new Error("XAI_API_KEY environment variable is required");

    this.xai = createXai({
      apiKey,
      ...(process.env.XAI_BASE_URL && { baseURL: process.env.XAI_BASE_URL }),
    });

    this.model = process.env.XAI_MODEL || DEFAULT_MODEL;

    const envTemp = process.env.XAI_SEARCH_TEMPERATURE;
    this.defaultTemperature = envTemp !== undefined ? Number(envTemp) : 0;

    const envMaxTokens = process.env.XAI_MAX_OUTPUT_TOKENS;
    this.defaultMaxOutputTokens = envMaxTokens !== undefined ? Number(envMaxTokens) : undefined;
  }

  async webSearch(params: {
    query: string;
    systemPrompt?: string;
    allowedDomains?: string[];
    excludedDomains?: string[];
    includeXSearch?: boolean;
    temperature?: number;
    maxOutputTokens?: number;
    xFromDate?: string;
    xToDate?: string;
    xAllowedHandles?: string[];
    xExcludedHandles?: string[];
    webImageUnderstanding?: boolean;
    xImageUnderstanding?: boolean;
    xVideoUnderstanding?: boolean;
  }): Promise<WebSearchOutput> {

    // Build provider tools
    const webSearchToolConfig: Parameters<typeof webSearch>[0] = {};
    if (params.allowedDomains?.length) webSearchToolConfig.allowedDomains = params.allowedDomains.slice(0, 5);
    if (params.excludedDomains?.length) webSearchToolConfig.excludedDomains = params.excludedDomains.slice(0, 5);
    if (params.webImageUnderstanding) webSearchToolConfig.enableImageUnderstanding = true;

    const tools: Record<string, ReturnType<typeof webSearch | typeof xSearch>> = {
      web_search: webSearch(webSearchToolConfig),
    };

    if (params.includeXSearch) {
      const xSearchToolConfig: Parameters<typeof xSearch>[0] = {};
      if (params.xFromDate) xSearchToolConfig.fromDate = params.xFromDate;
      if (params.xToDate) xSearchToolConfig.toDate = params.xToDate;
      if (params.xAllowedHandles?.length) xSearchToolConfig.allowedXHandles = params.xAllowedHandles.slice(0, 10);
      if (params.xExcludedHandles?.length) xSearchToolConfig.excludedXHandles = params.xExcludedHandles.slice(0, 10);
      if (params.xImageUnderstanding) xSearchToolConfig.enableImageUnderstanding = true;
      if (params.xVideoUnderstanding) xSearchToolConfig.enableVideoUnderstanding = true;
      tools.x_search = xSearch(xSearchToolConfig);
    }

    const maxTokens = params.maxOutputTokens ?? this.defaultMaxOutputTokens;

    const result = await generateText({
      model: this.xai.responses(this.model),
      ...(params.systemPrompt && { system: params.systemPrompt }),
      prompt: params.query,
      tools,
      temperature: params.temperature ?? this.defaultTemperature,
      ...(maxTokens !== undefined && { maxOutputTokens: maxTokens }),
    });

    // Map SDK sources to Citation[]
    const citations: Citation[] = [];
    const seenUrls = new Set<string>();
    for (const source of result.sources) {
      if (source.sourceType === "url" && !seenUrls.has(source.url)) {
        seenUrls.add(source.url);
        citations.push({
          url: source.url,
          title: source.title,
        });
      }
    }

    return {
      text: result.text,
      citations,
      query: params.query,
      search_calls: citations.length,
      model: this.model,
      usage: result.usage ? {
        input_tokens: result.usage.inputTokens ?? 0,
        output_tokens: result.usage.outputTokens ?? 0,
        total_tokens: (result.usage.inputTokens ?? 0) + (result.usage.outputTokens ?? 0),
      } : undefined,
    };
  }

  async webFetch(url: string): Promise<string> {
    const userPrompt = `请使用你的 browse_page 工具访问以下网页：${url}

在调用 browse_page 的 instructions 参数中，使用以下精确指令（请完整复制，不要修改）：

"${FETCH_INSTRUCTIONS}"

请严格按照以上 instructions 执行抓取，然后直接输出整理好的 Markdown 内容，不要添加额外解释、总结或前言后语。`;

    console.error("[webFetch] Starting request for URL:", url);

    const result = await generateText({
      model: this.xai.responses(this.model),
      system: FETCH_SYSTEM_PROMPT,
      prompt: userPrompt,
      temperature: 0,
      maxOutputTokens: 4096,
    });

    console.error("[webFetch] Full result:", JSON.stringify(result, null, 2));
    console.error("[webFetch] result.text:", result.text);
    console.error("[webFetch] result.text length:", result.text?.length);

    return result.text || "Error: No content returned";
  }
}
