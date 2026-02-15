import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { XAIClient } from "../utils/xai-client.js";
import { WebFetchInputSchema } from "../schemas/index.js";
import type { WebFetchInput } from "../schemas/index.js";

export function registerWebFetchTool(server: McpServer, client: XAIClient) {
  server.tool(
    "web_fetch",
    WebFetchInputSchema.shape,
    async (params: WebFetchInput) => {
      try {
        if (!params.url.startsWith("http://") && !params.url.startsWith("https://")) {
          return {
            content: [{ type: "text", text: "Error: Invalid URL" }],
            isError: true,
          };
        }

        const markdownContent = await client.webFetch(params.url);

        return {
          content: [{ type: "text", text: markdownContent }],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Error during fetch: ${errorMessage}` }],
          isError: true,
        };
      }
    }
  );
}
