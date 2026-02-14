# 更新指南

## 开发流程

### 1. 修改代码

```bash
# 编辑 TypeScript 源码
vim src/tools/web-search.ts
# 或
vim src/utils/xai-client.ts
```

### 2. 重新构建

```bash
npm run build
```

### 3. 测试更新

```bash
# 测试 API 连接和工具
./test-api.sh

# 测试服务器启动
./test-manual.sh
```

### 4. 重启 MCP 服务

**如果配置在 Claude Code：**
```bash
# Claude Code 会自动加载最新的 dist/index.js
# 只需重启 Claude Code 或重新连接即可
```

**如果配置在 Claude Desktop：**
```bash
# 重启 Claude Desktop 应用
# macOS: Cmd+Q 退出，然后重新打开
```

## MCP 服务器自动加载

MCP 服务器通过 `node dist/index.js` 运行，每次启动时都会读取最新的构建文件。

**无需重新运行 `claude-code add-mcp`**，只需：
1. 修改代码
2. `npm run build`
3. 重启 Claude Code/Desktop

## 开发模式

持续开发时使用 watch 模式：

```bash
# 终端 1: 监听文件变化自动构建
npm run dev

# 终端 2: 测试 API
./test-api.sh
```

## 版本管理

### 更新版本号

```bash
# 修改 package.json 中的 version
# 例如: "1.0.0" -> "1.1.0"
```

### 更新日志

在 `CHANGELOG.md` 记录变更：

```markdown
## v1.1.1 - 2026-02-14

### 修复
- 修复 web_fetch 超时处理

### 新增
- 添加错误重试机制
```

## 常见更新场景

### 场景 1: 修改工具参数

```bash
# 1. 修改 schema
vim src/schemas/index.ts

# 2. 更新工具实现
vim src/tools/web-search.ts

# 3. 构建
npm run build

# 4. 测试
./test-api.sh
```

### 场景 2: 更新 API 客户端

```bash
# 1. 修改 XAIClient
vim src/utils/xai-client.ts

# 2. 构建和测试
npm run build && ./test-api.sh
```

### 场景 3: 添加新工具

```bash
# 1. 创建新工具文件
vim src/tools/new-tool.ts

# 2. 注册到主文件
vim src/index.ts

# 3. 添加 schema
vim src/schemas/index.ts

# 4. 构建和测试
npm run build && ./test-api.sh
```

## 配置更新

### 更新环境变量

```bash
# 修改 .env
vim .env

# 验证配置
./check-config.sh
```

### 更新 Claude Code 配置

**如果需要更改环境变量传递方式：**

```bash
# 移除旧配置
claude-code remove-mcp xai

# 重新添加（带新配置）
claude-code add-mcp xai node $(pwd)/dist/index.js
```

**注意：** 环境变量应该在 `.env` 文件中管理，而不是在 MCP 配置中硬编码。

## 回滚更新

如果更新出现问题：

```bash
# 使用 Git 回滚
git log --oneline          # 查看历史
git checkout <commit-hash> # 回滚到指定版本
npm run build              # 重新构建
./test-api.sh              # 测试
```

## 最佳实践

### 1. 测试驱动更新

```bash
# 修改代码 -> 构建 -> 测试 -> 提交
npm run build && ./test-api.sh && git add . && git commit -m "update: feature"
```

### 2. 保持向后兼容

- 不要删除现有工具
- 新增可选参数而不是修改必需参数
- 保持返回格式兼容

### 3. 文档同步更新

修改功能时同步更新文档：
- `README.md` - 功能说明
- `USAGE.md` - 使用示例
- `CHANGELOG.md` - 变更记录

## 快速更新命令

创建了一个 `update.sh` 脚本（见下方）用于一键更新流程。

---

## 自动更新脚本

项目根目录下有一个 `update.sh` 脚本：

```bash
./update.sh "update: improve error handling"
```

这会自动执行：
1. 运行测试
2. 构建项目
3. 验证构建
4. Git 提交（如果提供了提交信息）
