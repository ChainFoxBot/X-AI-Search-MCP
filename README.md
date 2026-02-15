# xAI MCP Server

MCP server integrating xAI's Grok API for enhanced web search and fetch capabilities.

[English](README.md) | [中文](README.zh.md) | [日本語](README.ja.md)

## ✨ Features

- **🔍 web_search**: Real-time web search with intelligent query optimization
  - Intent detection (factual/analytical/news/social)
  - Multi-language source prioritization (en/ja/zh)
  - Automatic parameter tuning (temperature, max tokens)
  - Inline citations support
  - X/Twitter integration for real-time social data

- **📄 web_fetch**: Intelligent web content extraction
  - Pure prompt engineering approach (no external HTML parsing)
  - Leverages Grok's built-in `browse_page` tool
  - Automatic JS rendering
  - Ignores popups, cookie banners, ads
  - Structured Markdown output

- **⚙️ config_manager**: Toggle between xAI and built-in tools
  - Enable/disable xAI tools (mcp__xai__web_search, mcp__xai__web_fetch)
  - Enable/disable Claude's built-in WebSearch/WebFetch
  - View current configuration status

- **🎨 Customizable Prompts**: All prompts can be customized via environment variables
  - No code changes required
  - Easy A/B testing and iteration
  - See [PROMPTS.md](PROMPTS.md) for defaults

---

## 🏗️ Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                  Claude Code / Desktop               │
│                                                     │
│  ┌─────────────────────────────────────────────────┐  │
│  │         MCP Protocol Layer                   │  │
│  └─────────────────────┬───────────────────────┘  │
│                      │                            │
│         ┌────────────▼────────────┐              │
│         │  xAI MCP Server        │              │
│         │  (TypeScript)          │              │
│         └────────────┬────────────┘              │
│                      │                            │
│    ┌─────────────────┼─────────────────┐         │
│    │                 │                 │         │
┌───▼─────┐    ┌─────▼─────┐    ┌──▼────────┐
│  Query   │    │   Prompt   │    │  Config   │
│Optimizer │    │  Config   │    │ Manager   │
└────┬─────┘    └─────┬─────┘    └───┬───────┘
     │                │                │
     │         ┌──────▼──────┐        │
     │         │  Intent     │        │
     │         │ Detection   │        │
     │         │ (factual/   │        │
     │         │analytical/  │        │
     │         │  news/      │        │
     │         │  social)    │        │
     │         └──────┬──────┘        │
     │                │               ┌────▼──────────────┐
     │         ┌──────▼──────────────┤ Claude Code       │
     │         │  System Prompt      │ Settings File     │
     │         │  Generator        │ (~/.claude/       │
     │         │                    │  settings.json)   │
     │         └──────┬──────────────┴────┬──────────────┘
     │                │                    │
     │         ┌──────▼──────────────┐     │
     │         │  xAI API Client    │     │
     │         │  (grok-4-1-fast) │     │
     │         └──────┬──────────────┘     │
     └────────────────┼─────────────────────┘
                      │
         ┌────────────▼────────────┐
         │  xAI API (api.x.ai) │
         │  • web_search        │
         │  • x_search          │
         │  • browse_page       │
         └───────────────────────┘
