# Claude Code CLI 2.1.88 源码架构导览

> 本文件是从 npm 发布包 (`@anthropic-ai/claude-code@2.1.88`) 的 source map 恢复出的 TypeScript 源码架构分析。
> 源码位于 `restored-src/src/`，打包产物为单文件 `package/cli.js`。

---

## 基本信息

| 维度 | 数据 |
|------|------|
| 包名 | `@anthropic-ai/claude-code` 2.1.88 |
| 打包产物 | `cli.js`（13MB, 16667行）+ `cli.js.map`（57MB） |
| TypeScript 源码 | **747 个 .ts/.tsx 文件**（从 source map 恢复） |
| 运行时 | Bun 构建（`bun:bundle` feature flags）+ Node.js >= 18 |
| UI 框架 | **Ink**（React for CLI，且是定制版） |
| API SDK | `@anthropic-ai/sdk`（Beta Messages API） |
| 图片处理 | sharp（跨平台 optionalDependencies） |
| 命令解析 | Commander.js (`@commander-js/extra-typings`) |

---

## 整体架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        入口层 (entrypoints/)                     │
│  cli.tsx            CLI 入口，参数解析，fast-path 跳转            │
│  main.tsx           Commander.js 主命令注册，启动 REPL            │
│  mcp.ts             MCP Server 模式（claude/tengu）              │
│  init.ts            初始化遥测、配置、认证                        │
│  sdk/               Agent SDK 相关类型和 schema                   │
├─────────────────────────────────────────────────────────────────┤
│                      屏幕层 (screens/)                           │
│  REPL.tsx             主交互界面（对话循环）                      │
│  Doctor.tsx           诊断页面                                    │
│  ResumeConversation.tsx  恢复对话页面                             │
├─────────────────────────────────────────────────────────────────┤
│                    组件层 (components/, 389 文件)                  │
│  App.tsx              根组件                                      │
│  agents/              Agent 管理 UI（列表、编辑器、颜色选择器）     │
│  AgentProgressLine    Agent 进度条                                │
│  InputArea/           输入区域组件                                 │
│  ToolResult/          工具结果渲染                                 │
│  Markdown/            Markdown 渲染                               │
├─────────────────────────────────────────────────────────────────┤
│                     状态管理 (state/)                             │
│  AppStateStore.ts     核心状态类型定义                             │
│  AppState.tsx         React Provider + Context                    │
│  store.ts             Zustand-style store 创建                    │
│  selectors.ts         状态选择器                                   │
│  onChangeAppState.ts   状态变更监听                                 │
│  teammateViewHelpers.ts  团队成员视图辅助                          │
├─────────────────────────────────────────────────────────────────┤
│                  核心引擎 (query.ts + Task.ts)                    │
│  query.ts             ★ 查询循环：消息管理、工具编排、API 通信     │
│  QueryEngine.ts       查询引擎抽象                                 │
│  Task.ts              任务系统类型定义                              │
│  tasks.ts             任务注册表                                   │
│  services/api/claude.ts  ★ Anthropic API 流式通信                │
├─────────────────────────────────────────────────────────────────┤
│                     工具层 (tools/, 184 文件)                     │
│  每个 tool 一个目录，内含: prompt(系统提示)、UI、核心逻辑          │
│  核心工具:                                                      │
│    BashTool/          终端命令执行                                 │
│    FileReadTool/      文件读取                                     │
│    FileEditTool/      文件编辑（精确替换）                          │
│    FileWriteTool/     文件写入                                     │
│    GlobTool/          文件模式匹配                                  │
│    GrepTool/          ripgrep 内容搜索                             │
│    AgentTool/         ★ 子 Agent 调度（15 文件，最复杂）           │
│    MCPTool/           MCP 服务器工具调用                           │
│    WebFetchTool/      URL 内容获取                                 │
│    WebSearchTool/     网页搜索                                     │
│    SkillTool/         技能调用                                     │
│    NotebookEditTool/  Jupyter Notebook 编辑                       │
│    TaskCreateTool/    任务创建                                     │
│    TaskUpdateTool/    任务更新                                     │
│    TaskListTool/      任务列表                                     │
│    SendMessageTool/   Agent 间消息发送                             │
│    TeamCreateTool/    团队创建                                     │
│    AskUserQuestionTool/  向用户提问                                │
│    EnterPlanModeTool/ / ExitPlanModeTool/  计划模式               │
│    EnterWorktreeTool/ / ExitWorktreeTool/  Worktree 模式         │
│    BriefTool/         Brief 功能                                   │
│    ConfigTool/        配置管理                                     │
│    LSPTool/           语言服务协议                                 │
│    TodoWriteTool/     待办事项（旧版，已迁移到 Task 系统）          │
│  Feature-gated 工具 (需 feature flag):                            │
│    SleepTool/         定时等待                                     │
│    ScheduleCronTool/  定时任务 (CronCreate/CronDelete/CronList)   │
│    RemoteTriggerTool/ 远程触发器                                   │
│    MonitorTool/       监控工具                                     │
│    REPLTool/          内部 REPL（仅 ant 版本）                     │
├─────────────────────────────────────────────────────────────────┤
│                    命令层 (commands/, 189 文件)                    │
│  每个 slash command 一个目录或文件:                                │
│    commit/            git commit                                  │
│    commit-push-pr/    commit + push + PR                          │
│    review/            代码审查                                     │
│    compact/           上下文压缩                                   │
│    mcp/               MCP 服务器管理                              │
│    config/            配置管理                                     │
│    init/              项目初始化                                   │
│    doctor/            诊断                                         │
│    memory/            记忆管理                                     │
│    skills/            技能管理                                     │
│    session/           会话管理                                     │
│    tasks/             任务管理                                     │
│    keybindings/       快捷键配置                                   │
│    vim/               Vim 模式                                    │
│    color/             颜色主题                                     │
│    theme/             主题配置                                     │
│    diff/              diff 查看                                    │
│    cost/              费用统计                                     │
│    context/           上下文分析                                   │
│    login/ / logout/   认证管理                                     │
│    branch/            分支管理                                     │
│    copy/              复制到剪贴板                                 │
│    share/             分享对话                                     │
│    status/            状态显示                                     │
│    clear/             清除对话                                     │
│    bughunter/         Bug 猎手                                    │
│    security-review/   安全审查                                     │
│    autofix-pr/        自动修复 PR                                  │
│    feedback/          反馈提交                                     │
│    issue/             GitHub Issue                                │
│    release-notes/     版本说明                                     │
│    rename/            重命名                                       │
│    resume/            恢复会话                                     │
│    btw/               BTW 功能                                    │
│    bridge/            IDE 桥接                                     │
│    chrome/            Chrome 集成                                  │
│    add-dir/           添加目录                                     │
│    ide/               IDE 管理                                     │
│    mobile/            移动端                                      │
│    desktop/           桌面端                                      │
│    teleport/          远程跳转                                     │
│    good-claude/       Good Claude 指南                            │
│    install-github-app/ GitHub App 安装                           │
│    install-slack-app/ Slack App 安装                             │
│    onboarding/        新手引导                                     │
│    pr_comments/       PR 评论                                     │
│    terminalSetup/     终端设置                                     │
│    usage/             使用统计                                     │
│    break-cache/       破坏缓存                                     │
│    backfill-sessions/ 回填会话                                    │
│    ctx_viz/           上下文可视化                                 │
│    init-verifiers/     初始化验证器                                │
├─────────────────────────────────────────────────────────────────┤
│                    服务层 (services/, 130 文件)                    │
│  api/                 API 通信                                     │
│    claude.ts            ★ Anthropic SDK 封装（流式消息）          │
│    client.ts            HTTP 客户端                                │
│    bootstrap.ts         启动数据加载                               │
│    adminRequests.ts     管理请求                                   │
│    filesApi.ts          文件 API                                   │
│    errors.ts            错误处理                                   │
│    withRetry.ts         重试逻辑                                   │
│    referral.ts          推荐系统                                   │
│  analytics/           遥测与分析                                   │
│    datadog.ts            DataDog 上报                              │
│    growthbook.ts         ★ GrowthBook feature flags              │
│    firstPartyEventLogger.ts  一方事件日志                         │
│  compact/             ★ 上下文压缩系统                             │
│    autoCompact.ts        自动压缩触发                              │
│    reactiveCompact.ts    响应式压缩                                │
│    compact.ts            压缩算法                                  │
│  mcp/                 MCP 服务器管理                               │
│    officialRegistry.ts   官方 MCP 服务器注册表                     │
│  plugins/             插件系统                                     │
│  lsp/                 LSP 语言服务                                 │
│  oauth/               OAuth 认证流程                               │
│  policyLimits/        策略限制                                     │
│  remoteManagedSettings/ 远程管理设置                               │
│  settingsSync/        设置同步                                     │
│  toolUseSummary/      工具使用摘要生成                              │
│  autoDream/           自动 Dream 任务                              │
│  extractMemories/     记忆提取                                     │
│  teamMemorySync/      团队记忆同步                                 │
│  SessionMemory/       会话记忆                                     │
│  PromptSuggestion/    提示建议                                     │
│  MagicDocs/           Magic Docs                                   │
│  AgentSummary/        Agent 摘要生成                               │
│  tips/                使用提示                                     │
│  tools/               工具相关服务                                 │
├─────────────────────────────────────────────────────────────────┤
│                    集成层                                          │
│  bridge/ (31 文件)     IDE 桥接（VS Code / JetBrains）             │
│    bridgeMain.ts         主桥接逻辑                                │
│    bridgeApi.ts          桥接 API                                  │
│    bridgeMessaging.ts    消息通信                                  │
│    bridgeUI.ts           UI 桥接                                  │
│    bridgeConfig.ts       桥接配置                                  │
│    createSession.ts      会话创建                                  │
│    codeSessionApi.ts     Code Session API                         │
│  remote/ (4 文件)      远程会话管理                                 │
│    RemoteSessionManager.ts  远程会话管理器                         │
│    SessionsWebSocket.ts     WebSocket 通信                        │
│    sdkMessageAdapter.ts    SDK 消息适配器                         │
│  server/ (3 文件)      直连服务器                                   │
│    directConnectManager.ts  直连管理器                             │
├─────────────────────────────────────────────────────────────────┤
│                    基础设施层                                      │
│  utils/ (564 文件)     工具函数集合                                 │
│    model/model.ts        模型选择与配置                             │
│    model/providers.ts    API 提供者管理                             │
│    config.ts             全局配置读写                               │
│    settings/             设置管理                                   │
│    permissions/          权限管理                                   │
│    messages.ts           消息创建与转换                             │
│    git.ts               Git 操作                                    │
│    Shell.ts             Shell 执行                                 │
│    api.ts               API 辅助（tool schema 转换、缓存）         │
│    earlyInput.ts        输入预捕获                                 │
│    attachments.ts       附件管理                                   │
│    fileStateCache.ts    文件状态缓存                               │
│    worktree.ts          Worktree 管理                              │
│    auth.ts              认证逻辑                                   │
│    agentId.ts           Agent ID 生成                              │
│    abortController.ts   中止控制器                                 │
│    debug.ts             调试日志                                   │
│    log.ts               日志                                       │
│    startupProfiler.ts   启动性能分析                               │
│    asciicast.ts         终端录制                                   │
│    ansiToPng.ts         ANSI 转 PNG                                │
│    ansiToSvg.ts         ANSI 转 SVG                                │
│    keychainPrefetch.ts  macOS 钥匙串预取                           │
│    mdm/rawRead.ts       MDM 策略读取                               │
│  ink/ (96 文件)        ★ 定制版 Ink 框架                           │
│    components/            定制组件（Box, Button, App...）          │
│    bidi.ts               双向文本支持                              │
│    colorize.ts           颜色处理                                  │
│    focus/                焦点管理                                  │
│    input/                输入处理（含 vim 模式）                   │
│  hooks/ (104 文件)      React Hooks + 通知系统                      │
│    notifs/                通知组件（限速、MCP 状态、更新等）        │
│    useCanUseTool.ts       工具权限检查                              │
│    fileSuggestions.ts     文件建议                                  │
│  memdir/ (8 文件)       ★ 记忆系统                                  │
│    memdir.ts             MEMORY.md 读写                            │
│    findRelevantMemories.ts  相关记忆检索                          │
│    memoryScan.ts         记忆扫描                                  │
│    memoryTypes.ts        记忆类型定义                              │
│    memoryAge.ts          记忆年龄管理                              │
│    teamMemPaths.ts       团队记忆路径                              │
│    teamMemPrompts.ts     团队记忆提示                              │
│  keybindings/ (14 文件)  快捷键系统                                 │
│    parser.ts             快捷键解析器                              │
│    matcher.ts            快捷键匹配器                              │
│    schema.ts             快捷键 schema                             │
│    resolver.ts           快捷键解析                                │
│    defaultBindings.ts    默认绑定                                  │
│    loadUserBindings.ts   用户自定义绑定                             │
│    validate.ts           验证器                                    │
│  skills/ (20 文件)      内置技能                                   │
│    batch.ts              批处理                                    │
│    claudeApi.ts          Claude API 技能                           │
│    debug.ts              调试技能                                  │
│    loop.ts               循环技能                                  │
│    remember.ts           记忆技能                                  │
│    simplify.ts           简化技能                                  │
│    keybindings.ts        快捷键技能                                │
│    updateConfig.ts       配置更新技能                              │
│    scheduleRemoteAgents.ts  远程 Agent 调度                       │
│    skillify.ts           技能创建                                  │
│    stuck.ts              卡住检测                                  │
│    claudeInChrome.ts     Chrome 集成                               │
│  plugins/ (2 文件)      插件系统                                   │
│    builtinPlugins.ts      内置插件                                 │
│  vim/ (5 文件)          Vim 编辑模式                                │
│    motions.ts            Vim 动作                                  │
│    operators.ts          Vim 操作符                                │
│    textObjects.ts        Vim 文本对象                              │
│    transitions.ts        模式切换                                  │
│  migrations/ (11 文件)  数据迁移                                   │
│  context/ (9 文件)      React 上下文                               │
│  coordinator/ (1 文件)  协调器模式                                  │
│  buddy/ (6 文件)        伴侣角色系统                                │
│  native-ts/ (4 文件)    Rust 原生模块绑定                          │
│    color-diff/           diff 颜色渲染                              │
│    file-index/           文件索引                                  │
│    yoga-layout/         Yoga 布局引擎                              │
│  schemas/ (1 文件)      JSON Schema 定义                           │
│  voice/ (1 文件)        语音模式                                    │
│  upstreamproxy/ (2 文件) 上游代理                                   │
│  outputStyles/ (1 文件) 输出样式                                   │
│  assistant/ (1 文件)    会话历史                                    │
│  bootstrap/ (1 文件)    启动状态                                    │
│  moreright/ (1 文件)    更正功能                                    │
│  query/ (4 文件)        查询配置                                    │
│    config.ts             查询配置                                  │
│    deps.ts               查询依赖                                  │
│    stopHooks.ts          停止钩子                                  │
│    tokenBudget.ts        Token 预算                                │
│  types/ (11 文件)       类型定义                                    │
│  constants/ (21 文件)   常量定义                                    │
│    prompts.ts            ★ 系统提示词生成                           │
│    systemPromptSections.ts  系统提示词各段落                       │
│    common.ts             通用常量                                  │
│    apiLimits.ts          API 限制                                  │
│    betas.ts              Beta 功能                                 │
│    outputStyles.ts       输出样式                                  │
│    product.ts            产品信息                                  │
│    oauth.ts              OAuth 配置                                │
│    keys.ts               密钥                                      │
│    messages.ts           消息模板                                  │
│    spinnerVerbs.ts       加载动画文本                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 关键启动流程

