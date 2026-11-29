# 规则变更审计

## Doc Bridge 路由与运行事实

命题：Doc Bridge agent 文档准确说明插件只在 `tool_call` 前检查参数，不改写已落盘会话；路由检查与实际仓库判据一致。

证明项：`npm run verify` 与 `npm exec -- ak-docs query package escape-guard --agent`，各期望 rc=0；总闸核对文档路径、镜像判据及安装钩子。反例：恢复旧的“还原已落盘转义”描述或登记不存在的判据命令，文档准确性/路径检查应红。