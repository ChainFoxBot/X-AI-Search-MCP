/**
 * Query Optimizer - Intelligent parameter optimization for web search
 *
 * Features:
 * - Intent detection (factual/analytical/news/social)
 * - Language detection (zh/ja/en)
 * - Smart temperature and token limits based on intent
 * - System prompt generation with locale preferences
 * - Follow-up query suggestions for analytical queries
 */

export type Intent = "factual" | "analytical" | "news" | "social";
export type Language = "zh" | "ja" | "en";

export interface OptimizedParams {
  systemPrompt: string;
  temperature: number;
  maxOutputTokens: number;
  excludedDomains: string[];
  suggestSubQueries: boolean;
}

/**
 * Detect query intent based on keywords
 */
export function detectIntent(query: string): Intent {
  const q = query.toLowerCase();

  // Analytical: research, comparison, architecture
  if (/(分析|调研|研究|对比|方案|架构|深入|综合|compare|analyze|research|comprehensive|architecture|design|evaluate|trade-off)/.test(q)) {
    return "analytical";
  }

  // News: latest, breaking, today
  if (/(最新|新闻|today|latest|breaking|动态|リリース|発表|速報)/.test(q)) {
    return "news";
  }

  // Social: twitter, trending, discussion
  if (/(twitter|x上|讨论|trending|舆論|トレンド|バズ)/.test(q)) {
    return "social";
  }

  // Default: factual
  return "factual";
}

/**
 * Detect query language based on character ranges
 */
export function detectLanguage(query: string): Language {
  // Check for Japanese hiragana/katakana first
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(query)) {
    return "ja";
  }

  // Check for CJK characters (Chinese, but no Japanese kana)
  if (/[\u4E00-\u9FFF]/.test(query) && !/[\u3040-\u309F\u30A0-\u30FF]/.test(query)) {
    return "zh";
  }

  // Default to English
  return "en";
}

/**
 * Get smart temperature based on intent
 */
function getSmartTemperature(intent: Intent): number {
  const temps: Record<Intent, number> = {
    factual: 0,
    news: 0,
    analytical: 0.2,
    social: 0.1,
  };
  return temps[intent];
}

/**
 * Get smart max output tokens based on intent
 */
function getSmartMaxTokens(intent: Intent): number {
  const tokens: Record<Intent, number> = {
    factual: 1000,
    news: 1500,
    analytical: 4000,
    social: 1500,
  };
  return tokens[intent];
}

/**
 * Build locale instruction for system prompt
 */
function buildLocaleInstruction(locale: string): string {
  const priorities = locale.split(",").map(l => l.trim());

  const languageNames: Record<string, string> = {
    en: "English",
    ja: "Japanese",
    zh: "Chinese",
  };

  const validPriorities = priorities.filter(l => languageNames[l]);

  if (validPriorities.length === 0) {
    return "Prioritize English-language sources.";
  }

  const lines: string[] = ["SOURCE LANGUAGE PRIORITY:"];

  validPriorities.forEach((lang, idx) => {
    const num = idx + 1;
    const name = languageNames[lang];

    if (lang === "zh") {
      lines.push(`${num}. ${name}-language sources last — note that Chinese content is often translated from older English or Japanese sources and may be outdated`);
    } else {
      lines.push(`${num}. Prioritize ${name}-language sources`);
    }
  });

  lines.push("Search across all these languages to find the most comprehensive and up-to-date information.");

  return lines.join("\n");
}

/**
 * Build intent-specific instruction for system prompt
 */
function buildIntentInstruction(intent: Intent): string {
  const instructions: Record<Intent, string> = {
    factual: "Answer directly. Bullet points. No preamble.",
    analytical: "Provide comprehensive analysis. Compare perspectives. Structure: Overview → Key Findings → Analysis.",
    news: "Focus on most recent developments. Include dates. Distinguish confirmed vs speculation.",
    social: "Summarize key opinions and sentiment. Note consensus vs minority views.",
  };
  return instructions[intent];
}

/**
 * Build sub-query suggestion instruction (only for analytical intent)
 */
function buildSubQueryInstruction(): string {
  return `At the end of your response, add:
---
**Suggested follow-up queries:** (for deeper research)
1. [specific sub-query in the most relevant language]
2. [specific sub-query]
3. [specific sub-query]`;
}

/**
 * Build complete system prompt
 */
export function buildSystemPrompt(
  intent: Intent,
  locale: string,
  suggestSubQueries: boolean
): string {
  const parts: string[] = [
    "You are a precise search assistant with web search capabilities.",
    "- Use inline citations [Source Title](url) in your response.",
    "- Be concise and factual.",
    "",
    buildLocaleInstruction(locale),
    "",
    buildIntentInstruction(intent),
  ];

  if (suggestSubQueries) {
    parts.push("");
    parts.push(buildSubQueryInstruction());
  }

  return parts.join("\n");
}

/**
 * Main optimizer function
 */
export function optimizeParams(
  query: string,
  userParams: {
    locale?: string;
    temperature?: number;
    max_output_tokens?: number;
    allowed_domains?: string[];
    excluded_domains?: string[];
    include_x_search?: boolean;
  } = {}
): OptimizedParams {
  // Detect intent
  const intent = userParams.include_x_search ? "social" : detectIntent(query);

  // Determine locale priority
  let locale = userParams.locale;
  if (!locale) {
    // Default locale based on query language
    const defaultLocale = process.env.XAI_DEFAULT_LOCALE || "en,ja,zh";
    locale = defaultLocale;
  }

  // Determine if we should suggest sub-queries
  const suggestSubQueries = intent === "analytical";

  // Build system prompt
  const systemPrompt = buildSystemPrompt(intent, locale, suggestSubQueries);

  // Get smart parameters (user values take precedence)
  const temperature = userParams.temperature ?? getSmartTemperature(intent);
  const maxOutputTokens = userParams.max_output_tokens ?? getSmartMaxTokens(intent);

  // Get excluded domains from environment + user (only if user didn't specify allowed_domains)
  const excludedDomains: string[] = [];
  if (!userParams.allowed_domains) {
    const envExcluded = process.env.XAI_EXCLUDED_DOMAINS;
    if (envExcluded) {
      excludedDomains.push(...envExcluded.split(",").map(d => d.trim()).filter(Boolean));
    }
    if (userParams.excluded_domains) {
      for (const d of userParams.excluded_domains) {
        if (!excludedDomains.includes(d)) excludedDomains.push(d);
      }
    }
    // Respect xAI API limit of 5
    excludedDomains.splice(5);
  }

  return {
    systemPrompt,
    temperature,
    maxOutputTokens,
    excludedDomains,
    suggestSubQueries,
  };
}
