# v1.1.0 - 可配置化更新

## 新增功能

### ⚙️ 可配置 API 地址和模型

现在支持通过环境变量配置：

- `XAI_BASE_URL` - API 基础地址（默认: `https://api.x.ai/v1`）
- `XAI_MODEL` - Grok 模型选择（默认: `grok-4-1-fast-reasoning`）

### 📚 新增配置文档

- **CONFIG.md** - 详细的配置说明，包括：
  - 所有环境变量说明
  - 模型对比表
  - 代理配置示例
  - 成本和性能建议

### 🔧 环境变量模板

更新了 `.env.example`，包含所有可配置项和说明：

```bash
XAI_API_KEY=your-api-key-here           # 必需
XAI_BASE_URL=https://api.x.ai/v1        # 可选
XAI_MODEL=grok-4-1-fast-reasoning       # 可选
```

## 使用场景

### 1. 更换模型
```bash
# 使用 grok-4 获得更高准确性（成本更高）
XAI_MODEL=grok-4

# 使用 grok-code-fast-1 进行代码相关搜索
XAI_MODEL=grok-code-fast-1
```

### 2. 使用代理
```bash
# 通过自定义代理访问 xAI API
XAI_BASE_URL=https://your-proxy.com/api/v1
```

### 3. 测试环境
```bash
# 指向测试环境的 API
XAI_BASE_URL=https://test-api.x.ai/v1
```

## 兼容性

- ✅ 向后兼容：不配置 `XAI_BASE_URL` 和 `XAI_MODEL` 时使用默认值
- ✅ 现有配置无需修改即可继续使用
- ✅ 所有测试脚本已更新支持新配置

## 文件变更

- `src/utils/xai-client.ts` - 新增 baseUrl 和 model 配置读取
- `.env.example` - 添加新配置项说明
- `CONFIG.md` - 新增配置详细文档
- `README.md` - 更新配置说明
- `TESTING.md` - 更新测试说明
- `USAGE.md` - 更新使用指南

## 升级指南

如果你已经配置了项目，只需：

1. 拉取最新代码
2. 重新构建：`npm run build`
3. （可选）在 `.env` 中添加 `XAI_BASE_URL` 或 `XAI_MODEL` 自定义配置

无需修改现有配置即可继续使用！