```
用户执行 `claude` 命令
  │
  ├─ entrypoints/cli.tsx
  │   ├─ fast-path: --version → 直接输出版本号退出
  │   ├─ fast-path: --dump-system-prompt → 输出系统提示后退出
  │   ├─ fast-path: --claude-in-chrome-mcp → 启动 Chrome MCP 服务器
  │   └─ 正常路径 → 动态 import main.tsx
  │
  ├─ main.tsx (Commander.js)
  │   ├─ 启动性能分析 (profileCheckpoint)
  │   ├─ 预读取 MDM 策略 (startMdmRawRead) ← 并行
  │   ├─ 预读取 macOS Keychain (startKeychainPrefetch) ← 并行
  │   ├─ 初始化遥测 (init)
  │   ├─ 加载全局配置 (getGlobalConfig)
  │   ├─ 初始化 GrowthBook (feature flags)
  │   ├─ 认证检查 (OAuth / API Key / Bedrock / GCP)
  │   ├─ 加载远程管理设置 (loadRemoteManagedSettings)
  │   ├─ 注册子命令 (commit, review, doctor, mcp, config, ...)
  │   └─ 启动 REPL → launchRepl()
  │
  ├─ replLauncher.tsx
  │   ├─ 创建 AppStateProvider
  │   ├─ 构建 Ink React 树
  │   └─ 渲染 REPL 屏幕
  │
  ├─ screens/REPL.tsx
  │   ├─ 输入区域（用户消息）
  │   ├─ 消息历史渲染
  │   ├─ 工具结果渲染
  │   └─ Agent 进度显示
  │
  └─ query.ts (核心查询循环)
      ├─ 构建 system prompt (constants/prompts.ts)
      ├─ 组装消息数组（system + history + user）
      ├─ 调用 Anthropic API (services/api/claude.ts)
      ├─ 处理流式响应（text delta + tool_use）
      ├─ 执行工具 (tools/)
      ├─ 将工具结果回传 API
      ├─ 上下文压缩检查 (autoCompact)
      └─ 循环直到 stop_reason = end_turn
```

