# xAI MCP 服务器

集成 xAI Grok API 的 MCP 服务器，提供增强的网页搜索和抓取功能。

[English](README.md) | [中文](README.zh.md) | [日本語](README.ja.md)

## ✨ 功能特性

- **🔍 web_search**: 实时网页搜索，支持智能查询优化
  - 意图检测 (factual/analytical/news/social)
  - 多语言源优先级 (en/ja/zh)
  - 自动参数调优 (temperature, max tokens)
  - 内联引用支持
  - X/Twitter 集成，获取实时社交数据

- **📄 web_fetch**: 智能网页内容提取
  - 纯 Prompt Engineering 方案（无需外部 HTML 解析）
  - 利用 Grok 内置的 `browse_page` 工具
  - 自动 JS 渲染
  - 忽略弹窗、Cookie 横幅、广告
  - 结构化 Markdown 输出

- **⚙️ config_manager**: 在 xAI 和内置工具之间切换
  - 启用/禁用 xAI 工具 (mcp__xai__web_search, mcp__xai__web_fetch)
  - 启用/禁用 Claude 内置的 WebSearch/WebFetch
  - 查看当前配置状态

- **🎨 可定制 Prompt**: 所有 prompt 可通过环境变量自定义
  - 无需修改代码
  - 便于 A/B 测试和迭代
  - 参见 [PROMPTS.md](PROMPTS.md) 查看默认值

---

## 🏗️ 架构

### 系统概览

```
┌─────────────────────────────────────────────────────────────┐
│                  Claude Code / Desktop                      │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              MCP 协议层                              │   │
│  └─────────────────────┬───────────────────────────────┘   │
│                        │                                   │
│         ┌──────────────▼────────────┐                     │
│         │     xAI MCP Server        │                     │
│         │       (TypeScript)        │                     │
│         └────────────┬──────────────┘                     │
│                      │                                     │
│    ┌─────────────────┼─────────────────┐                  │
│    │                 │                 │                  │
│┌───▼─────┐    ┌─────▼─────┐    ┌──────▼────┐            │
││  查询    │    │   Prompt   │    │   配置    │            │
││ 优化器   │    │   配置     │    │  管理器   │            │
│└────┬────┘    └─────┬─────┘    └──────┬────┘            │
│     │               │                 │                  │
│     │        ┌──────▼──────┐         │                  │
│     │        │   意图      │         │                  │
│     │        │   检测      │         │                  │
│     │        │ (factual/   │         │                  │
│     │        │ analytical/ │         │                  │
│     │        │   news/     │         │                  │
│     │        │   social)   │         │                  │
│     │        └──────┬──────┘         │                  │
│     │               │                ┌────▼──────────────┤
│     │        ┌──────▼────────────────┤ Claude Code      │
│     │        │  系统 Prompt          │ 设置文件         │
│     │        │  生成器               │ (~/.claude/      │
│     │        │                       │  settings.json)  │
│     │        └──────┬────────────────┴────┬─────────────┘
│     │               │                      │
│     │        ┌──────▼──────────────┐       │
│     │        │   xAI API 客户端    │       │
│     │        │   (grok-4-1-fast)   │       │
│     │        └──────┬──────────────┘       │
│     └───────────────┼──────────────────────┘
│                     │
│         ┌───────────▼───────────┐
│         │   xAI API (api.x.ai)  │
│         │   • web_search        │
│         │   • x_search          │
│         │   • browse_page       │
│         └───────────────────────┘
```

### 组件详情

#### 1. 查询优化器 (`src/utils/query-optimizer.ts`)

分析用户查询并自动优化参数：

- **意图检测**: 将查询分类为：
  - `factual` - 直接的事实性问题（默认）
  - `analytical` - 研究、比较、分析
  - `news` - 最新/突发新闻
  - `social` - Twitter/X、热门话题

- **语言检测**: 检测查询语言 (zh/ja/en)
- **参数优化**:
  - Temperature: 0 (factual/news) → 0.1-0.2 (analytical/social)
  - Max Tokens: 根据意图 1000-4000

#### 2. Prompt 配置 (`src/utils/prompt-config.ts`)

外置 prompt 系统，便于自定义：

- **基础系统 Prompt**: 核心搜索助手角色
- **意图特定指令**: 不同查询类型的指导
- **语言优先级模板**: 多语言源排序
- **子查询建议**: 后续查询格式（仅 analytical）
- **抓取指令**: 网页抓取指令

所有 prompt 可通过环境变量配置（参见 [PROMPTS.md](PROMPTS.md)）。

#### 3. xAI API 客户端 (`src/utils/xai-client.ts`)

xAI SDK 的封装：

- **webSearch()**: 执行网页搜索，支持：
  - 内联引用
  - 域名过滤（允许/排除）
  - X/Twitter 集成（x_search 工具）
  - 图片/视频理解

