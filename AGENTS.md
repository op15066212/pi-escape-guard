# 维护转义检查

**先看工具实际收到的字符串。** 插件可以拒绝调用，但不改写参数或已保存的记录。

- 入口：[代码导航](docs/for-agents/escape-guard.md)、[使用示例](README.md)和[设置](SETTINGS.md)。Doc Bridge 归属为 `escape-guard`。
- 复现：用合成输入分别检查连续转义、分隔符、跨参数和关闭开关。解析后的汉字与包含反斜杠的文本不是同一输入。不要修改用户设置来使测试通过。
- 验收：在仓库根运行 `npm run verify` 和 `node scripts/check-doc-accuracy.mjs`。规则或示例有变时再按[复核说明](dtt/inject-audit.md)核对失败样本。代码检查不能证明插件已在当前会话启用。
