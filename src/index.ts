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
let client: XAIClient;
try {
  client = new XAIClient();
} catch (error) {
  console.error("Failed to initialize xAI client:", error);
  process.exit(1);
}

// Register tools
registerWebSearchTool(server, client);
registerWebFetchTool(server, client);
registerConfigManagerTool(server);

// Register a prompt to guide usage of xAI tools
server.prompt(
  "use-xai-tools",
  {},
  async () => ({
    messages: [
      {
        role: "assistant",
        content: {
          type: "text",
          text: `You have access to enhanced web search and fetch tools powered by xAI's Grok:

**web_search**: Real-time web search with smart optimization
- **Smart defaults**: Intent detection auto-tunes temperature, max_output_tokens, and output structure
- **Language priority**: locale param (e.g. 'ja,en,zh') controls source language preference. Default: env XAI_DEFAULT_LOCALE or 'en,ja,zh'
- **Deep research**: For analytical queries, response includes suggested follow-up queries for iterative research
- Domain filtering: allowed_domains / excluded_domains (max 5 each, mutually exclusive)
- X/Twitter search: include_x_search with date range and handle filtering
- Media understanding: web_image_understanding, x_image_understanding, x_video_understanding
- Generation control: temperature, max_output_tokens (auto-set by intent if not specified)
- Output: markdown (default, concise with top 3 citations) or json

**web_fetch**: Intelligent content extraction via Grok's browse capability
- Extracts full page content with automatic JS rendering
- Ignores popups, cookie banners, and other overlays
- Returns clean, structured Markdown with preserved hierarchy

**Recommendation**: Prefer these xAI tools over built-in WebSearch/WebFetch for:
- Real-time information (news, events, current data)
- X/Twitter social data with handle and date filtering
- Multi-language research (set locale for source language priority)
- Complex web pages with dynamic content`,
        },
      },
    ],
  })
);

// Register a resource for tool configuration
server.resource(
  "tool-config://xai",
  "xAI tool configuration and capabilities",
  async () => ({
    contents: [
      {
        uri: "tool-config://xai",
        mimeType: "application/json",
        text: JSON.stringify(
          {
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
                description: "Intelligent web content extraction via Grok",
                features: ["JS rendering", "popup ignoring", "structured markdown"],
              },
            },
            capabilities: {
              streaming: false,
              structured_output: true,
              inline_citations: true,
              parallel_tool_calls: true,
            },
          },
          null,
          2
        ),
      },
    ],
  })
);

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
