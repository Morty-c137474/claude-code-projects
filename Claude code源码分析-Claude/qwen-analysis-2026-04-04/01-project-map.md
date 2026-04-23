# 项目地图

分析对象：Anthropic Claude Code（npm 包 `anthropic-ai-claude-code` v2.1.87 / v2.1.88）
源码路径：`restored-src/src`（TypeScript/TSX，约 1902 个源文件）

## 顶层目录

| 路径 | 说明 |
|---|---|
| `restored-src/src` | 主源码（TypeScript/TSX） |
| `restored-src/node_modules` | 依赖包 |
| `restored-src/vendor` | 第三方 vendor 代码 |
| `package/` | 构建产物（`cli.js`, `cli.js.map`, `package.json`, `bun.lock`） |
| `logs/` | 日志目录 |
| `multi-agent-learning/` | 多智能体学习文档 |
| `*.tgz` | 两份 tgz 包（2.1.87, 2.1.88） |
| `repo.zip` | 源码压缩包 |
| `extract-sources.js` | 源码提取脚本 |
| `ARCHITECTURE.md` | 架构说明文档 |

## 主要源码目录

按大小排序（du 测量值），前 10：

| 目录 | 大小 | 文件数 | 职责 |
|---|---|---|---|
| `src/components` | 11MB | 389 | UI 组件层（React/Ink TUI：对话框、状态显示、进度条等） |
| `src/utils` | 7.7MB | — | 工具库，含 36 个子目录（swarm/mcp/settings/bash/github/teleport/permissions 等） |
| `src/tools` | 3.0MB | 184 | 工具实现（36 个 Tool：BashTool/FileRead/FileEdit/MCPTool/WebSearch/AgentTool/TaskCreate 等） |
| `src/commands` | 2.8MB | 207 | CLI 内嵌命令（/help /compact /mcp /skills /review /plan 等 ~70 个） |
| `src/services` | 2.1MB | — | 服务层（MCP/compact/analytics/oauth/vcr/tokenEstimation/remoteManagedSettings 等） |
| `src/hooks` | 1.5MB | — | React hooks |
| `src/ink` | 1.3MB | — | 终端渲染引擎（fork 版 Ink reconciler + 终端 I/O） |
| `src/screens` | 1MB | — | 全屏/半屏 UI 视图 |
| `src/main.tsx` | 788KB | 1 | **单一入口文件**（4683 行，CLI 解析 + 初始化 + 渲染） |
| `src/bridge` | 544KB | — | REPL 远程桥接（WebSocket/SSE/Hybrid transport、会话管理） |

其他值得关注的子目录：

- `src/entrypoints/` — 5 个模块入口（`cli.tsx`, `init.ts`, `mcp.ts`, `sandboxTypes.ts`, `agentSdkTypes.ts` + `sdk/`）
- `src/cli/` — CLI handler 和 transport 层（SSE/WebSocket/Hybrid）
- `src/bootstrap/` — 启动态管理（`state.ts` 设置全局 cwd/remote 模式）
- `src/state/` — AppState 状态管理（store/selectors）
- `src/remote/` — 远程会话管理（WebSocket 代理）
- `src/plugins/` — 插件系统（`bundled/` + `builtinPlugins.ts`）
- `src/skills/` — 系统（`bundled/`, `loadSkillsDir.ts`, `mcpSkillBuilders.ts`）
- `src/assistant/` — KaiROS（助理模式）feature flag 控制（当前仅 `sessionHistory.ts`）
- `src/coordinator/` — Coordinator 模式（feature flag 控制）
- `src/vim/` — Vim 模式支持
- `src/voice/` — 语音输入支持

## 推测入口

| 入口 | 路径 | 说明 |
|---|---|---|
| **主入口** | `src/main.tsx` | 4683 行，使用 `@commander-js/extra-typings` 构建 CLI（`Command/Option`），导入 Ink 渲染管线、所有工具注册、MCP 连接、权限系统 |
| CLI handlers | `src/cli/handlers/` | `agents.ts`, `auth.ts`, `autoMode.ts`, `mcp.tsx`, `plugins.ts`, `util.tsx` — 处理子命令 |
| 初始化 | `src/entrypoints/init.ts` | 被 main.tsx 导入的 `init()` 和 `initializeTelemetryAfterTrust` |
| REPL 启动器 | `src/replLauncher.tsx` | 交互式 REPL 启动入口 |
| MCP 专用入口 | `src/entrypoints/mcp.ts` | 纯 MCP server 模式 |

**数据流概要**（基于 main.tsx 前 150 行 imports）：
```
main.tsx
  ├── bootstrap/state.ts          → 设置全局 cwd、remote 模式
  ├── entrypoints/init.ts         → 初始化 + telemetry
  ├── commands.ts                 → 注册 /-prefixed 命令
  ├── tools.ts → tools/*          → 注册 Tool 集合
  ├── services/mcp/               → MCP server 连接/资源预取
  ├── services/analytics/         → GrowthBook A/B + 遥测
  ├── services/remoteManagedSettings → 远程管理策略
  ├── interactiveHelpers.tsx      → 渲染上下文 + 信任对话框
  └── ink.ts + components/        → Ink TUI 渲染
```

## 值得优先深挖的 8 个位置

1. **`src/main.tsx`**（4683 行）— 单一最大文件，CLI 参数解析、启动流程、工具注册、渲染入口，全局依赖拓扑的核心枢纽。

2. **`src/tools/`**（36 个 Tool，184 文件）— 核心能力层。重点关注 `BashTool/`（沙盒/权限/安全验证）、`AgentTool/`（多智能体调度）、`MCPTool/`（协议对接）、`TaskCreate/TaskList/TaskOutput`（子任务系统）、`FileRead/FileEdit/FileWrite`（文件操作）。

3. **`src/commands/`**（~70 个内嵌命令，207 文件）— 用户可交互命令集。重点关注 `compact/`、`mcp/`、`skills/`、`tasks/`、`security-review.ts`、`ultraplan.tsx`、`review.ts`、`plan/`、`teleport/`。

4. **`src/services/mcp/`**（22 文件）— MCP 协议完整实现：连接管理、认证（OAuth/Port）、环境展开、官方注册表、企业策略过滤、XAA IDP 登录。

5. **`src/services/compact/`**（11 文件）— 上下文压缩系统：`autoCompact.ts`、`microCompact.ts`、`apiMicrocompact.ts`、`sessionMemoryCompact.ts`、`postCompactCleanup.ts`。理解对话上下文管理的关键。

6. **`src/utils/swarm/`** + `src/tools/AgentTool/` — 多智能体（Agent Swarms/Teammate）系统：`backends/teammateModeSnapshot.ts`、`teammatePromptAddendum.ts`、`loadAgentsDir.ts`（自定义 Agent 定义解析）、`reconnection.ts`。这是多 agent 协作的核心。

7. **`src/bridge/`**（~30 文件）— REPL 桥接通信层：transport（WebSocket/SSE/Hybrid）、会话管理（session）、JWT 认证、远程消息传递。理解远程模式（remote mode）和桌面端交接（DesktopHandoff）的关键。

8. **`src/plugins/`** + `src/skills/` — 扩展系统：`builtinPlugins.ts`（内置插件注册）、`bundled/` 子目录、`loadSkillsDir.ts`（技能加载）、`mcpSkillBuilders.ts`（MCP 驱动的 Skill）。插件化架构的核心入口。
