# 规则变更审计

本文件只写当前成立的判定条件：不放过程记录，不放日期，也不放走过的弯路。

## 元理论：四条主线 + 执行层

唯一元理论是可废止推理的形式化（非单调 + TMS + Dung + AGM）：结论可被新证据推翻；没有本回合跑过的命令作证，不得声称完成。

执行层是三层骨架，唯一编辑出处 `C:/Users/15066212pp/projects/three-layer/three-layer.mjs`：

- 执行链管流程：观察→裁决→行动→复核，状态可导出、可从断点续跑。
- 默认放行加例外阻断管取舍：命中规则才拒绝，理由写进返回。
- 许愿到承诺管立项：没有证伪条件的愿望升不成承诺。

三处副本是否一致由本仓 `node scripts/check-three-layer.mjs` 判，期望 rc=0；`--selftest` 喂不存在的出处必须报红。

## Doc Bridge 路由与运行事实

命题：Doc Bridge agent 文档准确说明插件只在 `tool_call` 前检查参数，不改写已经写进文件的会话；路由检查与实际仓库的检查办法一致。

证明项：`npm run verify` 与 `npm exec -- ak-docs query package escape-guard --agent`，各期望 rc=0；总闸核对文档路径、镜像检查及安装钩子。反例：恢复旧的“还原已写进文件的转义”描述或登记不存在的检查命令，文档准确性/路径检查应红。

## 形式化验证（Lean 4）

命题：本文件写的判定规则有可计算的模型，与代码同构的那一层由定理固定，不靠读注释相信。

- 证明项：`cd C:/Users/15066212pp/.pi/agent/formal && lake build` → 期望 rc=0。
- 模型：`~/.pi/agent/formal/Formal/Escape.lean`；定理：count_all、count_none、blocks_all、blocks_short。
- 反例：把阈值比较改成相反方向、或换一种计数办法，对应定理不再成立，文件内已列出。
- 边界：形式化覆盖判定模型（计数、阈值、容斥），不覆盖整仓语义；实现与模型的一致性由本仓测试与总检查支撑。模型文件在 `~/.pi/agent/formal/Formal/`，模块名与定理名可在盘上核对。
