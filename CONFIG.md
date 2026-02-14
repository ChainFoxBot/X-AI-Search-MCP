# 环境变量配置说明

## 必需配置

### XAI_API_KEY
你的 xAI API Key，从 https://console.x.x.ai 获取

```bash
XAI_API_KEY=xai-xxxxx-xxxxx-xxxxx
```

## 可选配置

### XAI_BASE_URL
API 基础地址，默认为 `https://api.x.ai/v1`

使用场景：
- 使用代理服务器
- 使用自托管 API
- 测试环境

```bash
XAI_BASE_URL=https://api.x.ai/v1
```

### XAI_MODEL
用于搜索和抓取的 Grok 模型，默认为 `grok-4-1-fast-reasoning`

可选模型：
- `grok-4-1-fast-reasoning` - 推荐，速度快，支持工具调用 (2M 上下文)
- `grok-4-fast-reasoning` - 快速推理模型 (2M 上下文)
- `grok-4` - 高级推理模型 (256K 上下文)
- `grok-code-fast-1` - 代码优化模型 (256K 上下文)

```bash
XAI_MODEL=grok-4-1-fast-reasoning
```

## 配置示例

### 基础配置（使用默认值）
```bash
XAI_API_KEY=xai-xxxxx-xxxxx-xxxxx
```

### 完整配置
```bash
XAI_API_KEY=xai-xxxxx-xxxxx-xxxxx
XAI_BASE_URL=https://api.x.ai/v1
XAI_MODEL=grok-4-1-fast-reasoning
```

### 使用代理
```bash
XAI_API_KEY=xai-xxxxx-xxxxx-xxxxx
XAI_BASE_URL=https://your-proxy.com/api/v1
XAI_MODEL=grok-4-1-fast-reasoning
```

## 模型选择建议

| 模型 | 速度 | 准确性 | 成本 | 推荐场景 |
|------|------|--------|------|----------|
| grok-4-1-fast-reasoning | ⚡⚡⚡ | ⭐⭐⭐⭐ | 💰 | 默认选择，平衡性能 |
| grok-4-fast-reasoning | ⚡⚡⚡ | ⭐⭐⭐⭐ | 💰 | 类似 4.1，快速响应 |
| grok-4 | ⚡ | ⭐⭐⭐⭐⭐ | 💰💰💰 | 需要最高准确性 |
| grok-code-fast-1 | ⚡⚡⚡ | ⭐⭐⭐ | 💰 | 代码相关搜索 |

## 注意事项

1. **API Key 安全**：不要将 .env 文件提交到版本控制
2. **模型可用性**：确保你的 API key 有权限访问选定的模型
3. **成本控制**：不同模型价格不同，查看 https://x.ai/api 了解定价
4. **网络要求**：确保能访问 API 地址，或配置代理
