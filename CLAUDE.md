<!-- ULW:BEGIN -->
# Ultrawork-lite (Project Memory)

## Project overview
这是一个混合型仓库，包含多个子项目：
1. **mcp-server/** - Claude Code 与 Antigravity IDE 之间的 MCP 桥接服务器
2. **puppeteer-mcp-server-main/** - 基于 Puppeteer 的浏览器自动化 MCP 服务器
3. **.claude/skills/pdf-translate-simple/** - PDF 翻译与摘要提取技能（Python，含单元测试）
4. **.claude/skills/translate-pdf/** - PDF 翻译技能
5. **.claude/skills/debugging-strategies/** - 调试策略技能

## Commands (auto-detected; edit if wrong)

### mcp-server (Node.js)
- install: `cd mcp-server && npm install`
- dev: `cd mcp-server && npm start`
- format: TODO（未在 package.json 中定义 format 脚本）
- lint: TODO（未在 package.json 中定义 lint 脚本）
- test: TODO（未在 package.json 中定义 test 脚本）
- build: TODO（未在 package.json 中定义 build 脚本）

### puppeteer-mcp-server-main (TypeScript/Node.js)
- install: `cd puppeteer-mcp-server-main && npm install`
- dev: `cd puppeteer-mcp-server-main && npm run watch`
- format: TODO（建议添加 `biome format --write .` 或 `prettier`）
- lint: TODO（建议添加 `eslint` 或 `biome check`）
- test: TODO（未在 package.json 中定义 test 脚本）
- build: `cd puppeteer-mcp-server-main && npm run build`（tsc 编译）

### pdf-translate-simple (Python)
- install: `pip install pdfplumber PyMuPDF reportlab pymupdf4llm pytest`
- dev: N/A
- format: `ruff format .` 或 `black .`（如已安装）
- lint: `ruff check .`（如已安装）
- test: `cd .claude/skills/pdf-translate-simple && python -m pytest tests/`
- build: TODO（Python 项目无需 build，可用 `python -m build` 打包）

## Default workflow
`/ulw [任务]` — 自动选择合适的工作流深度（Quick/Standard/Deep）

## Working rules

### 编码前准备（仅 Standard/Deep 模式）
1. **写代码前先描述方法** - 仅在 Standard 或 Deep 模式下需要：
   - 清晰描述将要采取的方法/方案
   - 说明将修改哪些文件
   - 列出关键实现步骤
   - **等待用户批准后再继续**

2. **需求模糊时先澄清** - 任何模式下都适用：
   - 使用 AskUserQuestion 工具询问具体细节
   - 确认验收标准
   - 确认技术选型和约束条件
   - 不要猜测或假设用户意图

### 编码后验证
3. **风险评估与测试建议** - 每次写完代码后：
   - 列出可能出问题的地方（边界情况、依赖变化、性能影响等）
   - 建议需要添加的测试用例
   - 说明如何手动验证修改
   - 执行 format -> lint -> test -> build 流程

### 调试原则
4. **TDD 调试法** - 当发现 bug 时：
   - 首先编写一个能重现该 bug 的测试用例
   - 确认测试失败
   - 修复代码直到测试通过
   - 添加额外的回归测试防止类似问题

### 持续改进
5. **规则更新机制** - 每次你纠正我的错误时：
   - 我会将这次教训总结成一条新规则
   - 添加到本 CLAUDE.md 文件的 "Working rules" 部分
   - 防止同类错误再次发生

### 通用原则（保留）
6. 默认最小改动（smallest diff）满足验收标准；避免无关重构。
- 所有修改后尽量执行：format -> lint -> test -> build（不存在就跳过并说明）。
- 不要引入/输出任何密钥或敏感信息；不要把 token 写进仓库。
- 卡住时：写清假设 -> 跑一个最小验证命令 -> 回报结果 -> 再继续。

## References
- @README.md - 项目概述
- @mcp-server/package.json - MCP bridge 配置
- @puppeteer-mcp-server-main/package.json - Puppeteer MCP 配置
<!-- ULW:END -->
