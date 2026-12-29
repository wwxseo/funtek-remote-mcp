# Funtek Sintered Stone — WebMCP & Remote MCP 架构与维护交接文档

> **给未来接手的 AI / 开发者**：这份文档完整记录了 `stonefuntek.com`（Funtek 岩板独立站）目前并存的两套 MCP 体系（站内前端 **WebMCP** + 云端公网 **Remote MCP**）的架构、工具清单、部署位置、外部目录收录状态与维护规范。修改任何内容前请先通读本文件。

---

## 1. 两套 MCP 的关系与边界（不要混淆）

| 维度 | 1) 站内前端 WebMCP | 2) 云端公网 Remote MCP（本仓库） |
| :--- | :--- | :--- |
| **运行位置** | 访客浏览器内（Shopify 主题前端 JS，`navigator.modelContext`） | Cloudflare Workers（边缘云端）+ 本地/Docker stdio |
| **本地参考文件** | `/Users/changgelu/.gemini/antigravity/scratch/ft-procurement-20261228.js`（2026-12-28 最新版，16 工具） | `/Users/changgelu/.gemini/antigravity/scratch/funtek-remote-mcp/`（v2.0，15 工具） |
| **使用场景** | 访客打开 `stonefuntek.com` 时，浏览器内置 AI Agent 直接调用页面工具、操作报价抽屉和本地暂存清单 | 外部 AI 客户端（Claude、ChatGPT、Cursor、Windsurf、Glama、PulseMCP 等）无需打开网页，直接通过 HTTPS URL 调用 |
| **GA4 埋点** | 触发 `funtek_webmcp_ready` / `funtek_webmcp_tool_call` | 独立运行在 Cloudflare，不污染网站 GA4 |
| **安全红线** | **非明确要求切勿修改线上 Shopify 主题中的 WebMCP** | 独立仓库，可安全迭代并通过 Git 自动部署 |

---

## 2. Remote MCP 线上资产与端点清单

- **品牌官网**：https://stonefuntek.com （Shopify 商店：`wfdpt9-01.myshopify.com`）
- **GitHub 公开仓库**：https://github.com/wwxseo/funtek-remote-mcp （账号：`wwxseo`，MIT 协议）
- **Cloudflare 账号**：`Lindacui0913@gmail.com`（Account ID: `26d69589fa8090cc0691f00d270d1e27`）
- **Cloudflare Worker 名称**：`funtek-remote-mcp`
- **公网 MCP 接口（Streamable HTTP, `2025-03-26`）**：
  - `POST https://funtek-remote-mcp.lindacui0913.workers.dev/mcp`（`GET /mcp` 按规范返回 `405 Method Not Allowed`）
- **健康检查**：`GET https://funtek-remote-mcp.lindacui0913.workers.dev/health`
- **AI Catalog 标准清单（ARD v1.0）**：`GET https://funtek-remote-mcp.lindacui0913.workers.dev/.well-known/ai-catalog.json`
- **MCP Server Card**：`GET https://funtek-remote-mcp.lindacui0913.workers.dev/.well-known/mcp/server-card.json`

### 关键文件结构（`funtek-remote-mcp`）
- `src/worker.js`：核心 Cloudflare Worker（零外部依赖，实现全部 15 个工具 + 1 小时边缘/内存双层缓存 + 降级兜底）。
- `src/stdio.js`：零依赖 Node.js stdio 桥接器，把 stdin/stdout JSON-RPC 2.0 转发给 `src/worker.js`，供 Glama / Docker / 本地客户端直接启动检测。
- `Dockerfile`：基于 `node:22-alpine`，入口为 `node src/stdio.js`（Glama 自动质检必需）。
- `glama.json`：声明维护者 `["wwxseo"]`。
- `test_worker.mjs`：`npm test` 自动化测试脚本（验证 15 个工具、装柜计算、预算、RFQ 等）。
- `wrangler.toml`：Cloudflare Workers 配置文件。

---

## 3. 已暴露的 15 个 B2B 只读工具（对齐 2026-12-28 最新 WebMCP）

> 注：站内 WebMCP 共 16 个工具；Remote MCP 同步了全部 15 个无状态工具，仅省略依赖浏览器 `localStorage` 的 `funtek_project_list`。

