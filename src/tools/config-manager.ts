import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { listPromptEnvVars } from "../utils/prompt-config.js";

const ConfigManagerInputSchema = z.object({
  action: z.enum(["status", "enable_xai", "disable_xai", "enable_builtin", "disable_builtin", "view_prompts"]).describe(
    "Action to perform: status (show current config), enable_xai (allow xAI tools), disable_xai (remove xAI from allow list), enable_builtin (enable WebSearch/WebFetch), disable_builtin (disable WebSearch/WebFetch), view_prompts (show prompt configurations)"
  ),
  scope: z.enum(["user", "project"]).optional().default("user").describe(
    "Config scope: user (~/.claude/settings.json) or project (.claude/settings.json)"
  ),
});

type ConfigManagerInput = z.infer<typeof ConfigManagerInputSchema>;

type ClaudeSettings = {
  permissions?: {
    allow?: string[];
    deny?: string[];
    defaultMode?: string;
  };
  [key: string]: unknown;
};

const XAI_TOOLS = ["mcp__xai__web_search", "mcp__xai__web_fetch"];
const BUILTIN_TOOLS = ["WebSearch", "WebFetch"];

function getSettingsPath(scope: "user" | "project"): string {
  if (scope === "user") {
    return path.join(os.homedir(), ".claude", "settings.json");
  }
  return path.join(process.cwd(), ".claude", "settings.json");
}

function readSettings(filePath: string): ClaudeSettings {
  try {
    if (!fs.existsSync(filePath)) {
      return {};
    }
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    return {};
  }
}

function writeSettings(filePath: string, settings: ClaudeSettings): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, JSON.stringify(settings, null, 2), "utf-8");
}

function getStatusText(settings: ClaudeSettings): string {
  const allow = settings.permissions?.allow || [];
  const deny = settings.permissions?.deny || [];

  const xaiEnabled = XAI_TOOLS.some(tool => allow.includes(tool));
  const builtinDisabled = BUILTIN_TOOLS.some(tool => deny.includes(tool));
  const builtinAllDisabled = BUILTIN_TOOLS.every(tool => deny.includes(tool));

  let status = "## Current Web Search/Fetch Configuration\n\n";

  status += `| Feature | Status |\n`;
  status += `|---------|--------|\n`;
  status += `| Built-in WebSearch | ${deny.includes("WebSearch") ? "❌ Disabled" : "⚠️ Enabled"} |\n`;
  status += `| Built-in WebFetch | ${deny.includes("WebFetch") ? "❌ Disabled" : "⚠️ Enabled"} |\n`;
  status += `| xAI Web Search | ${allow.includes(XAI_TOOLS[0]) ? "✅ Allowed" : "⚠️ Not in allow list"} |\n`;
  status += `| xAI Web Fetch | ${allow.includes(XAI_TOOLS[1]) ? "✅ Allowed" : "⚠️ Not in allow list"} |\n`;

  status += "\n### Recommendation\n";
  if (xaiEnabled && builtinAllDisabled) {
    status += "✅ **Optimal**: xAI tools are enabled and built-in tools are disabled.\n";
  } else if (xaiEnabled && !builtinAllDisabled) {
    status += "⚠️ Both xAI and built-in tools are available. Consider disabling built-in tools to avoid confusion.\n";
  } else if (!xaiEnabled && builtinDisabled) {
    status += "❌ Built-in tools are disabled but xAI tools are not allowed. You may have no web capability!\n";
  } else {
    status += "ℹ️ Using default configuration. xAI tools may still be used, but built-in tools take precedence.\n";
  }

  return status;
}

