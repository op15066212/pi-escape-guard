# SIGN-OFF（签字）· 四条主线（非单调 + TMS + Dung + AGM）+ 执行层

本文件钉住三件事：元理论写在 `README.md`、判据（判断对错的依据）能跑、指纹对得上。指纹一变，签名作废。

| 项 | 值 |
| --- | --- |
| 目标 | `.pi/agent/extensions/pi-escape-guard` |
| 文档 | `README.md` |
| 判据 | `node verify-dtt.mjs` → 期望 rc=0 |
| 坏样本 | `node verify-dtt.mjs --selftest` → 期望 5/5 全红 |
| 指纹一致 | `node scripts/check-dtt-fingerprint.mjs` → 期望 rc=0；本表那行与现值不同就红 |
| 指纹 | `d553263364d498d6f1f4ff9c6b0cef6c04ecc700d455fb7f1b3f1cacadc239a1` |
| 既有测试 | `npm test` |
| sorry | 无 |

三件事各有命令：

- 元理论写在 `README.md`，改它会让指纹变。
- 判据能跑：`node verify-dtt.mjs` 返回 0。
- 指纹对得上：`node scripts/check-dtt-fingerprint.mjs` 返回 0。

## 乙方（改动方）

| 项 | 内容 |
| --- | --- |
| 改了什么 | `src/scan.ts` 以 token 步进统计 Unicode 转义，新增 `\n`/`\t` 后缀边界测试；README 同步当前扫描与配置边界。 |
| 上一次的改了什么 | README 与 SETTINGS 按当前代码重写；新增 `scripts/check-dtt-fingerprint.mjs`，让本表指纹过期会红 |
| 判据 | `npm run verify` → rc=0（签字行里记这一次的实跑结果） |
| 指纹取法 | `node verify-dtt.mjs --fingerprint`：`README.md` 与 `verify-dtt.mjs` 两个文件的 sha256 |
| 宣布不了收敛 | 下表空着等甲方 |

## 甲方（复核方）

复核命令两条：`node verify-dtt.mjs --fingerprint` 与 `node scripts/check-dtt-fingerprint.mjs`。
输出与上表逐字符相同才算盘上没有事后改动。

| 项 | 填什么 |
| --- | --- |
| 复核时刻 | |
| 结论 | |
| 签名 | |