---

## 核心设计模式

### 1. Feature Flags 系统（编译时 DCE）

```typescript
import { feature } from 'bun:bundle'

// 这些代码在非 ant 版本中会被完全移除
const REPLTool = process.env.USER_TYPE === 'ant'
  ? require('./tools/REPLTool/REPLTool.js').REPLTool
  : null

// 通过 feature flag 控制
const SleepTool = feature('PROACTIVE') || feature('KAIROS')
  ? require('./tools/SleepTool/SleepTool.js').SleepTool
  : null
```

已知的 feature flags：
- `ABLATION_BASELINE` - 消融基线测试
- `DUMP_SYSTEM_PROMPT` - 导出系统提示（仅 ant）
- `PROACTIVE` - 主动模式
- `KAIROS` - Kairos 功能集
- `AGENT_TRIGGERS` - Agent 触发器（Cron）
- `AGENT_TRIGGERS_REMOTE` - 远程触发器
- `MONITOR_TOOL` - 监控工具
- `REACTIVE_COMPACT` - 响应式压缩
- `CONTEXT_COLLAPSE` - 上下文折叠
- `EXPERIMENTAL_SKILL_SEARCH` - 技能搜索
- `TEMPLATES` - 模板系统
- `CACHED_MICROCOMPACT` - 缓存微压缩
- `VOICE_MODE` - 语音模式（仅 ant）
- `REPL_TOOL` - REPL 工具（仅 ant）

