# xAI MCP Server

MCP server integrating xAI's Grok API for enhanced web search and fetch capabilities.

## ✨ Features

- **🔍 web_search**: Real-time web search with Grok's search tools
- **📄 web_fetch**: Intelligent web content extraction (HTTP + Vision fallback)
- **⚙️ config_manager**: Toggle built-in WebSearch and xAI tools in Claude Code settings
- **📊 Structured outputs**: JSON schema validation for accurate results (98%+ accuracy)
- **🤖 Auto-fallback**: HTTP → Vision API for dynamic pages
- **🎯 Domain filtering**: Fine-grained search control
- **⚡ High performance**: <1s for static pages, automatic optimization

## 🚀 Quick Start

### 1. Configure & Test

```bash
# Run the quick start script
./quickstart.sh
```

This will:
- ✅ Create .env configuration
- ✅ Build the project
- ✅ Run basic tests

### 2. Validate Configuration

```bash
# Check configuration and test API connection
./check-config.sh
```

This validates:
- ✅ Environment variables are set correctly
- ✅ API key is valid
- ✅ Can connect to xAI API

### 3. Add to Claude Code

```bash
# After successful testing
claude-code add-mcp xai node $(pwd)/dist/index.js
```

## 📖 Documentation

- **[TESTING.md](TESTING.md)** - Complete testing guide
- **[USAGE.md](USAGE.md)** - Detailed usage documentation
- **[UPDATE.md](UPDATE.md)** - Code update and maintenance guide
- **[CONFIG.md](CONFIG.md)** - Configuration options
- **[SEARCH_MODES.md](SEARCH_MODES.md)** - Search modes (fast vs expert)
- **[.env.example](.env.example)** - Environment configuration template

## 🛠️ Manual Installation

<details>
<summary>Click to expand</summary>

```bash
# Install dependencies
npm install

# Build project
npm run build

# Configure environment
cp .env.example .env
# Edit .env and add your XAI_API_KEY
```

</details>

## 📋 Requirements

- Node.js 20+
- xAI API Key ([Get one here](https://console.x.x.ai))

## ⚙️ Configuration

See [CONFIG.md](CONFIG.md) for detailed configuration options including:
- API endpoint customization
- Model selection (grok-4-1-fast-reasoning, grok-4, etc.)
- Proxy configuration

Quick setup:
```bash
cp .env.example .env
# Edit .env and add your XAI_API_KEY
```

## 🔧 Configuration for Claude Desktop

<details>
<summary>Click to expand</summary>

Add to `claude_desktop_config.json`:

**Basic configuration:**
```json
{
  "mcpServers": {
    "xai": {
      "command": "node",
      "args": ["/path/to/xai-mcp-server/dist/index.js"],
      "env": {
        "XAI_API_KEY": "your-api-key"
      }
    }
  }
}
```

**Full configuration with custom models:**
```json
{
  "mcpServers": {
    "xai": {
      "command": "node",
      "args": ["/path/to/xai-mcp-server/dist/index.js"],
      "env": {
        "XAI_API_KEY": "your-api-key",
        "XAI_BASE_URL": "https://api.x.ai/v1",
        "XAI_MODEL_FAST": "grok-4-1-fast-non-reasoning",
        "XAI_MODEL_EXPERT": "grok-4-1-fast-reasoning"
      }
    }
  }
}
```

See [SEARCH_MODES.md](SEARCH_MODES.md) for model selection guide.

</details>

## 🎯 Tools

### web_search
Search the web in real-time using xAI's Grok.

**Parameters:**
- `query` (required): Search query
- `mode` (optional, default="fast"): Search mode
  - `fast`: Quick, cost-effective for simple queries
  - `expert`: Advanced, comprehensive for complex queries
  - See [SEARCH_MODES.md](SEARCH_MODES.md) for detailed comparison
- `max_results` (optional, default=10): Number of results (1-50)
- `allowed_domains` (optional): Filter to specific domains (max 5)
- `excluded_domains` (optional): Exclude domains (max 5)
- `structured` (optional, default=true): Use structured output

### web_fetch
Fetch and extract content from web pages with automatic JS rendering support.

**Parameters:**
- `url` (required): URL to fetch
- `format` (optional, default="markdown"): Output format (markdown/json/text)
- `structured` (optional, default=true): Use structured output
- `force_vision` (optional, default=false): Force Vision API usage
- `timeout` (optional, default=30000): Timeout in milliseconds

### config_manager
Manage Claude Code web search configuration - enable/disable built-in WebSearch and xAI tools.

**Parameters:**
- `action` (required): Action to perform
  - `status`: Show current configuration
  - `enable_xai`: Add xAI tools to allow list
  - `disable_xai`: Remove xAI tools from allow list
  - `enable_builtin`: Enable built-in WebSearch
  - `disable_builtin`: Disable built-in WebSearch (use xAI instead)
- `scope` (optional, default="user"): Config scope
  - `user`: Modify `~/.claude/settings.json`
  - `project`: Modify `.claude/settings.json` in current project

**Usage Examples:**
```bash
# Check current status
config_manager action: status

# Disable built-in WebSearch and use xAI
config_manager action: disable_builtin
config_manager action: enable_xai

# Re-enable built-in WebSearch
config_manager action: enable_builtin
```

## 🐛 Troubleshooting

See [TESTING.md](TESTING.md) for common issues and solutions.

## 📄 License

MIT