export function registerConfigManagerTool(server: McpServer) {
  server.tool(
    "config_manager",
    "Manage Claude Code web search configuration",
    ConfigManagerInputSchema.shape,
    async (params: ConfigManagerInput) => {
      try {
        const filePath = getSettingsPath(params.scope);
        const settings = readSettings(filePath);

        // Ensure permissions object exists
        if (!settings.permissions) {
          settings.permissions = {};
        }
        if (!settings.permissions.allow) {
          settings.permissions.allow = [];
        }
        if (!settings.permissions.deny) {
          settings.permissions.deny = [];
        }

        let message = "";

        switch (params.action) {
          case "status":
            message = getStatusText(settings);
            message += `\n\n**Config file**: \`${filePath}\``;
            break;

          case "enable_xai":
            // Add xAI tools to allow list
            for (const tool of XAI_TOOLS) {
              if (!settings.permissions.allow!.includes(tool)) {
                settings.permissions.allow!.push(tool);
              }
            }
            writeSettings(filePath, settings);
            message = `✅ **xAI tools enabled** in \`${filePath}\`\n\n`;
            message += `Added to allow list:\n`;
            for (const tool of XAI_TOOLS) {
              message += `- ${tool}\n`;
            }
            message += `\n${getStatusText(settings)}`;
            break;

          case "disable_xai":
            // Remove xAI tools from allow list
            settings.permissions.allow = settings.permissions.allow!.filter(
              tool => !XAI_TOOLS.includes(tool)
            );
            writeSettings(filePath, settings);
            message = `✅ **xAI tools removed** from allow list in \`${filePath}\`\n\n`;
            message += `Removed:\n`;
            for (const tool of XAI_TOOLS) {
              message += `- ${tool}\n`;
            }
            break;

          case "enable_builtin":
            // Remove WebSearch and WebFetch from deny list, add to allow list
            for (const tool of BUILTIN_TOOLS) {
              settings.permissions.deny = settings.permissions.deny!.filter(
                item => item !== tool
              );
              if (!settings.permissions.allow!.includes(tool)) {
                settings.permissions.allow!.push(tool);
              }
            }
            writeSettings(filePath, settings);
            message = `✅ **Built-in WebSearch and WebFetch enabled** in \`${filePath}\`\n\n`;
            message += getStatusText(settings);
            break;

          case "disable_builtin":
            // Add WebSearch and WebFetch to deny list, remove from allow list
            for (const tool of BUILTIN_TOOLS) {
              if (!settings.permissions.deny!.includes(tool)) {
                settings.permissions.deny!.push(tool);
              }
              settings.permissions.allow = settings.permissions.allow!.filter(
                item => item !== tool
              );
            }
            writeSettings(filePath, settings);
            message = `✅ **Built-in WebSearch and WebFetch disabled** in \`${filePath}\`\n\n`;
            message += `Added to deny list:\n`;
            for (const tool of BUILTIN_TOOLS) {
              message += `- ${tool}\n`;
            }
            message += `\n${getStatusText(settings)}`;
            message += `\n\n**Note**: You may need to restart Claude Code for changes to take effect.`;
            break;

          case "view_prompts":
            const promptConfig = listPromptEnvVars();
            message = "## Current Prompt Configurations\n\n";
            message += "Environment variables for prompt customization:\n\n";

            const envVarDescriptions: Record<string, string> = {
              XAI_PROMPT_BASE_SYSTEM: "Base system prompt for web search",
              XAI_PROMPT_INTENT_FACTUAL: "Instruction for factual queries",
              XAI_PROMPT_INTENT_ANALYTICAL: "Instruction for analytical queries",
              XAI_PROMPT_INTENT_NEWS: "Instruction for news queries",
              XAI_PROMPT_INTENT_SOCIAL: "Instruction for social queries",
              XAI_PROMPT_LOCALE_TEMPLATE: "Template for locale priority (use {priorities} placeholder)",
              XAI_PROMPT_SUBQUERY: "Sub-query suggestion format",
              XAI_PROMPT_FETCH_SYSTEM: "System prompt for web fetch",
              XAI_PROMPT_FETCH_INSTRUCTIONS: "Detailed fetch instructions",
            };

            for (const [key, value] of Object.entries(promptConfig)) {
              const desc = envVarDescriptions[key] || "Prompt configuration";
              message += `### ${key}\n`;
              message += `_${desc}_\n\n`;

              if (value) {
                message += "**Custom value:**\n```\n";
                message += value.length > 200 ? value.substring(0, 200) + "...\n(truncated)" : value;
                message += "\n```\n\n";
              } else {
                message += "**Status:** Using default value\n\n";
              }
            }

            message += "---\n\n";
            message += "### How to Customize\n\n";
            message += "Set these environment variables in your `.claude/settings.json`:\n\n";
            message += "```json\n";
            message += "{\n";
            message += '  "env": {\n';
            message += '    "XAI_PROMPT_INTENT_FACTUAL": "Your custom instruction..."\n';
            message += "  }\n";
            message += "}\n";
            message += "```\n\n";
            message += "Or set in your shell:\n\n";
            message += "```bash\n";
            message += "export XAI_PROMPT_INTENT_FACTUAL=\"Your custom instruction...\"\n";
            message += "```";
            break;
        }

        return {
          content: [
            {
              type: "text" as const,
              text: message,
            },
          ],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: "text" as const,
              text: `Error managing config: ${errorMessage}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