| # | 工具名 | 数据来源 | 功能说明 |
| :-: | :--- | :--- | :--- |
| 1 | `funtek_find_slabs` | **实时拉取 Shopify**（1h 缓存 + 20 系列兜底） | 按关键词/厚度/纹理/品类搜索 340+ 岩板、淋浴底盘、一体盆 |
| 2 | `funtek_slab_specs` | **实时拉取 Shopify** + 内置 13 规格表 | 查询单品变体及标准板材尺寸、毫米/英寸、单板面积与重量 |
| 3 | `funtek_compare_slabs` | 内置规格与 2026 基准表 | 2–5 种板材规格横向对比（面积、净重、300m² MOQ、20GP 装柜量、FOB 参考） |
| 4 | `funtek_related_designs` | 内置 20 系列映射 | 按参考花色或应用场景推荐相关岩板系列 |
| 5 | `funtek_lookup_guides` | 内置官方指南索引（`GUIDES_INDEX`） | 检索官网价格指南、厚度换算、外墙/安装手册、TDS、对比文 |
| 6 | `funtek_project_resources` | 官网核心资源链接 | 返回面积计算器、TDS、案例库、运输政策、RFQ 入口 |
| 7 | `funtek_export_and_samples` | 内置出口条款常量 | 官方 300m² MOQ、100×200mm 免费样品、15–30 天交期、EXW/FOB/CIF/DDP、南沙/深圳港 |
| 8 | `funtek_estimate_slabs` | 内置 13 规格算法 | 根据净面积（m²/ft²）+ 损耗（5%–20%）精确计算整板数、订购面积、净重、MOQ 对比 |
| 9 | `funtek_shipping_plan` | 内置 A 型架与 20GP 算法 | 估算 20GP 柜数、A 型架数、净重/毛重（含架皮重）、装载利用率 |
| 10 | `funtek_budget` | 买家单价或 `BENCHMARKS_2026` | 规划预算估算（区分 6/9/12/12通体/20mm 的 FOB 与 20GP 到岸参考区间，非正式报价） |
| 11 | `funtek_finished_goods` | 内置成品公式 | 估算岩板一体盆或定制矩形淋浴底盘的重量、面积与构造参数 |
| 12 | `funtek_lifecycle_cost` | 纯数学对比模型 | 2–5 种材料等面积全生命周期总成本与年化成本对比 |
| 13 | `funtek_technical_data` | 内置 ASTM/ISO/EN 参考值 | 3mm 裸板与 6–20mm 标准板的吸水率、抗折、莫氏硬度、防滑、耐火等参考指标 |
| 14 | `funtek_draft_quote` | 模板生成（不自动提交） | 生成可复制的 B2B 询盘草稿 + 跳转 `stonefuntek.com/pages/request-for-quote` |
| 15 | `funtek_draft_sample` | 模板生成（不自动提交） | 生成可复制的免费样品申请草稿 + 跳转官网 RFQ |

---

## 4. 外部 MCP 目录收录与外链状态（截至 2026-12-29）

| 平台 | 状态 | 提交信息 / 链接 |
| :--- | :---: | :--- |
| **GitHub** | ✅ 已上线 | https://github.com/wwxseo/funtek-remote-mcp （已加 7 个 MCP/行业 Topics） |
| **PulseMCP** | ✅ 校验通过 | 已提交 `https://funtek-remote-mcp.lindacui0913.workers.dev/.well-known/ai-catalog.json`（返回 `We've got it`） |
| **Glama Servers** | ✅ 已提交审核 | 已提交 `https://github.com/wwxseo/funtek-remote-mcp`（仓库已配 `Dockerfile` + `glama.json`） |
| **Glama Connectors** | ✅ 已提交审核 | 已提交 `https://funtek-remote-mcp.lindacui0913.workers.dev/mcp`（Inspector 实测 15 工具全绿通过） |
| **Awesome MCP Servers** | ✅ PR 已提交 | https://github.com/punkpeye/awesome-mcp-servers/pull/25388 （含 Glama 评分徽章，待合并） |
| **MCP.so** | ⏸ 未提交 | 目前仅提供付费收录（\$69 / \$99），暂未购买 |

---

## 5. 日常维护与更新指南（给运营 & 未来的 AI）

### A. 哪些改动「完全不用改 MCP 代码」？
- 在 Shopify 后台 **上架新岩板产品、修改产品标题/花色/变体/上下架、新增 Collection** → `funtek_find_slabs` 和 `funtek_slab_specs` 实时读取 Shopify 公开 JSON 接口（经 1 小时缓存自动刷新），**无需任何代码改动**。

### B. 哪些改动「需要更新 `src/worker.js`」？（低频，半年/一年一次）
1. **新增板材尺寸/厚度**：更新 `src/worker.js` 顶部的 `FORMATS` 表。
2. **调整 2026 FOB / 20GP 参考价区间**：更新 `BENCHMARKS_2026`。
3. **调整 MOQ / 交期 / 样品政策**：更新 `funtek_export_and_samples` 返回字段。
4. **新增重点技术指南文章**：在 `GUIDES_INDEX` 追加标题、URL 和标签。

### C. 标准更新发布流程
```bash
cd /Users/changgelu/.gemini/antigravity/scratch/funtek-remote-mcp
npm test
printf '{"jsonrpc":"2.0","id":1,"method":"initialize"}\n{"jsonrpc":"2.0","id":2,"method":"tools/list"}\n' | node src/stdio.js
git add . && git commit -m "chore: update ..." && git push origin main
```
- 推送 `main` 后：若已开启 Cloudflare Git 自动部署，Cloudflare Workers 会在 1 分钟内自动重新部署上线。
- 验证上线：`curl -s https://funtek-remote-mcp.lindacui0913.workers.dev/health`

### D. 可选未来升级项
- **绑定自有子域名 `mcp.stonefuntek.com`**：在 Cloudflare Workers → 设置 → 域和路由中绑定 `mcp.stonefuntek.com`，然后把 `https://mcp.stonefuntek.com/.well-known/ai-catalog.json` 重新提交给 PulseMCP，可自动获得 **Verified 官方认证标**。
