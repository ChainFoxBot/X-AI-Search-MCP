/**
 * Prompt Configuration - Externalized prompts via environment variables
 *
 * All prompts can be overridden via environment variables for easy iteration
 * without code changes. Just set the env var in your .claude/settings.json or shell.
 *
 * Environment Variables:
 * - XAI_PROMPT_BASE_SYSTEM
 * - XAI_PROMPT_INTENT_FACTUAL
 * - XAI_PROMPT_INTENT_ANALYTICAL
 * - XAI_PROMPT_INTENT_NEWS
 * - XAI_PROMPT_INTENT_SOCIAL
 * - XAI_PROMPT_LOCALE_TEMPLATE
 * - XAI_PROMPT_SUBQUERY
 * - XAI_PROMPT_FETCH_SYSTEM
 * - XAI_PROMPT_FETCH_INSTRUCTIONS
 */

// ============================================================================
// Web Search Prompts
// ============================================================================

export function getBaseSystemPrompt(): string {
  return (
    process.env.XAI_PROMPT_BASE_SYSTEM ||
    `You are a precise search assistant with web search capabilities.
- Use inline citations [Source Title](url) in your response.
- Be concise and factual.`
  );
}

export function getIntentPrompt(intent: "factual" | "analytical" | "news" | "social"): string {
  const envMap = {
    factual: "XAI_PROMPT_INTENT_FACTUAL",
    analytical: "XAI_PROMPT_INTENT_ANALYTICAL",
    news: "XAI_PROMPT_INTENT_NEWS",
    social: "XAI_PROMPT_INTENT_SOCIAL",
  };

  const defaults = {
    factual: "Answer directly. Bullet points. No preamble.",
    analytical:
      "Provide comprehensive analysis. Compare perspectives. Structure: Overview → Key Findings → Analysis.",
    news:
      "Focus on most recent developments. Include dates. Distinguish confirmed vs speculation.",
    social: "Summarize key opinions and sentiment. Note consensus vs minority views.",
  };

  return process.env[envMap[intent]] || defaults[intent];
}

export function getLocalePrompt(locale: string): string {
  const template =
    process.env.XAI_PROMPT_LOCALE_TEMPLATE ||
    `SOURCE LANGUAGE PRIORITY:
{priorities}
Search across all these languages to find the most comprehensive and up-to-date information.`;

  const priorities = locale.split(",").map((l) => l.trim());

  const languageNames: Record<string, string> = {
    en: "English",
    ja: "Japanese",
    zh: "Chinese",
  };

  const validPriorities = priorities.filter((l) => languageNames[l]);

  if (validPriorities.length === 0) {
    return "Prioritize English-language sources.";
  }

  const priorityLines = validPriorities.map((lang, idx) => {
    const num = idx + 1;
    const name = languageNames[lang];

    if (lang === "zh") {
      return `${num}. ${name}-language sources last — note that Chinese content is often translated from older English or Japanese sources and may be outdated`;
    } else {
      return `${num}. Prioritize ${name}-language sources`;
    }
  });

  return template.replace("{priorities}", priorityLines.join("\n"));
}

export function getSubQueryPrompt(): string {
  return (
    process.env.XAI_PROMPT_SUBQUERY ||
    `---
**Suggested follow-up queries:** (for deeper research)
1. [specific sub-query in the most relevant language]
2. [specific sub-query]
3. [specific sub-query]`
  );
}

// ============================================================================
// Web Fetch Prompts
// ============================================================================

export function getFetchSystemPrompt(): string {
  return (
    process.env.XAI_PROMPT_FETCH_SYSTEM ||
    "You are a precise web scraping assistant. Always follow the user's exact instructions for tool usage."
  );
}

export function getFetchInstructions(): string {
  return (
    process.env.XAI_PROMPT_FETCH_INSTRUCTIONS ||
    `Act as an advanced web scraper focused on extracting the primary meaningful content of the page. Completely ignore and do not describe any modal dialogs, overlays, popups, or interstitials including but not limited to: cookie consent banners, GDPR/CCPA notices, age verification gates (18+ confirmation), newsletter/email subscription prompts, promotional/discount popups, advertisement banners, login walls, or seasonal/holiday overlays.

Focus exclusively on the main article/content area. Extract and preserve the full hierarchical structure:
- Main title and subtitle
- All headings (H1, H2, H3, etc.)
- Paragraphs
- Ordered and unordered lists
- Tables (convert to Markdown tables)
- Code blocks (if present)
- Images with meaningful alt text or captions (describe briefly if relevant)
- Links (preserve meaningful anchor text and URLs)

If the page has multiple sections or tabs, prioritize the primary visible content on initial load. Do not summarize—provide the complete cleaned text in well-structured Markdown format with proper headings, lists, tables, and formatting. If any content is dynamically loaded, attempt to capture the most complete version available.`
  );
}

// ============================================================================
// Debug Helper
// ============================================================================

export function listPromptEnvVars(): Record<string, string | undefined> {
  return {
    XAI_PROMPT_BASE_SYSTEM: process.env.XAI_PROMPT_BASE_SYSTEM,
    XAI_PROMPT_INTENT_FACTUAL: process.env.XAI_PROMPT_INTENT_FACTUAL,
    XAI_PROMPT_INTENT_ANALYTICAL: process.env.XAI_PROMPT_INTENT_ANALYTICAL,
    XAI_PROMPT_INTENT_NEWS: process.env.XAI_PROMPT_INTENT_NEWS,
    XAI_PROMPT_INTENT_SOCIAL: process.env.XAI_PROMPT_INTENT_SOCIAL,
    XAI_PROMPT_LOCALE_TEMPLATE: process.env.XAI_PROMPT_LOCALE_TEMPLATE,
    XAI_PROMPT_SUBQUERY: process.env.XAI_PROMPT_SUBQUERY,
    XAI_PROMPT_FETCH_SYSTEM: process.env.XAI_PROMPT_FETCH_SYSTEM,
    XAI_PROMPT_FETCH_INSTRUCTIONS: process.env.XAI_PROMPT_FETCH_INSTRUCTIONS,
  };
}
