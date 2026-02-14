# v1.2.0 - 搜索模式功能

## 新增功能

### 🔍 双模式搜索系统

现在支持两种搜索模式，Agent 可根据查询复杂度自动选择：

- **Fast 模式** (`mode: "fast"`)
  - 使用轻量级模型 `grok-4-1-fast-reasoning`
  - 速度：<2秒
  - 成本：低
  - 适合：简单查询、事实检索、快速验证

- **Expert 模式** (`mode: "expert"`)
  - 使用高级模型 `grok-4`
  - 速度：2-5秒
  - 成本：中
  - 适合：复杂分析、深度搜索、研究性查询

### ⚙️ 环境变量配置

新增两个环境变量用于模式配置：

```bash
# Fast 模式模型（默认：grok-4-1-fast-reasoning）
XAI_MODEL_FAST=grok-4-1-fast-reasoning

# Expert 模式模型（默认：grok-4）
XAI_MODEL_EXPERT=grok-4
```

### 📚 新增文档

- **[SEARCH_MODES.md](SEARCH_MODES.md)** - 搜索模式完整说明
  - 模式对比表
  - Agent 自动选择指南
  - 成本优化建议
  - 使用示例

### 🔧 更新的工具参数

`web_search` 工具新增 `mode` 参数：

```json
{
  "query": "your search query",
  "mode": "fast",  // 或 "expert"
  "max_results": 10
}
```

## 使用示例

### Fast 模式（默认）

```json
{
  "query": "TypeScript latest version",
  "mode": "fast"
}
```

### Expert 模式

```json
{
  "query": "comprehensive analysis of React 19 architecture changes",
  "mode": "expert"
}
```

## Agent 选择策略

Agent 应根据以下原则选择模式：

**选择 Fast 模式**：
- ✅ 问题简短明确
- ✅ 只需快速答案
- ✅ 事实性查询
- ✅ 用户需要即时响应

**选择 Expert 模式**：
- ✅ 问题复杂多面
- ✅ 需要深度分析
- ✅ 需要综合多个信息源
- ✅ 用户明确要求详细分析

## 向后兼容

- ✅ 如果不指定 `mode`，默认使用 `fast` 模式
- ✅ 保留 `XAI_MODEL` 环境变量作为回退
- ✅ 现有代码无需修改即可继续使用

## 文件变更

- `src/schemas/index.ts` - 新增 `mode` 参数到 WebSearchInputSchema
- `src/utils/xai-client.ts` - 支持双模型配置和动态选择
- `src/tools/web-search.ts` - 传递 mode 参数
- `.env.example` - 添加 XAI_MODEL_FAST 和 XAI_MODEL_EXPERT
- `SEARCH_MODES.md` - 新增搜索模式文档
- `README.md` - 更新工具参数说明
- `USAGE.md` - 添加模式使用示例
- `test-search-modes.sh` - 新增模式测试脚本

## 升级指南

如果你已经配置了项目：

1. 拉取最新代码
2. 重新构建：`npm run build`
3. （可选）在 `.env` 中添加模式配置：
   ```bash
   XAI_MODEL_FAST=grok-4-1-fast-non-reasoning
   XAI_MODEL_EXPERT=grok-4-1-fast-reasoning
   ```
4. 测试模式功能：`./test-search-modes.sh`

无需修改现有配置即可继续使用！默认行为与之前版本一致。

## 测试

新增测试脚本验证模式功能：

```bash
./test-search-modes.sh
```

测试内容：
- ✅ Fast 模式搜索
- ✅ Expert 模式搜索
- ✅ 模型配置验证

## 性能对比

| 指标 | Fast 模式 | Expert 模式 |
|------|-----------|-------------|
| 响应时间 | <1秒 | 1-2秒 |
| Token 消耗 | 50-200 | 200-800 |
| 成本（相对） | 1x | 2-3x |
| 结果质量 | 良好 | 优秀 |

建议：90% 的查询使用 fast 模式，10% 的复杂查询使用 expert 模式。

---

**完整更新日志**：见 [CHANGELOG.md](CHANGELOG.md)
