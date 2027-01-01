// 以 AWM 为唯一核心理论，按双域协同 2.0 核对：给出证据和反例，前提失效时复查依赖。
// 形成、引入、消去、反例仅是核对规则的四个字段。

// 默认值从 config.ts 引入，不在这里手写一遍（2026-11-25，pi 插件2 指出）。
// 原来「形成」格里手写「默认 3」——那是第二处，改 DEFAULTS 时文本不会跟着变，
// 于是四件表描述的和代码做的是两件事，而这种不一致不影响任何运行结果。
// 这里插值，改 DEFAULTS 就自动同步。
import { DEFAULTS } from "./config.ts";
export const META = "https://github.com/op15066212/dual-domain-agent" as const;

export type Piece = "形成" | "引入" | "消去" | "反例";

export interface Rule {
  /** 与 scan.ts 的判据名对齐，供覆盖判据校验。没有 id 的规则进不了那张表。 */
  readonly id?: string;
  /** verdict = 参与判决的判据；mechanism = 接线约束（不产生判决）。 */
  readonly kind?: "verdict" | "mechanism";
  /** 这条规则约束的文件（相对 src/），判据会验它存在。 */
  readonly module?: string;
  readonly prop: string;
  readonly 形成: string;
  readonly 引入: string;
  readonly 消去: string;
  readonly 反例: string;
}

export const RULES: readonly Rule[] = [
  {
    id: "s0-block", kind: "verdict", module: "scan.ts",
    prop: "S0 调用工具前，入参里有成串转义就拒",
    形成: "block 在 pi-escape-guard.json（默认 on:" + DEFAULTS.block.on + ", min:" + DEFAULTS.block.min + "）；findEscapeRuns 在 scan.ts",
    引入: "node --experimental-strip-types --test test/block.test.ts；期望全过、rc=0",
    消去: "同一段入参在 block.on=true 与 false 下结论相反（block.test.ts 的两条用例）",
    反例: "一段参数里连续三个转义：该拒；而正则字符类里那种两个不连续的，该放",
  },
];

/** 四件齐不齐。空数组 = 每条规则都有居民。 */
export function audit(rules: readonly Rule[] = RULES): string[] {
  const miss: string[] = [];
  const ids = new Set<string>();
  if (!rules.length) miss.push("没有可核对的规则");
  for (const r of rules) {
    if (typeof r.id !== "string" || !r.id.trim()) miss.push("缺规则编号");
    else if (ids.has(r.id.trim())) miss.push("重复规则编号：" + r.id);
    else ids.add(r.id.trim());
    for (const k of ["形成", "引入", "消去", "反例"] as Piece[]) {
      if (typeof r[k] !== "string" || !r[k].trim()) miss.push(r.prop + " 缺「" + k + "」");
    }
    if (!/(rc|test|node\b)/.test(r.引入)) miss.push(r.prop + " 的引入没给命令或退出码");
    if (typeof r.反例 === "string" && r.反例.trim().length < 4) miss.push(r.prop + " 的反例太短，不是具体输入");
  }
  return miss;
}
