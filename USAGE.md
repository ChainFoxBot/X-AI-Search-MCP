# xAI MCP Server - 使用指南

## 快速开始

### 1. 安装依赖

```bash
npm install
npm run build
```

### 2. 配置环境变量

创建 `.env` 文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件（**必需**）：

```bash
# 必需：你的 xAI API Key
XAI_API_KEY=xai-xxxxx-xxxxx-xxxxx

# 可选：API 地址（默认 https://api.x.ai/v1）
XAI_BASE_URL=https://api.x.ai/v1

# 可选：模型选择（默认 grok-4-1-fast-reasoning）
XAI_MODEL=grok-4-1-fast-reasoning
```

**获取 API Key**: https://console.x.x.ai

**配置说明**: 详见 [CONFIG.md](CONFIG.md)

### 3. 在 Claude Desktop 中配置

编辑 `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) 或相应配置文件：

```json
{
  "mcpServers": {
    "xai": {
      "command": "node",
      "args": ["/Users/teemola3a/Projects/nekoland/temp/xai-mcp-server/dist/index.js"],
      "env": {
        "XAI_API_KEY": "your-xai-api-key"
      }
    }
  }
}
```

### 4. 重启 Claude Desktop

配置完成后重启 Claude Desktop，即可使用 xAI 工具。

## 工具说明

### web_search

**功能**：使用 xAI Grok 进行实时网络搜索

**参数**：
- `query` (必需): 搜索关键词
- `mode` (可选, 默认"fast"): 搜索模式
  - `fast`: 快速模式，适合简单查询，成本低
  - `expert`: 专家模式，适合复杂查询，更全面
- `max_results` (可选, 默认10): 返回结果数量 (1-50)
- `allowed_domains` (可选): 仅搜索指定域名 (最多5个)
- `excluded_domains` (可选): 排除指定域名 (最多5个)
- `return_format` (可选, 默认"markdown"): 输出格式 ("markdown" | "json")
- `structured` (可选, 默认true): 使用结构化输出

**示例**：
```
# 快速搜索（默认）
使用 web_search 搜索最新的 TypeScript 5.0 特性

# 专家模式搜索
使用 web_search 的 expert 模式深入分析 React 19 新特性
```

### web_fetch

**功能**：智能抓取网页内容，支持动态页面自动回退到 Vision API

**参数**：
- `url` (必需): 要抓取的 URL
- `format` (可选, 默认"markdown"): 输出格式 ("markdown" | "json" | "text")
- `structured` (可选, 默认true): 使用结构化输出
- `force_vision` (可选, 默认false): 强制使用 Vision API
- `timeout` (可选, 默认30000): 超时时间（毫秒）

**示例**：
```
使用 web_fetch 抓取 https://example.com 的内容
```

## 高级功能

### 1. 结构化输出

启用 `structured: true` 时，返回类型安全的数据：

**web_search**:
```json
{
  "results": [
    {
      "title": "文章标题",
      "url": "https://...",
      "snippet": "内容摘要",
      "date": "2026-02-14",
      "source": "来源"
    }
  ],
  "total": 10,
  "query": "搜索词",
  "sources": ["来源1", "来源2"]
}
```

**web_fetch**:
```json
{
  "title": "页面标题",
  "main_content": "主要内容（Markdown 格式）",
  "links": [
    { "text": "链接文本", "url": "https://..." }
  ],
  "images": [
    { "alt": "图片描述", "src": "https://..." }
  ],
  "metadata": {
    "description": "页面描述",
    "keywords": "关键词"
  }
}
```

### 2. 动态页面检测

web_fetch 会自动检测以下类型的动态页面：
- React/Vue/Angular 单页应用
- Next.js/Nuxt.js 应用
- 服务端渲染应用
- JavaScript 重度使用页面

检测到动态页面时，自动回退到 xAI Vision API。

### 3. 域名过滤

```javascript
// 仅搜索特定域名
{
  "query": "React 19",
  "allowed_domains": ["react.dev", "github.com"]
}

// 排除某些域名
{
  "query": "TypeScript tutorial",
  "excluded_domains": ["w3schools.com"]
}
```

## 错误处理

### 常见错误码

- `INVALID_KEY`: API key 无效或过期
  - **解决方案**: 检查 XAI_API_KEY 环境变量

- `QUOTA_EXCEEDED`: API 配额已用完
  - **解决方案**: 等待配额重置或升级套餐

- `TIMEOUT`: 请求超时
  - **解决方案**: 增加 timeout 参数值

- `NO_RESULTS`: 搜索无结果
  - **解决方案**: 调整搜索关键词

- `NETWORK_ERROR`: 网络错误
  - **解决方案**: 检查网络连接

## 使用建议

1. **实时信息查询**: 使用 web_search 获取新闻、事件等实时数据
2. **复杂页面抓取**: 对于动态页面，让系统自动选择 HTTP 或 Vision API
3. **结构化数据处理**: 启用 structured 输出确保数据格式一致性
4. **性能优化**: 对于静态页面，禁用 force_vision 以获得更快速度

## 与内置工具对比

| 特性 | xAI MCP | Claude 内置 WebSearch |
|------|---------|----------------------|
| 实时数据 | ✅ | ✅ |
| 域名过滤 | ✅ | ❌ |
| 结构化输出 | ✅ | ❌ |
| Vision 回退 | ✅ | ❌ |
| 自定义参数 | ✅ | ❌ |

## 调试

启用调试日志：

```bash
DEBUG=xai-mcp:* npm start
```

## 常见问题

**Q: 为什么有些页面抓取失败？**
A: 可能是动态页面，尝试设置 `force_vision: true`

**Q: 搜索结果不够准确？**
A: 尝试使用域名过滤或增加 max_results 数量

**Q: API 调用很慢？**
A: 对于静态页面，禁用 structured 输出可略微提升速度

**Q: 如何更换模型？**
A: 在 .env 文件中设置 `XAI_MODEL`，详见 [CONFIG.md](CONFIG.md)

**Q: 如何使用代理？**
A: 在 .env 文件中设置 `XAI_BASE_URL` 为你的代理地址

## 支持

- GitHub Issues: [项目地址]
- 文档: [文档地址]
- xAI API 文档: https://docs.x.ai
