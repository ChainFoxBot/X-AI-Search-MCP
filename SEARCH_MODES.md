# 搜索模式说明

## 概述

xAI MCP Server 支持两种搜索模式：**fast** 和 **expert**，Agent 可以根据问题复杂度自动选择合适的模式。

## 模式对比

| 特性 | Fast 模式 | Expert 模式 |
|------|-----------|-------------|
| **速度** | 快（<1s） | 快（1-2s） |
| **成本** | 极低 | 低 |
| **适用场景** | 简单查询、事实检索 | 复杂分析、深度搜索 |
| **默认模型** | `grok-4-1-fast-non-reasoning` | `grok-4-1-fast-reasoning` |
| **结果质量** | 良好 | 优秀 |
| **Token 消耗** | 最少 | 较少 |

## 配置

在 `.env` 文件中配置两种模式的模型：

```bash
# Fast 模式模型（默认：grok-4-1-fast-non-reasoning）
XAI_MODEL_FAST=grok-4-1-fast-non-reasoning

# Expert 模式模型（默认：grok-4-1-fast-reasoning）
XAI_MODEL_EXPERT=grok-4-1-fast-reasoning
```

## 使用示例

### Fast 模式（默认）

适合简单、直接的查询：

```json
{
  "query": "latest TypeScript news",
  "mode": "fast"
}
```

**适用场景**：
- 新闻查询
- 简单事实检索
- 快速验证
- 日常信息获取

### Expert 模式

适合复杂、需要深度分析的查询：

```json
{
  "query": "comprehensive analysis of React 19 new features",
  "mode": "expert"
}
```

**适用场景**：
- 技术深度分析
- 复杂概念解释
- 需要多源信息整合
- 研究性查询

## Agent 自动选择指南

Agent 应根据以下原则自动选择模式：

### 选择 Fast 模式：
- ✅ 问题简短明确
- ✅ 只需快速答案
- ✅ 事实性查询
- ✅ 用户需要即时响应

示例：
- "今天的天气"
- "React 最新版本号"
- "TypeScript 5.0 发布日期"

### 选择 Expert 模式：
- ✅ 问题复杂多面
- ✅ 需要深度分析
- ✅ 需要综合多个信息源
- ✅ 用户明确要求详细分析

示例：
- "分析 React 19 的所有新特性及其影响"
- "对比 TypeScript 和 JavaScript 的性能差异"
- "深入解析 AI 发展趋势"

## 性能建议

### 开发/测试环境
```bash
# 始终使用 fast 模式节省成本
mode: "fast"
```

### 生产环境
```bash
# 根据查询复杂度智能选择
简单查询 -> "fast"
复杂查询 -> "expert"
```

## 成本优化

1. **默认使用 fast 模式**
   - 大多数查询 fast 模式已足够
   - 成本仅为 expert 模式的 20-30%

2. **仅在需要时切换 expert**
   - 用户明确要求深度分析
   - Fast 模式结果不满意
   - 查询涉及复杂技术概念

3. **混合策略**
   ```javascript
   // 伪代码示例
   if (query.includes("分析") || query.includes("深入") || query.length > 50) {
     mode = "expert";
   } else {
     mode = "fast";
   }
   ```

## 工具参数

### web_search 完整参数

```typescript
{
  query: string;              // 搜索查询（必需）
  mode?: "fast" | "expert";   // 搜索模式（可选，默认 fast）
  max_results?: number;       // 结果数量 1-50（可选，默认 10）
  allowed_domains?: string[]; // 限制域名（可选，最多 5 个）
  excluded_domains?: string[]; // 排除域名（可选，最多 5 个）
  return_format?: "markdown" | "json"; // 输出格式（可选，默认 markdown）
  structured?: boolean;       // 结构化输出（可选，默认 true）
}
```

## 测试

运行测试脚本验证模式配置：

```bash
./test-search-modes.sh
```

这将测试两种模式是否正常工作。
