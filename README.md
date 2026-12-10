# pi-escape-guard

**在模型调用工具前，拦下成串写的 \uXXXX 转义：连续个数达到门槛就拒绝这次调用，并说明原因。**

你不需要做任何事；插件生效时它自己拦。要改门槛就编辑配置文件，下一次工具调用即生效。

## 它挡什么

它只有一条检查：工具参数里出现连续转义，且连续个数 ≥ 门槛。

| 条件 | 结果 | 反例 |
| --- | --- | --- |
| 总开关与 `block.on` 都开，连续转义数 ≥ `block.min` | 拒绝这次工具调用 | 两个连续转义、门槛为三时放行 |

默认门槛是 `3`。正则字符类 `[\u4e00-\u9fff]` 含两个连续转义：默认门槛为 3 时放行，设成 2 时会拦。

扫描按连续语法匹配，不区分代码围栏、反引号或赋值位置。它不理解语义，也不判断这段转义是否必要。

## 怎么扫

`src/scan.ts` 只遍历正则命中的片段，未命中的区间不逐字符扫描；命中片段按转义 token 步进计数。

- 不含反斜杠的文本直接返回 0：正则的每个匹配都以反斜杠开头，先判一次比跑全量正则便宜。
- 插件用回调逐段统计，不保留全部中间片段。
- `findEscapeRuns` 仍返回带偏移、文本和计数的数组，供测试使用。
- 可选的 `\n`、`\t` 后缀不另算一个转义。

## 配置

配置文件是插件目录下的 `pi-escape-guard.json`，也可用 `ESC_GUARD_CONFIG` 指定路径。

每次工具调用都重新读，改完下一次就生效。字段与默认值见 [设置说明](SETTINGS.md)。

- `src/scan.ts`：扫转义段并计数。
- `src/config.ts`：读配置、校验字段。
- `src/index.ts`：注册工具调用前的钩子。
- `src/meta.ts`：规则元数据与覆盖入口。

## 执行层：这三层骨架

接线按三层骨架摆（`src/three-layer.ts`，唯一编辑出处是 `C:/Users/15066212pp/projects/three-layer/three-layer.mjs`）：

- 观察：遍历工具参数里每个字符串，数出成串的转义段。
- 裁决：默认放行，只有一条阻断规则命中才拦；规则写在 `src/index.ts` 的 `rules` 数组里，加规则不改流程。
- 行动：返回 `block` 与理由；复核：把处数、个数、那段原本的字记进 `trace`。

许愿本身是元理论加元要求，不可退让：骨架里标 `meta: true` 的愿望永不进 `retracted`——缺证伪条件、超预算、或与更高优先级路线冲突时，都只落到 `pending` 留在议程上。判据 `node --test projects/three-layer/meta-wish.test.mjs` 期望 5 条全过。

这条链与另外两处的骨架一致，由 `node scripts/check-three-layer.mjs` 判：改一处不同步，它就红。

## 元理论与签核

**唯一元理论：可废止推理的形式化——非单调逻辑 + TMS 真值维护 + Dung 论辩 + AGM 修订。**

- 非单调逻辑：新前提一到，旧结论可以退；默认放行，只有规则命中才拦。
- TMS：每个结论带 justification。`interpret()` 的 `evidence` 与 `commit()` 的 `deadLetter` 就是这本账，撤回能沿账追回原话。
- Dung 论辩：冲突画成攻击图，grounded 语义给唯一可辩护集合；对称互攻落 `undecided`，不替任何一方裁决。
- AGM 修订：新证据只做最小改动，撤回不覆写；落选进 `unselected`，退回整条留档，原要求不删。

意图层按**可废止的意图推断（DII）**：用户的每句话是关于目标的证据，不是目标本身。`interpret({ utterance, candidates })` 留下原话、候选解释、选择规则（`support-max;tie-pending`）与每条证据的来源时刻；支持度最高且唯一者被选中，并列就不裁决。

三条铁律与判据：① 结论可溯源 → `evidence` 带来源与时刻；② 可回退是一等公民 → 撤回整条进 `deadLetter`；③ 置信度以修订史输出 → 裁决只有四值：承诺／待定／落选／阻断。

依赖类型理论只是工具：把一条规则写成类型，逼出形成、引入、消去、反例四件。缺一件，这条规则就只是排字。

证据规则另有**直觉主义**一条：没有本回合跑过的命令作证，不得声称完成；缺证据写「未验证」，不用「没找到反例」推「已证明」。

规则与文档签核见 `SIGN-OFF-DTT.md` 与 `SIGN-OFF.md`；指纹对不上时签核失效。


## 自己验一遍

```bash
npm ci
npm test
npm run verify
node scripts/check-doc-accuracy.mjs
node --experimental-strip-types --test test/scan.test.ts
```

`npm run verify` 返回 `0`，表示总闸、测试、指纹与安装钩子自测都通过。