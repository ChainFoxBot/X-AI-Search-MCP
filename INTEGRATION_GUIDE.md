# MCP 集成指南

本指南说明如何将 xAI MCP Server 添加到 Claude Code 或 Claude Desktop。

## 方式一：Claude Code（推荐）

### 1. 确认项目已构建

```bash
# 确保在项目目录
cd /Users/teemola3a/Projects/nekoland/temp/xai-mcp-server

# 确认构建产物存在
ls dist/index.js
# 应该显示：dist/index.js
```

### 2. 添加 MCP 服务器

```bash
claude-code add-mcp xai node /Users/teemola3a/Projects/nekoland/temp/xai-mcp-server/dist/index.js
```

或者使用相对路径（如果当前在项目目录）：

```bash
claude-code add-mcp xai node $(pwd)/dist/index.js
```

### 3. 验证安装

```bash
# 查看已安装的 MCP 服务器
claude-code list-mcp

# 应该看到：
# xai - node /Users/teemola3a/Projects/nekoland/temp/xai-mcp-server/dist/index.js
```

### 4. 测试使用

在 Claude Code 中直接使用：

```
使用 web_search 搜索最新的 TypeScript 5.0 特性
```

或者指定 expert 模式：

```
使用 web_search 的 expert 模式深入分析 React 19 新特性
```

### 5. 环境变量说明

Claude Code 会自动读取 `.env` 文件中的配置：

```bash
# .env 文件内容
XAI_API_KEY=xai-xxxxx...
XAI_MODEL_FAST=grok-4-1-fast-non-reasoning
XAI_MODEL_EXPERT=grok-4-1-fast-reasoning
```

**重要**：Claude Code 会从项目根目录的 `.env` 文件加载环境变量。

**配置说明**：
- `XAI_API_KEY`（必需）：你的 xAI API key
- `XAI_MODEL_FAST`（可选）：Fast 模式使用的模型，默认 `grok-4-1-fast-non-reasoning`
- `XAI_MODEL_EXPERT`（可选）：Expert 模式使用的模型，默认 `grok-4-1-fast-reasoning`
- `XAI_BASE_URL`（可选）：API 地址，默认 `https://api.x.ai/v1`

## 方式二：Claude Desktop

### 1. 找到配置文件位置

**macOS**:
```bash
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows**:
```
%APPDATA%\Claude\claude_desktop_config.json
```

**Linux**:
```
~/.config/Claude/claude_desktop_config.json
```

### 2. 编辑配置文件

打开或创建 `claude_desktop_config.json`：

```json
{
  "mcpServers": {
    "xai": {
      "command": "node",
      "args": ["/Users/teemola3a/Projects/nekoland/temp/xai-mcp-server/dist/index.js"],
      "env": {
        "XAI_API_KEY": "xai-your-api-key-here",
        "XAI_MODEL_FAST": "grok-4-1-fast-non-reasoning",
        "XAI_MODEL_EXPERT": "grok-4-1-fast-reasoning"
      }
    }
  }
}
```

**注意**：
- 替换 `XAI_API_KEY` 为你的实际 API key
- 路径必须是绝对路径
- 环境变量直接在配置中设置

### 3. 重启 Claude Desktop

- macOS: `Cmd + Q` 完全退出，然后重新打开
- Windows: 关闭所有 Claude 窗口，重新打开
- Linux: 关闭应用，重新打开

### 4. 验证安装

在 Claude Desktop 中：

1. 点击右下角的设置图标
2. 找到 "MCP Servers" 或 "工具" 部分
3. 应该能看到 `xai` 服务器和 `web_search`、`web_fetch` 工具

### 5. 测试使用

在 Claude Desktop 对话中：

```
使用 web_search 搜索最新的 AI 新闻
```

## 环境变量管理建议

### 方式 A：使用 .env 文件（推荐用于 Claude Code）

```bash
# 项目根目录的 .env 文件
XAI_API_KEY=xai-xxxxx...
XAI_MODEL_FAST=grok-4-1-fast-non-reasoning
XAI_MODEL_EXPERT=grok-4-1-fast-reasoning
```

### 方式 B：直接配置环境变量（用于 Claude Desktop）

在 `claude_desktop_config.json` 中：

```json
{
  "mcpServers": {
    "xai": {
      "command": "node",
      "args": ["/path/to/dist/index.js"],
      "env": {
        "XAI_API_KEY": "xai-xxxxx...",
        "XAI_MODEL_FAST": "grok-4-1-fast-non-reasoning",
        "XAI_MODEL_EXPERT": "grok-4-1-fast-reasoning"
      }
    }
  }
}
```

## 多环境配置

### 开发环境

```json
{
  "mcpServers": {
    "xai-dev": {
      "command": "node",
      "args": ["/path/to/xai-mcp-server/dist/index.js"],
      "env": {
        "XAI_API_KEY": "dev-api-key",
        "XAI_MODEL_FAST": "grok-4-1-fast-non-reasoning",
        "XAI_MODEL_EXPERT": "grok-4-1-fast-reasoning"
      }
    }
  }
}
```

### 生产环境

```json
{
  "mcpServers": {
    "xai-prod": {
      "command": "node",
      "args": ["/path/to/xai-mcp-server/dist/index.js"],
      "env": {
        "XAI_API_KEY": "prod-api-key",
        "XAI_MODEL_FAST": "grok-4-1-fast-non-reasoning",
        "XAI_MODEL_EXPERT": "grok-4-1-fast-reasoning"
      }
    }
  }
}
```

## 故障排除

### 问题 1：MCP 服务器未显示

**解决方案**：
1. 确认 `dist/index.js` 文件存在
2. 检查配置文件 JSON 格式是否正确
3. 完全重启 Claude Code/Desktop

### 问题 2：API Key 无效

**解决方案**：
1. 检查 `.env` 文件中的 API key
2. 或检查 `claude_desktop_config.json` 中的环境变量
3. 验证 API key 是否正确：`./check-config.sh`

### 问题 3：工具调用失败

**解决方案**：
1. 运行测试脚本：`./test-api.sh`
2. 检查日志输出
3. 验证网络连接

### 问题 4：Claude Code 无法读取 .env

**解决方案**：

创建一个启动脚本：

```bash
#!/bin/bash
# start-xai-mcp.sh

cd /Users/teemola3a/Projects/nekoland/temp/xai-mcp-server
export $(cat .env | grep -v '^#' | xargs)
node dist/index.js
```

然后配置：

```json
{
  "mcpServers": {
    "xai": {
      "command": "/path/to/start-xai-mcp.sh",
      "args": []
    }
  }
}
```

## 快速命令参考

```bash
# Claude Code
claude-code add-mcp xai node $(pwd)/dist/index.js
claude-code list-mcp
claude-code remove-mcp xai

# 测试
./test-api.sh
./test-search-modes.sh
./check-config.sh

# 构建
npm run build
npm run dev  # watch mode
```

## 下一步

1. ✅ 选择集成方式（Claude Code 或 Desktop）
2. ✅ 按照上述步骤配置
3. ✅ 重启应用
4. ✅ 测试工具调用

完成！你现在可以在 Claude 中使用 xAI 的搜索和抓取功能了。