### 2. 工具定义模式

每个工具通常包含：
```
tools/
  ToolName/
    ToolName.tsx          # 主逻辑（execute 函数）
    prompt.ts             # 系统提示片段（描述工具用法）
    constants.ts          # 常量（工具名等）
    UI.tsx                # Ink 渲染组件
    ...其他辅助文件
```

工具在 `tools.ts` 中统一注册到 `getTools()` 函数。

### 3. 命令定义模式

```
commands/
  command-name/
    index.ts              # 命令注册（Command 接口）
    command-name.tsx       # 命令实现
    validation.ts          # 验证逻辑（可选）
```

Command 接口类型在 `types/command.ts` 中定义。

### 4. 状态管理

使用 Zustand 风格的 store：
```typescript
// state/store.ts
export function createStore(initialState, onChange) { ... }

// 状态更新通过
store.setState(prev => ({ ...prev, changed: value }));

// 状态读取通过
store.getState();
```

通过 `AppStateProvider`（React Context）注入到组件树。

### 5. 查询循环

`query.ts` 是整个应用的心脏：
- 接收用户消息 → 构建请求 → 调用 API → 处理响应
- 工具调用时：暂停流 → 执行工具 → 将结果回传 → 继续流
- 自动压缩：当 token 接近限制时，调用 compact 策略压缩历史
- 消息队列：支持排队等待命令（slash commands）

