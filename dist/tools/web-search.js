import { WebSearchInputSchema } from "../schemas/index.js";
export function registerWebSearchTool(server, client) {
    server.tool("web_search", WebSearchInputSchema.shape, async (params) => {
        try {
            // Validate domain limits
            if (params.allowed_domains && params.allowed_domains.length > 5) {
                throw new Error("Maximum 5 allowed domains supported");
            }
            if (params.excluded_domains && params.excluded_domains.length > 5) {
                throw new Error("Maximum 5 excluded domains supported");
            }
            if (params.allowed_domains && params.excluded_domains) {
                throw new Error("Cannot use allowed_domains and excluded_domains together");
            }
            // Validate X handle limits
            if (params.x_allowed_handles && params.x_allowed_handles.length > 10) {
                throw new Error("Maximum 10 allowed X handles supported");
            }
            if (params.x_excluded_handles && params.x_excluded_handles.length > 10) {
                throw new Error("Maximum 10 excluded X handles supported");
            }
            if (params.x_allowed_handles && params.x_excluded_handles) {
                throw new Error("Cannot use x_allowed_handles and x_excluded_handles together");
            }
            // Call xAI API
            const result = await client.webSearch({
                query: params.query,
                allowedDomains: params.allowed_domains,
                excludedDomains: params.excluded_domains,
                includeXSearch: params.include_x_search,
                temperature: params.temperature,
                maxOutputTokens: params.max_output_tokens,
                xFromDate: params.x_from_date,
                xToDate: params.x_to_date,
                xAllowedHandles: params.x_allowed_handles,
                xExcludedHandles: params.x_excluded_handles,
                webImageUnderstanding: params.web_image_understanding,
                xImageUnderstanding: params.x_image_understanding,
                xVideoUnderstanding: params.x_video_understanding,
            });
            // JSON format
            if (params.return_format === "json") {
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(result, null, 2),
                        },
                    ],
                };
            }
            // Markdown format (default)
            let markdown = `# Search Results for "${params.query}"\n\n`;
            if (result.model)
                markdown += `**Model**: ${result.model}`;
            markdown += `\n`;
            markdown += `**Search Calls**: ${result.search_calls}`;
            if (result.usage)
                markdown += ` | **Tokens**: ${result.usage.total_tokens}`;
            markdown += `\n\n`;
            markdown += "---\n\n";
            // Main content from Grok
            markdown += result.text + "\n\n";
            // Citations section
            if (result.citations.length > 0) {
                markdown += "---\n\n## Sources\n\n";
                for (let i = 0; i < result.citations.length; i++) {
                    const cite = result.citations[i];
                    const title = cite.title || `Source ${i + 1}`;
                    markdown += `${i + 1}. [${title}](${cite.url})\n`;
                }
            }
            return {
                content: [
                    {
                        type: "text",
                        text: markdown,
                    },
                ],
            };
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            return {
                content: [
                    {
                        type: "text",
                        text: `Error performing web search: ${errorMessage}`,
                    },
                ],
                isError: true,
            };
        }
    });
}
//# sourceMappingURL=web-search.js.map