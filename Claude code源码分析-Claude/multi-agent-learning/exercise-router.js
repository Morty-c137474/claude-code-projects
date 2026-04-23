// 多Agent协作学习练习
// 文件：exercise-router.js

/**
 * 多Agent智能路由器 - 学习练习
 *
 * 任务：实现智能消息路由逻辑
 * 要求：根据消息内容和可用Agent能力，决定应该发给哪个Agent
 */

const availableAgents = [
  { name: "researcher", capabilities: ["search", "analyze", "read"], priority: 1 },
  { name: "implementer", capabilities: ["edit", "write", "bash"], priority: 2 },
  { name: "reviewer", capabilities: ["review", "analyze"], priority: 3 },
  { name: "planner", capabilities: ["plan", "task"], priority: 4 }
];

/**
 * TODO: 由您实现这个核心函数（8-15行）
 *
 * @param {string} message - 用户消息或Agent间消息
 * @param {Array} agents - 可用Agent列表
 * @returns {{targetAgent: string, reason: string, confidence: number}}
 */
function routeToBestAgent(message, agents = availableAgents) {
  // ==================== 您的实现开始 ====================

  // 分析1：关键词匹配
  // 分析2：能力匹配度计算
  // 分析3：优先级与负载均衡考虑

  // 请实现智能路由逻辑...
  // 返回示例: { targetAgent: "implementer", reason: "消息包含代码修改需求", confidence: 0.85 }

  // ==================== 您的实现结束 ====================

  return { targetAgent: "researcher", reason: "默认路由", confidence: 0.5 };
}

// 测试函数
function testRouter() {
  const tests = [
    "帮我分析一下这个代码架构",
    "请修改 login.js 中的认证逻辑",
    "帮我review这个PR的改动",
    "我们来规划一下这个新功能"
  ];

  console.log("=== 多Agent路由测试 ===\n");
  tests.forEach(test => {
    const result = routeToBestAgent(test);
    console.log(`消息: "${test}"`);
    console.log(`路由到: ${result.targetAgent}`);
    console.log(`理由: ${result.reason}`);
    console.log(`置信度: ${result.confidence}`);
    console.log("---");
  });
}

// 执行测试
testRouter();

module.exports = { routeToBestAgent };