```

### Component Details

#### 1. Query Optimizer (`src/utils/query-optimizer.ts`)

Analyzes user query and automatically optimizes parameters:

- **Intent Detection**: Categorizes query into:
  - `factual` - Direct factual questions (default)
  - `analytical` - Research, comparison, analysis
  - `news` - Latest/breaking news
  - `social` - Twitter/X, trending topics

- **Language Detection**: Detects query language (zh/ja/en)
- **Parameter Optimization**:
  - Temperature: 0 (factual/news) → 0.1-0.2 (analytical/social)
  - Max Tokens: 1000-4000 based on intent

#### 2. Prompt Configuration (`src/utils/prompt-config.ts`)

Externalized prompt system for easy customization:

- **Base System Prompt**: Core search assistant persona
- **Intent-Specific Instructions**: Different guidance per query type
- **Locale Priority Template**: Multi-language source ordering
- **Sub-Query Suggestions**: Follow-up query format (analytical only)
- **Fetch Instructions**: Web scraping directives

All prompts are configurable via environment variables (see [PROMPTS.md](PROMPTS.md)).

#### 3. xAI API Client (`src/utils/xai-client.ts`)

Wrapper around xAI's SDK:

- **webSearch()**: Performs web search with:
  - Inline citations
  - Domain filtering (allow/exclude)
  - X/Twitter integration (x_search tool)
  - Image/video understanding

- **webFetch()**: Extracts web content:
  - Uses Grok's `browse_page` tool
  - Pure prompt engineering (no HTML parsing)
  - Returns structured Markdown

#### 4. Config Manager (`src/tools/config-manager.ts`)

Manages Claude Code settings:

- **Toggle xAI Tools**: Add/remove `mcp__xai__web_search` and `mcp__xai__web_fetch` from allow list
- **Toggle Built-in Tools**: Enable/disable `WebSearch` and `WebFetch`
- **Scope**: User (`~/.claude/settings.json`) or project (`.claude/settings.json`)

---

## 🔧 Tool Switching Guide

### Understanding the Tools

| Tool | Provider | Tool Name | Permission Type |
|------|-----------|------------|----------------|
| xAI Web Search | xAI MCP | `mcp__xai__web_search` | allow list |
| xAI Web Fetch | xAI MCP | `mcp__xai__web_fetch` | allow list |
| Built-in WebSearch | Claude Code | `WebSearch` | allow/deny list |
| Built-in WebFetch | Claude Code | `WebFetch` | allow/deny list |

### Configuration States

#### State 1: Default (No Configuration)
```
All tools available
├── Built-in WebSearch: ✅ Available
├── Built-in WebFetch: ✅ Available
├── xAI Web Search: ⚠️ Not explicitly allowed (may still work)
└── xAI Web Fetch: ⚠️ Not explicitly allowed (may still work)
```
**Result**: Built-in tools take precedence

#### State 2: Optimal Configuration ✅
```
All tools available
├── Built-in WebSearch: ❌ Disabled (in deny list)
├── Built-in WebFetch: ❌ Disabled (in deny list)
├── xAI Web Search: ✅ Allowed (in allow list)
└── xAI Web Fetch: ✅ Allowed (in allow list)
```
**Result**: xAI tools only, best experience

#### State 3: Using Built-in Tools
```
All tools available
├── Built-in WebSearch: ✅ Available
├── Built-in WebFetch: ✅ Available
├── xAI Web Search: ❌ Removed from allow list
└── xAI Web Fetch: ❌ Removed from allow list
```
**Result**: Built-in tools only

### How to Configure

#### Option 1: Use config_manager Tool

```typescript
// Check current status
{ "action": "status", "scope": "user" }

// Switch to xAI (recommended)
{ "action": "disable_builtin", "scope": "user" }
{ "action": "enable_xai", "scope": "user" }