- **webFetch()**: 提取网页内容：
  - 使用 Grok 的 `browse_page` 工具
  - 纯 Prompt Engineering（无 HTML 解析）
  - 返回结构化 Markdown

#### 4. 配置管理器 (`src/tools/config-manager.ts`)

管理 Claude Code 设置：

- **切换 xAI 工具**: 在允许列表中添加/移除 `mcp__xai__web_search` 和 `mcp__xai__web_fetch`
- **切换内置工具**: 启用/禁用 `WebSearch` 和 `WebFetch`
- **作用域**: 用户 (`~/.claude/settings.json`) 或项目 (`.claude/settings.json`)

---

## 🔧 工具切换指南

### 理解工具

| 工具 | 提供者 | 工具名称 | 权限类型 |
|------|--------|----------|----------|
| xAI 网页搜索 | xAI MCP | `mcp__xai__web_search` | allow list |
| xAI 网页抓取 | xAI MCP | `mcp__xai__web_fetch` | allow list |
| 内置 WebSearch | Claude Code | `WebSearch` | allow/deny list |
| 内置 WebFetch | Claude Code | `WebFetch` | allow/deny list |

### 配置状态

#### 状态 1: 默认（无配置）
```
所有工具可用
├── 内置 WebSearch: ✅ 可用
├── 内置 WebFetch: ✅ 可用
├── xAI 网页搜索: ⚠️ 未显式允许（可能仍可工作）
└── xAI 网页抓取: ⚠️ 未显式允许（可能仍可工作）
```
**结果**: 内置工具优先

#### 状态 2: 最佳配置 ✅
```
所有工具可用
├── 内置 WebSearch: ❌ 已禁用（在 deny list）
├── 内置 WebFetch: ❌ 已禁用（在 deny list）
├── xAI 网页搜索: ✅ 已允许（在 allow list）
└── xAI 网页抓取: ✅ 已允许（在 allow list）
```
**结果**: 仅 xAI 工具，最佳体验

#### 状态 3: 使用内置工具
```
所有工具可用
├── 内置 WebSearch: ✅ 可用
├── 内置 WebFetch: ✅ 可用
├── xAI 网页搜索: ❌ 已从 allow list 移除
└── xAI 网页抓取: ❌ 已从 allow list 移除
```
**结果**: 仅内置工具

### 如何配置

#### 选项 1: 使用 config_manager 工具

```typescript
// 检查当前状态
{ "action": "status", "scope": "user" }

// 切换到 xAI（推荐）
{ "action": "disable_builtin", "scope": "user" }
{ "action": "enable_xai", "scope": "user" }

// 切换回内置工具
{ "action": "disable_xai", "scope": "user" }
{ "action": "enable_builtin", "scope": "user" }
```

#### 选项 2: 手动配置

编辑 `~/.claude/settings.json`:

**使用 xAI 工具（推荐）:**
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

**使用内置工具:**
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

### 使用哪个工具？

| 使用场景 | 推荐工具 | 原因 |
|----------|----------|------|
| 通用网页搜索 | xAI 网页搜索 | 更好的实时结果，多语言 |
| 新闻/时事 | xAI 网页搜索 (news 模式) | 最新信息，引用支持 |
| 社交媒体趋势 | xAI 网页搜索 + X 搜索 | 直接 X/Twitter 集成 |
| 简单事实查询 | 两者皆可 | 都能很好工作 |
| 复杂研究 | xAI 网页搜索 (analytical 模式) | 结构化分析，子查询建议 |
| 网页内容提取 | xAI 网页抓取 | 更好的 JS 渲染，更清晰的输出 |
| 文档查找 | xAI 网页抓取 | 保留结构，忽略广告 |

---

## 🚀 快速开始

### 1. 配置并测试

```bash
# 运行快速启动脚本
./quickstart.sh
```

这将：
- ✅ 创建 `.env` 配置
- ✅ 构建项目
- ✅ 运行基本测试

### 2. 验证配置

```bash
# 检查配置并测试 API 连接
./check-config.sh
```

这将验证：
- ✅ 环境变量设置正确
- ✅ API 密钥有效
- ✅ 可以连接到 xAI API

### 3. 添加到 Claude Code

```bash
# 测试成功后
claude-code add-mcp xai node $(pwd)/dist/index.js
```

### 4. 配置工具切换（推荐）

```bash
# 使用 config_manager 工具切换到 xAI
# 这将禁用内置工具并启用 xAI 工具
```

---

## 📖 文档

- **[PROMPTS.md](PROMPTS.md)** - 默认 prompt 模板（快速参考）
- **[PROMPT_CONFIG.md](PROMPT_CONFIG.md)** - Prompt 自定义指南
- **[TESTING.md](TESTING.md)** - 完整测试指南
- **[USAGE.md](USAGE.md)** - 详细使用文档
- **[UPDATE.md](UPDATE.md)** - 代码更新和维护指南
- **[CONFIG.md](CONFIG.md)** - 配置选项
- **[.env.example](.env.example)** - 环境配置模板

