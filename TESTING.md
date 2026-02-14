# 测试指南

## 第一步：配置环境变量

### 1. 获取 xAI API Key

访问 https://console.x.x.ai 获取你的 API key

### 2. 创建 .env 文件

```bash
cp .env.example .env
```

### 3. 编辑 .env 文件

```bash
# 编辑 .env 文件，填入你的 API key
nano .env
```

将 `your-api-key-here` 替换为你的实际 API key：

```
XAI_API_KEY=xai-xxxxx-xxxxx-xxxxx
XAI_BASE_URL=https://api.x.ai/v1
XAI_MODEL=grok-4-1-fast-reasoning
```

**注意**: `XAI_BASE_URL` 和 `XAI_MODEL` 有默认值，通常不需要修改。详见 [CONFIG.md](CONFIG.md)

## 第二步：构建项目

```bash
npm run build
```

## 第三步：运行测试

```bash
./test-manual.sh
```

这将验证：
- ✅ 环境变量配置正确
- ✅ 构建产物存在
- ✅ 服务器可以启动

## 第四步：配置到 Claude Code

测试通过后，可以配置到 Claude Code：

### 方法 1: 使用 claude-code CLI

```bash
claude-code add-mcp xai node /Users/teemola3a/Projects/nekoland/temp/xai-mcp-server/dist/index.js
```

### 方法 2: 手动配置

编辑 Claude Code 配置文件：

**macOS/Linux**: `~/.config/claude-code/config.json`
**Windows**: `%APPDATA%\claude-code\config.json`

添加：

```json
{
  "mcpServers": {
    "xai": {
      "command": "node",
      "args": ["/Users/teemola3a/Projects/nekoland/temp/xai-mcp-server/dist/index.js"],
      "env": {
        "XAI_API_KEY": "your-actual-api-key"
      }
    }
  }
}
```

## 常见问题

### Q: 测试时报错 "XAI_API_KEY not configured"
**A**: 确保 .env 文件中的 API key 已正确填写，不是 "your-api-key-here"

### Q: 如何更改 API 地址？
**A**: 在 .env 文件中设置 `XAI_BASE_URL`，详见 [CONFIG.md](CONFIG.md)

### Q: 如何选择不同的模型？
**A**: 在 .env 文件中设置 `XAI_MODEL`，详见 [CONFIG.md](CONFIG.md) 的模型对比表

### Q: 服务器启动失败
**A**: 检查控制台错误信息，常见问题：
- API key 无效
- 网络连接问题
- API 地址配置错误
- 模型名称错误

## 测试清单

- [ ] 配置 .env 文件
- [ ] 运行 `npm run build` 成功
- [ ] 运行 `./test-manual.sh` 通过
- [ ] 配置到 Claude Code
- [ ] 在 Claude Code 中测试工具

完成所有测试后，即可开始使用！
