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

import {
  getBaseSystemPrompt,
  getIntentPrompt,
  getLocalePrompt,
  getSubQueryPrompt,
} from "./prompt-config.js";

export type Intent = "factual" | "analytical" | "news" | "social";
export type Language = "zh" | "ja" | "en";

export interface OptimizedParams {
  systemPrompt: string;
  temperature: number;
  maxOutputTokens: number;
  excludedDomains: string[];
  suggestSubQueries: boolean;
  toolChoice: 'auto' | 'required';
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
    analytical: 8192,
    social: 1500,
  };
  return tokens[intent];
}

/**
 * Get tool choice based on intent
 * - factual: auto (model decides)
 * - analytical/news/social: required (must search)
 */
function getToolChoice(intent: Intent): 'auto' | 'required' {
  const choices: Record<Intent, 'auto' | 'required'> = {
    factual: 'auto',
    analytical: 'required',
    news: 'required',
    social: 'required',
  };
  return choices[intent];
}

/**
 * Build complete system prompt using externalized config
 */
export function buildSystemPrompt(
  intent: Intent,
  locale: string,
  suggestSubQueries: boolean
): string {
  const parts: string[] = [
    getBaseSystemPrompt(),
    "",
    getLocalePrompt(locale),
    "",
    getIntentPrompt(intent),
  ];

  if (suggestSubQueries) {
    parts.push("");
    parts.push(getSubQueryPrompt());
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
    toolChoice: getToolChoice(intent),
  };
}