---

## 🛠️ 手动安装

<details>
<summary>点击展开</summary>

```bash
# 安装依赖
npm install

# 构建项目
npm run build

# 配置环境
cp .env.example .env
# 编辑 .env 并添加你的 XAI_API_KEY
```

</details>

---

## 📋 要求

- Node.js 20+
- xAI API 密钥 ([在此获取](https://console.x.x.ai))

---

## 🎯 工具参数

### web_search

**用途**: 实时网页搜索，支持智能优化

**参数**:
- `query` (必需): 搜索查询
- `locale` (可选): 语言优先级（如 `"ja,en,zh"`）
- `temperature` (可选): 0-2，默认根据意图变化
- `max_output_tokens` (可选): 最大响应 token 数，默认根据意图变化
- `allowed_domains` (可选): 仅搜索这些域名（最多 5 个）
- `excluded_domains` (可选): 排除这些域名（最多 5 个）
- `include_x_search` (可选): 包含 X/Twitter 搜索（默认: false）
- `x_from_date` (可选): X 搜索开始日期 (YYYY-MM-DD)
- `x_to_date` (可选): X 搜索结束日期 (YYYY-MM-DD)
- `x_allowed_handles` (可选): 仅这些 X 账号（最多 10 个）
- `x_excluded_handles` (可选): 排除这些 X 账号（最多 10 个）
- `web_image_understanding` (可选): 启用图片分析（默认: false）
- `x_image_understanding` (可选): 启用 X 帖子中的图片分析（默认: false）
- `x_video_understanding` (可选): 启用 X 帖子中的视频分析（默认: false）
- `return_format` (可选): "markdown" 或 "json"（默认: markdown）

**环境变量**:
- `XAI_DEFAULT_LOCALE`: 默认语言优先级（默认: "en,ja,zh"）
- `XAI_EXCLUDED_DOMAINS`: 默认排除域名（逗号分隔）
- `XAI_DEBUG`: 启用调试日志（true/false）

### web_fetch

**用途**: 提取网页内容，自动 JS 渲染

**参数**:
- `url` (必需): 要抓取的 URL

**特性**:
- 自动 JavaScript 渲染（通过 Grok 的 browse_page）
- 忽略弹窗、Cookie 横幅、广告
- 保留文档结构
- 返回 Markdown 格式

### config_manager

**用途**: 在 xAI 和内置工具之间切换

**参数**:
- `action` (必需): 要执行的操作
  - `status`: 显示当前配置
  - `enable_xai`: 将 xAI 工具添加到 allow list
  - `disable_xai`: 从 allow list 移除 xAI 工具
  - `enable_builtin`: 启用内置 WebSearch/WebFetch
  - `disable_builtin`: 禁用内置 WebSearch/WebFetch
  - `view_prompts`: 显示 prompt 配置
- `scope` (可选, 默认="user"): 配置作用域
  - `user`: 修改 `~/.claude/settings.json`
  - `project`: 修改当前项目的 `.claude/settings.json`

---

## 🎨 自定义 Prompt

所有 prompt 可通过环境变量自定义，无需修改代码。

### 快速示例

**示例 1: 让 factual 响应极其简洁**
```json
{
  "env": {
    "XAI_PROMPT_INTENT_FACTUAL": "用恰好 1 句话回答。不要前言。"
  }
}
```

**示例 2: 增强分析结构**
```json
{
  "env": {
    "XAI_PROMPT_INTENT_ANALYTICAL": "提供全面分析：\n\n## 执行摘要\n2-3 句概述\n\n## 关键发现\n- 发现 1\n- 发现 2\n\n## 详细分析\n深入分解\n\n## 建议\n可操作的后续步骤"
  }
}
```

参见 [PROMPTS.md](PROMPTS.md) 查看所有可用 prompt 和默认值。

---

## 🔧 Claude Desktop 配置

<details>
<summary>点击展开</summary>

添加到 `claude_desktop_config.json`:

**基本配置:**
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

**完整配置，包含自定义模型和 prompt:**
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
        "XAI_PROMPT_INTENT_ANALYTICAL": "你的自定义指令..."
      }
    }
  }
}
```

</details>

---

## 🐛 故障排除

参见 [TESTING.md](TESTING.md) 查看常见问题和解决方案。

### 常见问题

**问题**: 工具在 Claude Code 中不可用
- **解决方案**: 运行 `config_manager action: status` 并确保工具已正确启用

**问题**: xAI 工具已启用但不工作
- **解决方案**: 配置更改后重启 Claude Code

**问题**: 仍在使用内置工具
- **解决方案**: 确保内置工具在 `deny` 列表中

---

## 📄 许可证

MIT