### 6. MCP 集成

- `services/mcp/` 管理 MCP 服务器连接
- `MCPTool/` 提供统一的 MCP 工具调用接口
- `ListMcpResourcesTool/` + `ReadMcpResourceTool/` 提供 MCP 资源访问
- `McpAuthTool/` 处理 MCP 认证

### 7. 记忆系统（memdir）

- `memdir/memdir.ts` - MEMORY.md 文件读写
- `memdir/findRelevantMemories.ts` - 相关记忆检索
- 记忆类型：user（用户信息）、feedback（行为反馈）、project（项目上下文）、reference（外部引用）
- 团队记忆：`teamMemPaths.ts` + `teamMemPrompts.ts`

### 8. Agent 编排系统

Agent 相关功能分布在：
- `tools/AgentTool/` - Agent 工具实现（15 文件，最复杂的工具）
  - `AgentTool.tsx` - 主入口
  - `runAgent.ts` - Agent 执行
  - `forkSubagent.ts` - Fork 子 Agent
  - `agentMemory.ts` - Agent 内存
  - `builtInAgents.ts` - 内置 Agent 类型
  - `loadAgentsDir.ts` - 自定义 Agent 加载
  - `agentDisplay.ts` - Agent 显示
  - `agentColorManager.ts` - Agent 颜色管理
