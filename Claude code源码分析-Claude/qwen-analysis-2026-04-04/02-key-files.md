# 关键文件清单

> 分析时间: 2026-04-04
> 范围: main.tsx, entrypoints/, tools/, commands/, services/mcp/, services/compact/, bridge/, state/

## 最值得先看的 20 个文件

### 1. `entrypoints/cli.tsx`
- **一句话作用**: CLI 引导入口——解析命令行参数，通过 feature flag 路由到不同子模式（bridge/daemon/bg/templates/正常 CLI）。
- **为什么重要**: 整个程序的第一块执行砖。所有 `claude` 命令都先经过这里的 fast-path 分发，正常交互模式最终 `import('../main.js')` 进入主流程。
- **下一步适合连着看**: `main.tsx`（正常交互模式的入口）

### 2. `main.tsx` (4683 行)
- **一句话作用**: 交互式会话的总入口——注册 Commander CLI 命令、初始化配置/认证/GrowthBook、创建 Ink React root、启动 REPL。
- **为什么重要**: 这是 Claude Code 正常启动时的核心文件，处理了信任对话框、模型选择、工具注册、MCP 连接、系统提示构建、session 创建等一切初始化工作。
- **下一步适合连着看**: `QueryEngine.ts`（理解一次 API 调用如何被发送和处理）

### 3. `entrypoints/init.ts`
- **一句话作用**: 延迟初始化入口——配置 TLS/proxy/证书、预连接 API、注册退出清理、初始化遥测。
- **为什么重要**: 所有网络和安全基础设施都在这阶段就绪。`memoize` 保证只运行一次，`initializeTelemetryAfterTrust` 在用户接受信任后才发射遥测。
- **下一步适合连着看**: `utils/config.js`（配置系统）和 `main.tsx` 中的初始化流程

### 4. `QueryEngine.ts`
- **一句话作用**: 查询引擎——管理消息历史、调用 `/messages` API、处理工具结果并循环直到完成。
- **为什么重要**: 这是"模型对话"的心脏。每次用户输入、每个工具返回结果、每次上下文压缩都会经过这里。它负责累积 usage、管理 API 重试、驱动 agent loop。
- **下一步适合连着看**: `query.ts`（工具调用执行层）和 `services/compact/compact.ts`（压缩机制）

### 5. `query.ts`
- **一句话作用**: 工具执行层——从模型响应中解析 tool_use，调用对应工具函数，返回 tool_result 给 API。
- **为什么重要**: 这是"运行工具"的关键枢纽。它实现了 `tool_use` → `call tool` → `tool_result` 的核心循环，还处理了自动 compact 触发、reactive compress 等功能门控逻辑。
- **下一步适合连着看**: `tools.ts`（工具注册中心）和具体的 `BashTool/BashTool.ts` 实现

### 6. `Tool.ts`
- **一句话作用**: 工具类型定义——声明 `Tool`、`Tools`、`ToolUseContext`、`ToolPermissionContext` 等核心接口。
- **为什么重要**: 所有工具（builtin + MCP）都必须符合这个接口契约。定义了工具调用的输入输出格式、权限上下文、进度类型等。理解它就理解了 Claude Code 工具系统的设计蓝图。
- **下一步适合连着看**: `tools.ts`（具体工具列表）和 `Task.ts`（任务状态管理）

### 7. `tools.ts`
- **一句话作用**: 工具注册与组装——`getAllBaseTools()` 列出所有内置工具，`getTools()` 根据权限/模式过滤，`assembleToolPool()` 合并内置工具与 MCP 工具。
- **为什么重要**: 这是工具系统的具体实现中枢。`--bare`（简单模式）、REPL 模式、agent swarms 等不同模式的工具集都在这里决定。
- **下一步适合连着看**: `services/mcp/client.ts`（MCP 工具从哪里来）和具体的工具实现如 `BashTool`

