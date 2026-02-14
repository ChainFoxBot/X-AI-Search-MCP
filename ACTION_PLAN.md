# 🎯 xAI Grok Search MCP 优化行动计划

**调研完成日期**: 2026-02-15
**报告文档**: [RESEARCH_REPORT.md](RESEARCH_REPORT.md)

---

## 📊 快速摘要

**当前状态**:
- ✅ 核心功能完整（web_search, web_fetch）
- ✅ 独特优势（X 搜索、多媒体理解、Vision 回退）
- ⚠️ 功能覆盖率 56%（对标最佳实践可达 88%）

**关键机会**:
1. 添加 `web_search_with_snippets` 工具 → +16% 覆盖率
2. 实现搜索缓存 → -30% 成本
3. 添加工具链工作流 → +50% 场景覆盖

---

## 🚀 Phase 1: 立即行动（本周）

### 1. 添加 `web_search_with_snippets` 工具
**价值**: 快速事实核查，减少后续浏览需求
**成本**: 低（2-3小时）
**实现**:
```bash
# 创建工具文件
touch src/tools/search/web-search-snippets.ts
```

**关键代码**:
```typescript
server.tool(
  "web_search_with_snippets",
  "Quick fact-checking with long snippets",
  {
    query: z.string(),
    num_results: z.number().min(1).max(30).optional().default(10),
  },
  async (params) => {
    // 调用 @ai-sdk/xai 的 webSearchWithSnippets
  }
);
```

### 2. 增强 `web_search` 参数
**新增参数**:
- `num_results`: 直接控制结果数量（1-30）
- `operators_hint`: 搜索操作符提示

**修改文件**: `src/schemas/index.ts`

### 3. 添加搜索元数据
**返回增强**:
```typescript
{
  text: string,
  citations: Citation[],
  metadata: {
    total_results: number,
    search_time_ms: number,
    query_expansion?: string,
  }
}
```

---

## 📈 Phase 2: 性能优化（下周）

### 1. 实现搜索缓存
**配置**:
```env
XAI_SEARCH_CACHE_ENABLED=true
XAI_SEARCH_CACHE_TTL=3600000  # 1小时
XAI_SEARCH_CACHE_MAX_SIZE=1000
```

**实现**:
```bash
# 创建缓存服务
touch src/services/cache.ts
```

**关键特性**:
- LRU 淘汰策略
- 自动过期（TTL）
- 命中率统计

**预期收益**: -30% API 成本，10x 缓存命中速度

### 2. 智能去重
**实现**: `src/services/deduplication.ts`

**策略**:
- URL 标准化
- 标题相似度（SimHash）
- 内容指纹

**预期收益**: +20% 结果质量

---

## 🔄 Phase 3: 工作流增强（本月）

### 1. 添加 `browse_page` 工具
**与 web_fetch 的区别**:
- `web_fetch`: 完整内容抓取（HTTP + Vision）
- `browse_page`: 针对性提取（服务端工具）

**参数**:
```typescript
{
  url: string,
  instructions: string,  // "Extract API parameters"
}
```

### 2. 深度研究工作流
**工具**: `deep_research`
**流程**:
1. `web_search` 获取概览
2. `browse_page` 获取 top 3 详细内容
3. 综合分析并返回

**场景**: 技术研究、竞品分析、市场调研

---

## 💡 高优先级优化矩阵

| 优化项 | 价值 | 成本 | ROI | 优先级 |
|-------|------|------|-----|--------|
| web_search_with_snippets | 高 | 低 | 🟢 极高 | P0 |
| 搜索缓存 | 高 | 中 | 🟢 高 | P1 |
| num_results 参数 | 中 | 低 | 🟢 极高 | P0 |
| 智能去重 | 中 | 中 | 🟡 中 | P1 |
| browse_page 工具 | 高 | 低 | 🟢 高 | P1 |
| 深度研究工作流 | 高 | 中 | 🟢 高 | P2 |
| 流式响应 | 高 | 高 | 🟡 中 | P3 |
| 质量评分 | 中 | 高 | 🔴 低 | P4 |

---

## 📋 本周 Checklist

**Day 1-2**:
- [ ] 实现 `web_search_with_snippets` 工具
- [ ] 添加单元测试
- [ ] 更新 README 和 USAGE 文档

**Day 3-4**:
- [ ] 添加 `num_results` 参数到 `web_search`
- [ ] 实现搜索结果元数据
- [ ] 测试和验证

**Day 5**:
- [ ] 实现基础缓存机制（内存缓存）
- [ ] 添加缓存配置选项
- [ ] 性能测试

**Day 6-7**:
- [ ] 文档更新
- [ ] 创建示例代码
- [ ] Code Review 和优化

---

## 🎯 成功指标

### 技术指标
- [ ] 功能覆盖率: 56% → 72%（Phase 1）
- [ ] API 成本: -30%（Phase 2）
- [ ] 缓存命中率: >40%
- [ ] 平均响应时间: <2s（缓存命中 <200ms）

### 用户指标
- [ ] 工具使用率: +50%
- [ ] 用户满意度: >4.5/5
- [ ] 问题反馈: <5/月

### 业务指标
- [ ] GitHub Stars: 目标 100+
- [ ] NPM 下载量: 目标 1000+/月
- [ ] 社区贡献者: 目标 10+

---

## 🔗 相关资源

**文档**:
- [完整调研报告](RESEARCH_REPORT.md)
- [使用指南](USAGE.md)
- [配置说明](CONFIG.md)
- [搜索模式](SEARCH_MODES.md)

**参考项目**:
- [Brave Search MCP](https://github.com/brave/brave-search-mcp-server)
- [Perplexity MCP](https://github.com/perplexityai/modelcontextprotocol)

**官方文档**:
- [xAI Web Search](https://docs.x.ai/developers/tools/web-search)
- [xAI Tools Overview](https://docs.x.ai/developers/tools/overview)

---

## 💬 反馈渠道

**问题反馈**: GitHub Issues
**功能建议**: GitHub Discussions
**代码贡献**: Pull Requests

---

**最后更新**: 2026-02-15
**下次评审**: 每周五
