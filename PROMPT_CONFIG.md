# Prompt Configuration Guide

This guide explains how to customize the prompts used by the xAI MCP server through environment variables.

**Quick Reference**: See [PROMPTS.md](PROMPTS.md) for all default prompts in one place.

## Available Environment Variables

### Web Search Prompts

| Variable | Description | Default |
|----------|-------------|---------|
| `XAI_PROMPT_BASE_SYSTEM` | Base system prompt for web search | `You are a precise search assistant...` |
| `XAI_PROMPT_INTENT_FACTUAL` | Instruction for factual queries | `Answer directly. Bullet points. No preamble.` |
| `XAI_PROMPT_INTENT_ANALYTICAL` | Instruction for analytical queries | `Provide comprehensive analysis. Compare perspectives...` |
| `XAI_PROMPT_INTENT_NEWS` | Instruction for news queries | `Focus on most recent developments. Include dates...` |
| `XAI_PROMPT_INTENT_SOCIAL` | Instruction for social queries | `Summarize key opinions and sentiment...` |
| `XAI_PROMPT_LOCALE_TEMPLATE` | Template for locale priority (use `{priorities}` placeholder) | See default in code |
| `XAI_PROMPT_SUBQUERY` | Sub-query suggestion format | `---\n**Suggested follow-up queries:**...` |

### Web Fetch Prompts

| Variable | Description |
|----------|-------------|
| `XAI_PROMPT_FETCH_SYSTEM` | System prompt for web fetch |
| `XAI_PROMPT_FETCH_INSTRUCTIONS` | Detailed fetch instructions for browse_page tool |

## How to Configure

### Option 1: Claude Code Settings (Recommended)

Add to `~/.claude/settings.json` (user) or `.claude/settings.json` (project):

```json
{
  "env": {
    "XAI_PROMPT_INTENT_ANALYTICAL": "Provide in-depth analysis with multiple perspectives. Structure: Executive Summary → Key Points → Detailed Analysis → Conclusion.",
    "XAI_PROMPT_BASE_SYSTEM": "You are an expert research assistant. Use inline citations [Title](url) in all responses."
  }
}
```

### Option 2: Shell Environment

Set in your shell profile (`.zshrc`, `.bashrc`, etc.):

```bash
export XAI_PROMPT_INTENT_ANALYTICAL="Provide in-depth analysis with multiple perspectives..."
export XAI_PROMPT_BASE_SYSTEM="You are an expert research assistant..."
```

### Option 3: Command Line

Set temporarily before running:

```bash
XAI_PROMPT_INTENT_ANALYTICAL="..." npm start
```

## Examples

### Example 1: Customize Analytical Query Behavior

**Goal**: Make analytical queries more structured and detailed

```json
{
  "env": {
    "XAI_PROMPT_INTENT_ANALYTICAL": "Provide comprehensive technical analysis with the following structure:\n\n## Executive Summary\nBrief 2-3 sentence overview\n\n## Key Findings\n- Finding 1\n- Finding 2\n\n## Detailed Analysis\nIn-depth breakdown with code examples where applicable\n\n## Recommendations\nActionable next steps"
  }
}
```

### Example 2: Simplify Factual Responses

**Goal**: Get ultra-concise factual answers

```json
{
  "env": {
    "XAI_PROMPT_INTENT_FACTUAL": "Answer in 1-2 sentences maximum. No preamble. No bullet points."
  }
}
```

### Example 3: Enhance Citations

**Goal**: Include more detailed citation format

```json
{
  "env": {
    "XAI_PROMPT_BASE_SYSTEM": "You are a precise search assistant.\n- Use inline citations with format: [Source Title (Year)](url)\n- Include author names when available\n- Add publication dates"
  }
}
```

### Example 4: Multilingual Customization

**Goal**: Prioritize specific language sources

```json
{
  "env": {
    "XAI_DEFAULT_LOCALE": "ja,en,zh",
    "XAI_PROMPT_LOCALE_TEMPLATE": "SEARCH LANGUAGE PRIORITY:\n{priorities}\nTranslate all non-English sources into English."
  }
}
```

## View Current Configuration

Use the `config_manager` tool with the `view_prompts` action:

```typescript
// Through MCP tool
{
  "action": "view_prompts"
}
```

This will show:
- Which environment variables are set
- Current custom values (truncated if > 200 chars)
- Default values for unset variables

## Testing Custom Prompts

To test your custom prompts:

1. Set the environment variable
2. Restart Claude Code (if using settings.json)
3. Run a query that uses the relevant intent
4. Observe the response quality

### Example Test

```bash
# Set custom prompt
export XAI_PROMPT_INTENT_FACTUAL="Answer in exactly one sentence. No extra text."

# Run test
# Query: "What is the capital of France?"
# Expected: "The capital of France is Paris."
```

## Best Practices

1. **Keep prompts concise**: Longer prompts consume more tokens
2. **Use clear instructions**: Be specific about desired output format
3. **Test incrementally**: Change one thing at a time
4. **Consider intent-specific needs**: Different queries may need different approaches
5. **Preserve citation format**: If modifying base prompt, ensure citation instructions remain

## Troubleshooting

### Prompt not taking effect

- Ensure MCP server is restarted after changing settings.json
- Check that environment variable name is exactly correct
- Verify no trailing whitespace in values

### Unexpected behavior

- Review the full prompt generation in source code: `src/utils/prompt-config.ts`
- Enable debug mode: `export XAI_DEBUG=true` to see full prompts in stderr
- Test with simple prompts first to isolate the issue

## Advanced: Custom Intent Detection

If you want to modify how queries are classified by intent, edit the keyword patterns in:
- `src/utils/query-optimizer.ts` → `detectIntent()` function

This requires code changes and rebuilding the project.