### 8. `Task.ts`
- **一句话作用**: 任务基础设施——定义任务类型（local_bash/local_agent/remote_agent/in_process_teammate 等）、状态机和 ID 生成。
- **为什么重要**: 所有异步操作（shell 命令、子 agent 执行、监控任务）都抽象为 Task。是并行处理、teammate（多 agent 协作）功能的基础。
- **下一步适合连着看**: `tasks/LocalAgentTask/LocalAgentTask.ts`（子 agent 如何执行）

### 9. `state/store.ts` (35 行)
- **一句话作用**: 极简外部状态管理——`getState`/`setState`/`subscribe` 三方法，类似 Redux 的 store。
- **为什么重要**: 只有 35 行但支撑了整个应用状态。`setState` 使用函数式 updater 模式，变更通知所有订阅者。理解它就能理解 AppState 如何流动。
- **下一步适合连着看**: `state/AppState.tsx`（React Provider 封装）和 `state/AppStateStore.ts`（完整状态结构）

### 10. `state/AppStateStore.ts`
- **一句话作用**: 应用状态类型定义——声明了消息列表、工具、任务、MCP 连接、权限上下文、模型设置等一切 UI 与运行时状态。
- **为什么重要**: 这是整个应用的"数据词典"。所有组件、工具、查询引擎都读/写这个结构。
- **下一步适合连着看**: `state/AppState.tsx`（Provider 实现）

### 11. `state/AppState.tsx`
- **一句话作用**: React AppState Provider——用 `useSyncExternalStore` 将 store 桥接到 React，包装 MailboxProvider 等上下文。
- **为什么重要**: 这是状态从纯 TS store 进入 React 渲染树的关键衔接点。使用 React Compiler (优化编译) 和 settings change detection。
- **下一步适合连着看**: `state/selectors.ts`（状态选择器）

### 12. `services/mcp/client.ts`
- **一句话作用**: MCP 客户端核心——管理 MCP 服务器的连接（stdio/SSE/StreamableHTTP）、工具发现、资源读取、工具调用。
- **为什么重要**: 实现了 MCP (Model Context Protocol) SDK 的集成。所有第三方 MCP 服务器通过这个文件建立连接、暴露工具、获取资源。
- **下一步适合连着看**: `services/mcp/types.ts`（MCP 配置类型）和 `tools/MCPTool/MCPTool.ts`（MCP 工具封装）

### 13. `services/mcp/types.ts`
- **一句话作用**: MCP 类型定义——服务器配置（命令/参数/环境变量）、连接状态、传输方式（stdio/sse/http/ws）、资源类型。
- **为什么重要**: 定义了 Claude Code 支持与 MCP 服务器通信的所有配置格式和运行时状态。
- **下一步适合连着看**: `services/mcp/config.ts`（MCP 配置加载）

### 14. `services/compact/compact.ts`
- **一句话作用**: 上下文压缩引擎——在上下文窗口溢出时自动生成摘要、保留关键文件信息、构建 post-compact 消息。
- **为什么重要**: 让 Claude Code 能处理超长对话。使用 forked agent 生成摘要，保留文件附件、MCP 指令等信息，维持对话连贯性。
- **下一步适合连着看**: `services/compact/autoCompact.ts`（自动触发机制）和 `query.ts` 中的 compact 触发逻辑

### 15. `bridge/bridgeMain.ts`
- **一句话作用**: Bridge 服务端入口——轮询远程服务器获取工作任务、spawn 子 claude 进程、管理会话生命周期。
- **为什么重要**: 这是"远程桌面"功能的核心。允许用户从任何地方连接到本地机器让 Claude Code 执行任务。包含 backoff 重试、会话调度、健康检查等生产级基础设施。
- **下一步适合连着看**: `bridge/sessionRunner.ts`（进程 spawn 实现）和 `bridge/types.ts`（Bridge 协议定义）

### 16. `bridge/sessionRunner.ts`
- **一句话作用**: 会话进程管理——spawn 子 claude 进程作为 SDK worker，处理权限请求转发、输出管道、活动追踪。
- **为什么重要**: Bridge 模式下每个远程任务都是一个独立的子 claude 进程。这个文件管理进程的生命周期、stdin/stdout 通信、权限代理等。
- **下一步适合连着看**: `bridge/bridgeMessaging.ts`（Bridge 消息协议）和 `entrypoints/sdk/` 下的 SDK 类型

