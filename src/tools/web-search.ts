import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { XAIClient } from "../utils/xai-client.js";
import { WebSearchInputSchema } from "../schemas/index.js";
import type { WebSearchInput } from "../schemas/index.js";
import { optimizeParams } from "../utils/query-optimizer.js";

const MAX_DISPLAY_CITATIONS = 3;

export function registerWebSearchTool(server: McpServer, client: XAIClient) {
  server.tool(
    "web_search",
    WebSearchInputSchema.shape,
    async (params: WebSearchInput) => {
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

        // Optimize query parameters
        const optimized = optimizeParams(params.query, {
          locale: params.locale,
          temperature: params.temperature,
          max_output_tokens: params.max_output_tokens,
          allowed_domains: params.allowed_domains,
        });

        // Merge excluded domains: optimizer + user (respect 5 limit)
        const finalExcludedDomains =
          params.allowed_domains
            ? undefined
            : optimized.excludedDomains.length > 0
              ? optimized.excludedDomains
              : params.excluded_domains;

        // Debug logging (when XAI_DEBUG=true)
        const isDebug = !!process.env.XAI_DEBUG && process.env.XAI_DEBUG !== "false" && process.env.XAI_DEBUG !== "0";
        if (isDebug) {
          const debugInfo = {
            query: params.query,
            optimized: {
              systemPrompt: optimized.systemPrompt,
              temperature: optimized.temperature,
              maxOutputTokens: optimized.maxOutputTokens,
              excludedDomains: optimized.excludedDomains,
              suggestSubQueries: optimized.suggestSubQueries,
            },
            final: {
              systemPrompt: optimized.systemPrompt.substring(0, 100) + "...",
              temperature: params.temperature ?? optimized.temperature,
              maxOutputTokens: params.max_output_tokens ?? optimized.maxOutputTokens,
              allowedDomains: params.allowed_domains,
              excludedDomains: finalExcludedDomains,
              includeXSearch: params.include_x_search,
            },
            userParams: {
              locale: params.locale,
              temperature: params.temperature,
              max_output_tokens: params.max_output_tokens,
            },
          };
          console.error("[DEBUG web_search]", JSON.stringify(debugInfo, null, 2));
        }

        // Call xAI API with optimized params
        // User-provided params take precedence over optimizer
        const result = await client.webSearch({
          query: params.query,
          systemPrompt: optimized.systemPrompt,
          allowedDomains: params.allowed_domains,
          excludedDomains: finalExcludedDomains,
          includeXSearch: params.include_x_search,
          temperature: params.temperature ?? optimized.temperature,
          maxOutputTokens: params.max_output_tokens ?? optimized.maxOutputTokens,
          toolChoice: optimized.toolChoice,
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
                type: "text" as const,
                text: JSON.stringify(result),
              },
            ],
          };
        }

        // Markdown format (default) - streamlined
        let markdown = result.text + "\n\n";

        // Top citations only
        if (result.citations.length > 0) {
          const topCites = result.citations.slice(0, MAX_DISPLAY_CITATIONS);
          const citeLinks = topCites.map(
            (cite, i) => `[${cite.title || `Source ${i + 1}`}](${cite.url})`
          );
          markdown += "---\n**Sources**: " + citeLinks.join(" | ") + "\n";
        }

        return {
          content: [
            {
              type: "text" as const,
              text: markdown,
            },
          ],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: "text" as const,
              text: `Error performing web search: ${errorMessage}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