- `tasks/` - 任务系统（Shell/Agent/Remote/Dream/Teammate/Workflow）
- `state/teammateViewHelpers.ts` - 团队成员视图
- `context/mailbox.tsx` - 消息邮箱

---

## 重要文件快速索引

| 功能 | 文件路径 |
|------|---------|
| CLI 入口 | `src/entrypoints/cli.tsx` |
| 主命令注册 | `src/main.tsx` |
| 核心查询循环 | `src/query.ts` |
| 系统提示生成 | `src/constants/prompts.ts` |
| 系统提示段落 | `src/constants/systemPromptSections.ts` |
| API 通信 | `src/services/api/claude.ts` |
| 工具注册 | `src/tools.ts` |
| 命令注册 | `src/commands.ts` |
| 状态类型 | `src/state/AppStateStore.ts` |
| 状态 Provider | `src/state/AppState.tsx` |
| 权限管理 | `src/utils/permissions/` |
| 模型管理 | `src/utils/model/model.ts` |
| 全局配置 | `src/utils/config.ts` |
| 设置管理 | `src/utils/settings/` |
| 记忆系统 | `src/memdir/memdir.ts` |
| Agent 工具 | `src/tools/AgentTool/AgentTool.tsx` |
| Bash 工具 | `src/tools/BashTool/BashTool.tsx` |
| 文件编辑工具 | `src/tools/FileEditTool/FileEditTool.tsx` |
| 文件读取工具 | `src/tools/FileReadTool/FileReadTool.tsx` |
| MCP 管理 | `src/services/mcp/` |
| 上下文压缩 | `src/services/compact/` |
| 自动压缩 | `src/services/compact/autoCompact.ts` |
| Feature flags | `src/services/analytics/growthbook.ts` |
| IDE 桥接 | `src/bridge/bridgeMain.ts` |
| 快捷键系统 | `src/keybindings/` |
| Vim 模式 | `src/vim/` |
| 技能系统 | `src/skills/bundled/` |
| 插件系统 | `src/plugins/` |
| 迁移脚本 | `src/migrations/` |
| 工具类型定义 | `src/Tool.ts` |
| 消息类型定义 | `src/types/message.ts` |
| Token 预算 | `src/query/tokenBudget.ts` |
| 启动性能分析 | `src/utils/startupProfiler.ts` |
| OAuth 配置 | `src/constants/oauth.ts` |
| API 限制 | `src/constants/apiLimits.ts` |

---

## 源码分析注意事项

1. **Source Map 恢复限制**：这是从打包产物的 source map 恢复的源码，变量名和部分代码结构可能与原始源码有所不同，但逻辑是完整的。

2. **DCE 影响**：通过 `feature()` 和 `USER_TYPE` 条件 import 的代码，在公开版本中可能被完全移除（如 `REPLTool`、内部调试工具等）。

3. **TypeScript 模块引用**：部分文件使用 `src/xxx.js` 的路径引用（这是 Bun/TypeScript 的模块解析方式）。

4. **React Compiler**：代码中可见 `react/compiler-runtime` 的 `_c()` 调用，说明使用了 React Compiler 进行自动记忆化优化。

5. **文件规模分布**：
   - 最大模块：`utils/`（564 文件）— 包含大量细粒度工具函数
   - UI 最重：`components/`（389 文件）— 说明 CLI 的 UI 复杂度很高
   - 业务逻辑：`commands/`（189）+ `tools/`（184）— 丰富的用户命令和工具
   - 服务层：`services/`（130 文件）— 核心业务逻辑