// Switch back to built-in
{ "action": "disable_xai", "scope": "user" }
{ "action": "enable_builtin", "scope": "user" }
```

#### Option 2: Manual Configuration

Edit `~/.claude/settings.json`:

**To use xAI tools (recommended):**
```json
{
  "permissions": {
    "allow": [
      "mcp__xai__web_search",
      "mcp__xai__web_fetch"
    ],
    "deny": [
      "WebSearch",
      "WebFetch"
    ]
  }
}
```

**To use built-in tools:**
```json
{
  "permissions": {
    "deny": [
      "mcp__xai__web_search",
      "mcp__xai__web_fetch"
    ]
  }
}
```

### Which Tool to Use?

| Use Case | Recommended Tool | Why |
|----------|----------------|-----|
| General web search | xAI Web Search | Better real-time results, multi-language |
| News/current events | xAI Web Search (news mode) | Latest information, citation support |
| Social media trends | xAI Web Search + X search | Direct X/Twitter integration |
| Simple factual query | Either | Both work well |
| Complex research | xAI Web Search (analytical mode) | Structured analysis, sub-query suggestions |
| Web content extraction | xAI Web Fetch | Better JS rendering, cleaner output |
| Documentation lookup | xAI Web Fetch | Preserves structure, ignores ads |

---

## 🚀 Quick Start

### 1. Configure & Test

```bash
# Run quick start script
./quickstart.sh
```

This will:
- ✅ Create `.env` configuration
- ✅ Build project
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

### 4. Configure Tool Switching (Recommended)

```bash
# Use config_manager tool to switch to xAI
# This will disable built-in tools and enable xAI tools
```

---

## 📖 Documentation

- **[PROMPTS.md](PROMPTS.md)** - Default prompt templates (quick reference)
- **[PROMPT_CONFIG.md](PROMPT_CONFIG.md)** - Prompt customization guide
- **[TESTING.md](TESTING.md)** - Complete testing guide
- **[USAGE.md](USAGE.md)** - Detailed usage documentation
- **[UPDATE.md](UPDATE.md)** - Code update and maintenance guide
- **[CONFIG.md](CONFIG.md)** - Configuration options
- **[.env.example](.env.example)** - Environment configuration template

---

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

---

## 📋 Requirements

- Node.js 20+
- xAI API Key ([Get one here](https://console.x.x.ai))

---

## 🎯 Tool Parameters

### web_search

**Purpose**: Real-time web search with intelligent optimization

**Parameters**:
- `query` (required): Search query
- `locale` (optional): Language priority (e.g., `"ja,en,zh"`)
- `temperature` (optional): 0-2, default varies by intent
- `max_output_tokens` (optional): Max response tokens, default varies by intent
- `allowed_domains` (optional): Only search these domains (max 5)
- `excluded_domains` (optional): Exclude these domains (max 5)
- `include_x_search` (optional): Include X/Twitter search (default: false)
- `x_from_date` (optional): X search start date (YYYY-MM-DD)
- `x_to_date` (optional): X search end date (YYYY-MM-DD)
- `x_allowed_handles` (optional): Only these X handles (max 10)
- `x_excluded_handles` (optional): Exclude these X handles (max 10)
- `web_image_understanding` (optional): Enable image analysis (default: false)
- `x_image_understanding` (optional): Enable image analysis in X posts (default: false)
- `x_video_understanding` (optional): Enable video analysis in X posts (default: false)
- `return_format` (optional): "markdown" or "json" (default: markdown)

**Environment Variables**:
- `XAI_DEFAULT_LOCALE`: Default language priority (default: "en,ja,zh")
- `XAI_EXCLUDED_DOMAINS`: Default excluded domains (comma-separated)
- `XAI_DEBUG`: Enable debug logging (true/false)

### web_fetch

**Purpose**: Extract web content with automatic JS rendering

**Parameters**:
- `url` (required): URL to fetch

**Features**:
- Automatic JavaScript rendering (via Grok's browse_page)
- Ignores popups, cookie banners, ads
- Preserves document structure
- Returns Markdown format

### config_manager

**Purpose**: Toggle between xAI and built-in tools

**Parameters**:
- `action` (required): Action to perform
  - `status`: Show current configuration
  - `enable_xai`: Add xAI tools to allow list
  - `disable_xai`: Remove xAI tools from allow list
  - `enable_builtin`: Enable built-in WebSearch/WebFetch
  - `disable_builtin`: Disable built-in WebSearch/WebFetch
  - `view_prompts`: Show prompt configurations
- `scope` (optional, default="user"): Config scope
  - `user`: Modify `~/.claude/settings.json`
  - `project`: Modify `.claude/settings.json` in current project

---

## 🎨 Customizing Prompts

All prompts can be customized via environment variables without code changes.

### Quick Examples

**Example 1: Make factual responses ultra-concise**
```json
{
  "env": {
    "XAI_PROMPT_INTENT_FACTUAL": "Answer in exactly 1 sentence. No preamble."
  }
}
```

**Example 2: Enhanced analytical structure**
```json
{
  "env": {
    "XAI_PROMPT_INTENT_ANALYTICAL": "Provide comprehensive analysis:\n\n## Executive Summary\n2-3 sentence overview\n\n## Key Findings\n- Finding 1\n- Finding 2\n\n## Detailed Analysis\nIn-depth breakdown\n\n## Recommendations\nActionable next steps"
  }
}
```

See [PROMPTS.md](PROMPTS.md) for all available prompts and defaults.

---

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

**Full configuration with custom models and prompts:**
```json
{
  "mcpServers": {
    "xai": {
      "command": "node",
      "args": ["/path/to/xai-mcp-server/dist/index.js"],
      "env": {
        "XAI_API_KEY": "your-api-key",
        "XAI_BASE_URL": "https://api.x.ai/v1",
        "XAI_MODEL": "grok-4-1-fast-non-reasoning",
        "XAI_DEFAULT_LOCALE": "ja,en,zh",
        "XAI_PROMPT_INTENT_ANALYTICAL": "Your custom instruction..."
      }
    }
  }
}
```

</details>

---

## 🐛 Troubleshooting

See [TESTING.md](TESTING.md) for common issues and solutions.

### Common Issues

**Issue**: Tools not available in Claude Code
- **Solution**: Run `config_manager action: status` and ensure tools are properly enabled

**Issue**: xAI tools not working despite being enabled
- **Solution**: Restart Claude Code after configuration changes

**Issue**: Built-in tools still being used
- **Solution**: Ensure built-in tools are in the `deny` list

---

## 📄 License

MIT
