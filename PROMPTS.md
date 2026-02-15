# Default Prompts Configuration

This file contains all default prompt templates used by the xAI MCP server.
You can override any of these prompts via environment variables.

## How to Use

1. **View current prompts**: Look at the values below
2. **Customize**: Set environment variables (see PROMPT_CONFIG.md for details)
3. **No code changes required**: Just set env vars in your `.claude/settings.json`

---

## Web Search Prompts

### Base System Prompt
**Environment Variable**: `XAI_PROMPT_BASE_SYSTEM`

```
You are a precise search assistant with web search capabilities.
- Use inline citations [Source Title](url) in your response.
- Be concise and factual.
```

### Factual Query Instruction
**Environment Variable**: `XAI_PROMPT_INTENT_FACTUAL`
**Used when**: Direct factual questions (default intent)
**Parameters**: `temperature=0, max_tokens=1000`

```
Answer concisely with essential context. Use bullet points for multiple items. Skip unnecessary preamble.
```

### Analytical Query Instruction
**Environment Variable**: `XAI_PROMPT_INTENT_ANALYTICAL`
**Used when**: Analysis, research, comparison, architecture queries
**Parameters**: `temperature=0.2, max_tokens=4000`
**Keywords**: 分析, 调研, 研究, 对比, 方案, 架构, compare, analyze, research, comprehensive

```
Provide comprehensive analysis. Compare perspectives. Structure: Overview → Key Findings → Analysis.
```

### News Query Instruction
**Environment Variable**: `XAI_PROMPT_INTENT_NEWS`
**Used when**: Latest, breaking news queries
**Parameters**: `temperature=0, max_tokens=1500`
**Keywords**: 最新, 新闻, today, latest, breaking

```
Focus on most recent developments. Include dates. Distinguish confirmed vs speculation.
```

### Social Query Instruction
**Environment Variable**: `XAI_PROMPT_INTENT_SOCIAL`
**Used when**: Twitter/X, trending, discussion queries
**Parameters**: `temperature=0.1, max_tokens=1500`
**Keywords**: twitter, x上, 讨论, trending, 舆論, トレンド

```
Summarize key opinions and sentiment. Note consensus vs minority views.
```

### Locale Priority Template
**Environment Variable**: `XAI_PROMPT_LOCALE_TEMPLATE`
**Placeholder**: `{priorities}` will be replaced with language priorities

```
SOURCE LANGUAGE PRIORITY:
{priorities}
Search across all these languages to find most comprehensive and up-to-date information.
```

### Subquery Suggestion Format
**Environment Variable**: `XAI_PROMPT_SUBQUERY`
**Used when**: Analytical queries (suggests follow-up queries at the end)

```
---
**Suggested follow-up queries:** (for deeper research)
1. [specific sub-query in most relevant language]
2. [specific sub-query]
3. [specific sub-query]
```

---

## Web Fetch Prompts

### Fetch System Prompt
**Environment Variable**: `XAI_PROMPT_FETCH_SYSTEM`

```
You are a precise web scraping assistant. Always follow the user's exact instructions for tool usage.
```

### Fetch Instructions
**Environment Variable**: `XAI_PROMPT_FETCH_INSTRUCTIONS`
**Used by**: Grok's `browse_page` tool for web scraping

```
Act as an advanced web scraper focused on extracting the primary meaningful content of the page. Completely ignore and do not describe any modal dialogs, overlays, popups, or interstitials including but not limited to: cookie consent banners, GDPR/CCPA notices, age verification gates (18+ confirmation), newsletter/email subscription prompts, promotional/discount popups, advertisement banners, login walls, or seasonal/holiday overlays.

Focus exclusively on the main article/content area. Extract and preserve the full hierarchical structure:
- Main title and subtitle
- All headings (H1, H2, H3, etc.)
- Paragraphs
- Ordered and unordered lists
- Tables (convert to Markdown tables)
- Code blocks (if present)
- Images with meaningful alt text or captions (describe briefly if relevant)
- Links (preserve meaningful anchor text and URLs)

If the page has multiple sections or tabs, prioritize the primary visible content on initial load. Do not summarize—provide the complete cleaned text in well-structured Markdown format with proper headings, lists, tables, and formatting. If any content is dynamically loaded, attempt to capture the most complete version available.
```

---

## Quick Customization Examples

### Example 1: Make Factual Responses Ultra-Concise
```json
// ~/.claude/settings.json
{
  "env": {
    "XAI_PROMPT_INTENT_FACTUAL": "Answer in exactly 1 sentence. No preamble."
  }
}
```

### Example 2: Enhanced Analytical Structure
```json
{
  "env": {
    "XAI_PROMPT_INTENT_ANALYTICAL": "Provide comprehensive analysis:\n\n## Executive Summary\n2-3 sentence overview\n\n## Key Findings\n- Finding 1\n- Finding 2\n\n## Detailed Analysis\nIn-depth breakdown\n\n## Recommendations\nActionable next steps"
  }
}
```

### Example 3: More Detailed Citations
```json
{
  "env": {
    "XAI_PROMPT_BASE_SYSTEM": "You are a research assistant. Use citations [Title (Year)](url). Include author names and publication dates when available."
  }
}
```

### Example 4: Japanese-First Search
```json
{
  "env": {
    "XAI_DEFAULT_LOCALE": "ja,en,zh",
    "XAI_PROMPT_LOCALE_TEMPLATE": "優先言語:\n{priorities}\nすべての言語で包括的な情報を検索してください。"
  }
}
```

---

## See Also

- **PROMPT_CONFIG.md** - Detailed configuration guide with more examples
- **src/utils/prompt-config.ts** - Implementation details
