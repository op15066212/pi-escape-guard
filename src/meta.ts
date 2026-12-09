/**
 * 元理论：可废止推理 + 直觉主义是宪法，三层骨架是执行层。
 *
 * 宪法（不参与实现，只决定什么算成立）：结论可被新证据推翻；没有本回合跑过的命令作证，不得声称完成。
 * 执行层（本文件的规则挂在它上面）：
 *   LangGraph 管流程——观察工具参数、裁决、返回 block、复核记账；
 *   ASP 管取舍——默认放行，命中阻断规则才拦，规则表在 src/index.ts；
 *   BDI 管承诺——一条规则要有证伪条件（下面「反例」那一格）才算数，指不出就当没有。
 * 三者冗余：规则写错时流程仍跑得完，流程断时规则仍能单独判。
 *
 * 一条规则要四件齐：形成（词落到盘上可查的东西）· 引入（命令 + 期望 rc）·
 * 消去（换第二个入口算一遍，得同一个答案）· 反例（一个具体输入，喂进去就为假）。
 */

// 默认值从 config.ts 引入，不在这里手写一遍（2026-11-25，pi 插件2 指出）。
// 原来「形成」格里手写「默认 3」——那是第二处，改 DEFAULTS 时文本不会跟着变，
// 于是四件表描述的和代码做的是两件事，而这种不一致不影响任何运行结果。
// 这里插值，改 DEFAULTS 就自动同步。
import { DEFAULTS } from "./config.ts";
export const META = "可废止推理 + 直觉主义（宪法）+ 三层骨架（执行层）" as const;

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
  for (const r of rules) {
    for (const k of ["形成", "引入", "消去", "反例"] as Piece[]) {
      if (!r[k] || !r[k].trim()) miss.push(r.prop + " 缺「" + k + "」");
    }
    if (!/(rc|test|node\b)/.test(r.引入)) miss.push(r.prop + " 的引入没给命令或退出码");
    if (r.反例.trim().length < 4) miss.push(r.prop + " 的反例太短，不是具体输入");
  }
  return miss;
}
