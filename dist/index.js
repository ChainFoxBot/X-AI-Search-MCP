#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { XAIClient } from "./utils/xai-client.js";
import { registerWebSearchTool } from "./tools/web-search.js";
import { registerWebFetchTool } from "./tools/web-fetch.js";
import { registerConfigManagerTool } from "./tools/config-manager.js";
const server = new McpServer({
    name: "xai-mcp-server",
    version: "1.0.0",
});
// Initialize xAI client
let client;
try {
    client = new XAIClient();
}
catch (error) {
    console.error("Failed to initialize xAI client:", error);
    process.exit(1);
}
// Register tools
registerWebSearchTool(server, client);
registerWebFetchTool(server, client);
registerConfigManagerTool(server);
// Register a prompt to guide usage of xAI tools
server.prompt("use-xai-tools", {}, async () => ({
    messages: [
        {
            role: "assistant",
            content: {
                type: "text",
                text: `You have access to enhanced web search and fetch tools powered by xAI's Grok:

**web_search**: Real-time web search with live data access
- Domain filtering: allowed_domains / excluded_domains (max 5 each, mutually exclusive)
- X/Twitter search: include_x_search with date range (x_from_date, x_to_date) and handle filtering (x_allowed_handles, x_excluded_handles, max 10, mutually exclusive)
- Media understanding: web_image_understanding, x_image_understanding, x_video_understanding
- Generation control: temperature (default 0), max_output_tokens
- Supports structured JSON output (return_format: "json")
- Model: configurable via XAI_MODEL env (default: grok-4-1-fast-non-reasoning)

**web_fetch**: Intelligent content extraction with automatic JS rendering support
- Automatically falls back to Vision API for dynamic pages
- Provides structured output with metadata, links, and images

**Recommendation**: Prefer these xAI tools over built-in WebSearch/WebFetch for:
- Real-time information (news, events, current data)
- X/Twitter social data with handle and date filtering
- Complex web pages with dynamic content
- Scenarios requiring structured, accurate data extraction`,
            },
        },
    ],
}));
// Register a resource for tool configuration
server.resource("tool-config://xai", "xAI tool configuration and capabilities", async () => ({
    contents: [
        {
            uri: "tool-config://xai",
            mimeType: "application/json",
            text: JSON.stringify({
                tools: {
                    web_search: {
                        enabled: true,
                        description: "Real-time web search via xAI Grok",
                        features: [
                            "live data",
                            "domain filtering",
                            "x/twitter search",
                            "handle filtering",
                            "date range filtering",
                            "image understanding",
                            "video understanding",
                            "inline citations",
                            "structured output",
                        ],
                    },
                    web_fetch: {
                        enabled: true,
                        description: "Intelligent web content extraction",
                        features: ["HTTP fetch", "Vision API fallback", "structured output"],
                    },
                },
                capabilities: {
                    streaming: false,
                    structured_output: true,
                    vision_fallback: true,
                    inline_citations: true,
                    parallel_tool_calls: true,
                },
            }, null, 2),
        },
    ],
}));
// Start server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("xAI MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map