### 17. `bridge/types.ts`
- **一句话作用**: Bridge 协议类型——定义工作数据格式、WorkSecret 结构、spawn 模式、会话句柄、Bridge API 客户端接口。
- **为什么重要**: 完整描述了 Bridge 模式的通信协议。理解它就能理解远程会话如何被创建、认证、和终止。
- **下一步适合连着看**: `bridge/workSecret.ts`（密钥解码和 URL 构建）

### 18. `commands.ts` (754 行)
- **一句话作用**: 斜杠命令注册中心——聚合所有 `/help`、`/compact`、`/login`、`/model` 等 60+ 个命令定义，提供 `getCommands()` 和权限过滤。
- **为什么重要**: REPl 中所有交互式命令都在此注册。包括命令描述、回调函数、是否需要参数等元信息。
- **下一步适合连着看**: `commands/login/index.tsx`（典型命令实现）或 `commands/mcp/index.ts`（MCP 管理命令）

### 19. `services/compact/autoCompact.ts`
- **一句话作用**: 自动压缩策略——基于 token 使用量、警告阈值、用户配置判断何时触发上下文压缩。
- **为什么重要**: 决定了 Claude Code 在对话变长时的行为策略。包含"最大 token 比例"、"压缩时机"等关键参数。
- **下一步适合连着看**: `services/compact/compact.ts`（压缩执行逻辑）

### 20. `services/mcp/MCPConnectionManager.tsx`
- **一句话作用**: MCP 连接管理器——React 组件，管理 MCP 服务器的连接状态变化、自动连接、错误恢复。
- **为什么重要**: MCP 服务器不是一次性连接——需要在配置变更、认证过期、进程崩溃时自动重连。这个组件是 MCP 运行时稳定性的关键。
- **下一步适合连着看**: `services/mcp/useManageMCPConnections.ts`（Hook 实现）

## 推荐阅读顺序

按照"从外到内、从大到小"的原则，推荐顺序如下：

### 第一阶段：启动与入口（理解程序如何跑起来）

1. `entrypoints/cli.tsx` — 命令行参数分发，一切从此开始
2. `entrypoints/init.ts` — 基础子系统初始化（TLS/proxy/cert/telemetry）
3. `main.tsx` — 交互式主流程（配置、认证、模型、工具、REPL）

### 第二阶段：查询与工具（理解模型如何工作）

4. `QueryEngine.ts` — 查询引擎，API 调用循环的核心
5. `query.ts` — 工具执行引擎，tool_use → tool_result 循环
6. `Tool.ts` — 工具类型契约，理解工具接口定义
7. `tools.ts` — 工具注册中心与组装逻辑
8. `Task.ts` — 任务系统，子 agent 和 shell 的抽象

### 第三阶段：状态管理（理解数据如何流动）

9. `state/store.ts` — 最小 store 实现
10. `state/AppStateStore.ts` — 全部应用状态类型
11. `state/AppState.tsx` — React Provider 封装

### 第四阶段：MCP 服务（理解外部服务集成）

12. `services/mcp/types.ts` — MCP 类型
13. `services/mcp/client.ts` — MCP 客户端连接/工具调用
14. `services/mcp/MCPConnectionManager.tsx` — MCP 连接生命周期管理
15. `commands.ts` — 斜杠命令注册（包括 `/mcp` 等）

### 第五阶段：上下文压缩（理解长对话管理）

16. `services/compact/autoCompact.ts` — 自动压缩触发策略
17. `services/compact/compact.ts` — 压缩引擎实现

### 第六阶段：Bridge 远程模式（理解远程架构）

18. `bridge/types.ts` — Bridge 协议定义
19. `bridge/bridgeMain.ts` — Bridge 主循环
20. `bridge/sessionRunner.ts` — 子进程管理

> **提示**: 实际阅读时不需要严格按照 1→20 的顺序。建议根据自身兴趣从对应阶段挑 3-5 个文件深入，遇到不理解的类型再回溯前面更基础的文件。
