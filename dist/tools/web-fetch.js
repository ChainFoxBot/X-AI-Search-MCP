import { HTMLParser } from "../utils/html-parser.js";
import { WebFetchInputSchema } from "../schemas/index.js";
export function registerWebFetchTool(server, client) {
    server.tool("web_fetch", WebFetchInputSchema.shape, async (params) => {
        try {
            // Strategy 1: Try HTTP fetch first (unless force_vision is true)
            if (!params.force_vision) {
                try {
                    const response = await fetch(params.url, {
                        headers: {
                            "User-Agent": "Mozilla/5.0 (compatible; xAI-MCP/1.0)",
                        },
                        signal: AbortSignal.timeout(params.timeout || 30000),
                    });
                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                    }
                    const html = await response.text();
                    const baseUrl = params.url;
                    // Check if content looks like a dynamic page
                    const isDynamicPage = detectDynamicPage(html);
                    if (isDynamicPage && !params.force_vision) {
                        // Content appears to be dynamically rendered, try Vision API
                        console.error("Dynamic page detected, falling back to Vision API");
                        return await fetchWithVision(client, params, html);
                    }
                    // Parse and format content
                    return formatFetchResponse(html, baseUrl, params);
                }
                catch (httpError) {
                    // If HTTP fetch fails and it might be a dynamic page, try Vision
                    const errorMsg = httpError instanceof Error ? httpError.message : String(httpError);
                    if (errorMsg.includes("timeout") || errorMsg.includes("403") || errorMsg.includes("404")) {
                        // For these errors, Vision API won't help
                        throw httpError;
                    }
                    // Try Vision API as fallback
                    console.error("HTTP fetch failed, trying Vision API:", errorMsg);
                    return await fetchWithVision(client, params);
                }
            }
            // Strategy 2: Use Vision API directly
            return await fetchWithVision(client, params);
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify({ error: errorMessage }, null, 2),
                    },
                ],
                isError: true,
            };
        }
    });
}
function detectDynamicPage(html) {
    const indicators = [
        /<script[^>]*src=["'].*?(react|vue|angular|ember|backbone)/i,
        /<div\s+id=["']root["']/i,
        /<div\s+id=["']app["']/i,
        /data-reactroot/,
        /ng-version=/,
        /v-cloak/,
        /__NEXT_DATA__/,
        /window\.__INITIAL_STATE__/,
    ];
    // Check if there's minimal visible content but lots of scripts
    const bodyContent = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    if (bodyContent) {
        const body = bodyContent[1];
        const visibleText = body.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, "").trim();
        const scriptCount = (body.match(/<script/gi) || []).length;
        // If very little visible text but many scripts, likely dynamic
        if (visibleText.length < 200 && scriptCount > 5) {
            return true;
        }
    }
    return indicators.some((pattern) => pattern.test(html));
}
async function fetchWithVision(client, params, fallbackHtml) {
    // Note: In a real implementation, you would need to:
    // 1. Use Playwright/Puppeteer to take a screenshot
    // 2. Upload to a temporary URL or convert to base64
    // 3. Pass to Vision API
    // For now, we'll use the xAI Vision API with URL if available
    // (This requires the URL to be publicly accessible)
    try {
        const visionText = await client.visionFetch({
            imageUrl: params.url, // This would be the screenshot URL in production
            url: params.url,
        });
        if (params.structured) {
            // Try to extract structured data from Vision output
            const structuredOutput = {
                title: extractTitle(visionText) || params.url,
                main_content: visionText,
                summary: visionText.substring(0, 500),
                metadata: {},
            };
            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(structuredOutput, null, 2),
                    },
                ],
            };
        }
        return {
            content: [
                {
                    type: "text",
                    text: visionText,
                },
            ],
        };
    }
    catch (visionError) {
        // If Vision also fails, return fallback HTML if available
        if (fallbackHtml) {
            return formatFetchResponse(fallbackHtml, params.url, params);
        }
        throw visionError;
    }
}
function formatFetchResponse(html, baseUrl, params) {
    if (params.format === "text") {
        const mainContent = HTMLParser.extractMainContent(html);
        const text = mainContent.replace(/<[^>]+>/g, "").trim();
        return {
            content: [{ type: "text", text }],
        };
    }
    if (params.format === "json" && params.structured) {
        const structuredOutput = {
            title: HTMLParser.extractMetadata(html).title || baseUrl,
            main_content: HTMLParser.toMarkdown(HTMLParser.extractMainContent(html), baseUrl),
            links: HTMLParser.extractLinks(html, baseUrl).slice(0, 20),
            images: HTMLParser.extractImages(html, baseUrl).slice(0, 10),
            metadata: HTMLParser.extractMetadata(html),
        };
        return {
            content: [{ type: "text", text: JSON.stringify(structuredOutput, null, 2) }],
        };
    }
    // Markdown format (default)
    const mainContent = HTMLParser.extractMainContent(html);
    const markdown = HTMLParser.toMarkdown(mainContent, baseUrl);
    return {
        content: [{ type: "text", text: markdown }],
    };
}
function extractTitle(text) {
    const titleMatch = text.match(/^#\s+(.+)$/m) || text.match(/Title:\s*(.+)$/im);
    return titleMatch ? titleMatch[1].trim() : null;
}
//# sourceMappingURL=web-fetch.js.map