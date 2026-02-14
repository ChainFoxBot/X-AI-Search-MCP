import type { WebSearchOutput } from "../schemas/index.js";
export declare class XAIClient {
    private xai;
    private model;
    private defaultTemperature;
    private defaultMaxOutputTokens;
    constructor();
    webSearch(params: {
        query: string;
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
    }): Promise<WebSearchOutput>;
    visionFetch(params: {
        imageUrl: string;
        url: string;
    }): Promise<string>;
}
//# sourceMappingURL=xai-client.d.ts.map