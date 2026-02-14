import { createXai } from "@ai-sdk/xai";
import { webSearch, xSearch } from "@ai-sdk/xai";
import { generateText } from "ai";
const DEFAULT_MODEL = "grok-4-1-fast-non-reasoning";
export class XAIClient {
    xai;
    model;
    defaultTemperature;
    defaultMaxOutputTokens;
    constructor() {
        const apiKey = process.env.XAI_API_KEY || "";
        if (!apiKey)
            throw new Error("XAI_API_KEY environment variable is required");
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
    async webSearch(params) {
        // Build provider tools
        const webSearchToolConfig = {};
        if (params.allowedDomains?.length)
            webSearchToolConfig.allowedDomains = params.allowedDomains.slice(0, 5);
        if (params.excludedDomains?.length)
            webSearchToolConfig.excludedDomains = params.excludedDomains.slice(0, 5);
        if (params.webImageUnderstanding)
            webSearchToolConfig.enableImageUnderstanding = true;
        const tools = {
            web_search: webSearch(webSearchToolConfig),
        };
        if (params.includeXSearch) {
            const xSearchToolConfig = {};
            if (params.xFromDate)
                xSearchToolConfig.fromDate = params.xFromDate;
            if (params.xToDate)
                xSearchToolConfig.toDate = params.xToDate;
            if (params.xAllowedHandles?.length)
                xSearchToolConfig.allowedXHandles = params.xAllowedHandles.slice(0, 10);
            if (params.xExcludedHandles?.length)
                xSearchToolConfig.excludedXHandles = params.xExcludedHandles.slice(0, 10);
            if (params.xImageUnderstanding)
                xSearchToolConfig.enableImageUnderstanding = true;
            if (params.xVideoUnderstanding)
                xSearchToolConfig.enableVideoUnderstanding = true;
            tools.x_search = xSearch(xSearchToolConfig);
        }
        const maxTokens = params.maxOutputTokens ?? this.defaultMaxOutputTokens;
        const result = await generateText({
            model: this.xai.responses(this.model),
            prompt: params.query,
            tools,
            temperature: params.temperature ?? this.defaultTemperature,
            ...(maxTokens !== undefined && { maxOutputTokens: maxTokens }),
        });
        // Map SDK sources to Citation[]
        const citations = [];
        const seenUrls = new Set();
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
    async visionFetch(params) {
        const result = await generateText({
            model: this.xai(this.model),
            messages: [
                {
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: `Extract and summarize all text content from this webpage screenshot. Preserve the structure and important information. URL: ${params.url}`,
                        },
                        {
                            type: "image",
                            image: params.imageUrl,
                        },
                    ],
                },
            ],
            maxOutputTokens: 4000,
        });
        return result.text;
    }
}
//# sourceMappingURL=xai-client.js.map