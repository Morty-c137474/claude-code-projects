# 多Agent协作架构学习包

## 1. 架构概述

Claude Code 的多Agent协作系统是一个精心设计的分布式Agent框架，其核心理念是：

- **动态异构团队**：不同Agent拥有不同工具权限
- **文件系统作为状态总线**：所有状态（团队配置、任务列表、消息）都持久化到文件
- **人类在环控制**：通过权限模式和审批机制保持对子代理的控制

## 2. 核心组件详细分析

### TeamCreate
- 功能：创建团队目录 `~/.claude/teams/{name}/config.json` 和任务目录
- 同时初始化 TaskList
- 支持 agent_type 参数定义团队Leader角色

### Agent 工具
- 参数：
  - `subagent_type`：选择专业Agent类型（如 general-purpose, explorer, implementer）
  - `team_name`：归属团队
  - `name`：Agent实例名称（用于SendMessage寻址）
  - `isolation: "worktree"`：提供代码隔离环境
- 这是整个系统的核心"工厂"函数

### SendMessage 通信协议
- 支持两种消息类型：
  1. 普通文本消息
  2. 结构化协议消息（shutdown_request, plan_approval_response 等）
- 使用 `to` 参数支持点对点和广播

### Task 系统
- 任务状态机：pending → in_progress → completed
- 支持依赖关系（blockedBy / blocks）
- 任务所有权分配（owner字段）
- 自动推荐下一个可执行任务（按ID顺序）

## 3. 设计亮点

1. **权限沙箱**：不同subagent_type拥有不同工具集，实现了最小权限原则
2. **持久化协作**：即使会话中断，团队状态仍然保留在文件系统中
3. **可观察性**：所有Agent行为都可以通过读取任务目录和团队配置进行追踪
4. **可扩展性**：易于添加新的专业Agent类型

## 4. 学习练习

请完成 `exercise-router.js` 中的路由函数，这是多Agent协作中最核心的智能决策部分。

---

**学习目标**：理解如何在多Agent系统中实现智能消息路由和任务分配。

