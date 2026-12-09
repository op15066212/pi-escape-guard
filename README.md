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

许愿本身是元理论加元要求，不可退让：骨架里标 `meta: true` 的愿望不受预算与冲突约束，缺证伪条件时进 `pending` 留档而不被撤回。判据 `node --test projects/three-layer/meta-wish.test.mjs` 期望 4 条全过。

这条链与另外两处的骨架一致，由 `node scripts/check-three-layer.mjs` 判：改一处不同步，它就红。

## 元理论与签核

规则的命题在 `src/meta.ts` 的 S0 节；反例是连续转义输入。引入检查是 `npm run verify` 返回 0，坏样本由总闸测试。

形成：对象先点名——规则表在 `src/meta.ts` 的 S0，检查是 `verify-dtt.mjs`，签核在 `SIGN-OFF-DTT.md`；三者都能在盘上打开，才算对象可查。

- 依赖类型理论：每条规则要有命题、证明项（命令加期望退出码）、反例、消去办法。
- 直觉主义：每个结论都要有能跑出来的证据。
- 莫比乌斯反演：需要把累积量拆回逐项时，先指明偏序格与 μ 函数。
- 布尔格上的莫比乌斯反演：子集按包含排序时 μ(S)=(-1)^|S|，反演式就是容斥。

规则与文档签核见 `SIGN-OFF-DTT.md` 与 `SIGN-OFF.md`（两个文件都在仓库根）；指纹对不上时签核失效。

## 自己验一遍

```bash
npm ci
npm test
npm run verify
node scripts/check-doc-accuracy.mjs
node --experimental-strip-types --test test/scan.test.ts
```

`npm run verify` 返回 `0`，表示总闸、测试、指纹与安装钩子自测都通过。