import { z } from "zod";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
const ConfigManagerInputSchema = z.object({
    action: z.enum(["status", "enable_xai", "disable_xai", "enable_builtin", "disable_builtin"]).describe("Action to perform: status (show current config), enable_xai (use xAI tools), disable_xai (remove xAI from allow list), enable_builtin (enable WebSearch), disable_builtin (disable WebSearch)"),
    scope: z.enum(["user", "project"]).optional().default("user").describe("Config scope: user (~/.claude/settings.json) or project (.claude/settings.json)"),
});
const XAI_TOOLS = ["mcp__xai__web_search", "mcp__xai__web_fetch"];
const BUILTIN_SEARCH = "WebSearch";
function getSettingsPath(scope) {
    if (scope === "user") {
        return path.join(os.homedir(), ".claude", "settings.json");
    }
    return path.join(process.cwd(), ".claude", "settings.json");
}
function readSettings(filePath) {
    try {
        if (!fs.existsSync(filePath)) {
            return {};
        }
        const content = fs.readFileSync(filePath, "utf-8");
        return JSON.parse(content);
    }
    catch (error) {
        return {};
    }
}
function writeSettings(filePath, settings) {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(settings, null, 2), "utf-8");
}
function getStatusText(settings) {
    const allow = settings.permissions?.allow || [];
    const deny = settings.permissions?.deny || [];
    const xaiEnabled = XAI_TOOLS.some(tool => allow.includes(tool));
    const builtinDisabled = deny.includes(BUILTIN_SEARCH);
    const builtinAllowed = allow.includes(BUILTIN_SEARCH);
    let status = "## Current Web Search Configuration\n\n";
    status += `| Feature | Status |\n`;
    status += `|---------|--------|\n`;
    status += `| Built-in WebSearch | ${builtinDisabled ? "❌ Disabled" : builtinAllowed ? "✅ Enabled (explicitly allowed)" : "⚠️ Enabled (default)"} |\n`;
    status += `| xAI Web Search (mcp__xai__web_search) | ${allow.includes(XAI_TOOLS[0]) ? "✅ Allowed" : "⚠️ Not in allow list"} |\n`;
    status += `| xAI Web Fetch (mcp__xai__web_fetch) | ${allow.includes(XAI_TOOLS[1]) ? "✅ Allowed" : "⚠️ Not in allow list"} |\n`;
    status += "\n### Recommendation\n";
    if (xaiEnabled && builtinDisabled) {
        status += "✅ **Optimal**: xAI tools are enabled and built-in WebSearch is disabled.\n";
    }
    else if (xaiEnabled && !builtinDisabled) {
        status += "⚠️ Both xAI and built-in WebSearch are available. Consider disabling built-in WebSearch to avoid confusion.\n";
    }
    else if (!xaiEnabled && builtinDisabled) {
        status += "❌ Built-in WebSearch is disabled but xAI tools are not allowed. You may have no web search capability!\n";
    }
    else {
        status += "ℹ️ Using default configuration. xAI tools may still be used, but built-in WebSearch takes precedence.\n";
    }
    return status;
}
export function registerConfigManagerTool(server) {
    server.tool("config_manager", "Manage Claude Code web search configuration", ConfigManagerInputSchema.shape, async (params) => {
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
                        if (!settings.permissions.allow.includes(tool)) {
                            settings.permissions.allow.push(tool);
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
                    settings.permissions.allow = settings.permissions.allow.filter(tool => !XAI_TOOLS.includes(tool));
                    writeSettings(filePath, settings);
                    message = `✅ **xAI tools removed** from allow list in \`${filePath}\`\n\n`;
                    message += `Removed:\n`;
                    for (const tool of XAI_TOOLS) {
                        message += `- ${tool}\n`;
                    }
                    break;
                case "enable_builtin":
                    // Remove WebSearch from deny list, add to allow list
                    settings.permissions.deny = settings.permissions.deny.filter(item => item !== BUILTIN_SEARCH);
                    if (!settings.permissions.allow.includes(BUILTIN_SEARCH)) {
                        settings.permissions.allow.push(BUILTIN_SEARCH);
                    }
                    writeSettings(filePath, settings);
                    message = `✅ **Built-in WebSearch enabled** in \`${filePath}\`\n\n`;
                    message += getStatusText(settings);
                    break;
                case "disable_builtin":
                    // Add WebSearch to deny list, remove from allow list
                    if (!settings.permissions.deny.includes(BUILTIN_SEARCH)) {
                        settings.permissions.deny.push(BUILTIN_SEARCH);
                    }
                    settings.permissions.allow = settings.permissions.allow.filter(item => item !== BUILTIN_SEARCH);
                    writeSettings(filePath, settings);
                    message = `✅ **Built-in WebSearch disabled** in \`${filePath}\`\n\n`;
                    message += `WebSearch added to deny list.\n\n`;
                    message += getStatusText(settings);
                    message += `\n\n**Note**: You may need to restart Claude Code for changes to take effect.`;
                    break;
            }
            return {
                content: [
                    {
                        type: "text",
                        text: message,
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
                        text: `Error managing config: ${errorMessage}`,
                    },
                ],
                isError: true,
            };
        }
    });
}
//# sourceMappingURL=config-manager.js.map