// 调用工具前检查受管字符串中的连续转义；只读检索的查询表达式由各工具解释。
//
// 形状来自三层骨架（src/three-layer.ts）：
//   观察：统计进入拦截范围的字符串；
//   裁决：默认放行，命中阻断规则才拦（answerSet，带理由）；
//   行动：返回 block；复核：把处数、个数和那段原本的字记下来。
// 骨架不判定业务对错，业务规则仍在本文件里，所以改规则只改一处。
//
// 只在参数含转义时检查配置版本：改完配置，下一次相关调用生效。
import type { ExtensionAPI, ToolCallEvent } from '@earendil-works/pi-coding-agent';
import { ensureConfig, readConfig, type Cfg } from './config.ts';
import { forEachEscapeRun } from './scan.ts';
import { answerSet, runStages, STAGE } from './three-layer.ts';

// 解码样例用于提示；不可见控制字符用可读转义表示，不改参数或判定。
function previewText(text: string): string {
  return text.replace(/[\p{Cc}\p{Cs}\p{Bidi_Control}\u2028\u2029]/gu,
    ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0'));
}

export default async function installGuard(pi: any) {
  ensureConfig();

  pi.on('tool_call', async (event: ToolCallEvent) => {
    let cfg: Cfg | undefined;

    const stages = {
      [STAGE.OBSERVE]: () => {
        let runs = 0;
        let total = 0;
        let first: string | null = null;
        const scanText = (text: string) => {
          if (!text.includes("\\u")) return;
          cfg ??= readConfig();
          if (!cfg.on || !cfg.block.on) return;
          forEachEscapeRun(text, cfg.block.min, (_at, seg, count) => {
            runs += 1;
            total += count;
            if (first === null) {
              // 只解码预览，完整段仍用于计数。保留完整转义单元。
              let end = 0;
              for (let i = 0; i < Math.min(count, 64); i++) {
                end += 6;
                if (seg[end] === String.fromCharCode(92) && ['n', 't'].includes(seg[end + 1])) end += 2;
              }
              first = seg.slice(0, end) + (end < seg.length ? '…' : '');
            }
          });
        };
        // 深层 JSON 也要检查。只跳过当前祖先链上的环，保留不同字段的计数。
        const walk = (root: unknown) => {
          const active = new WeakSet<object>();
          const stack: { value: unknown; leave?: boolean }[] = [{ value: root }];
          while (stack.length) {
            const { value, leave } = stack.pop()!;
            if (typeof value === 'string') scanText(value);
            else if (value && typeof value === 'object') {
              if (leave) { active.delete(value); continue; }
              if (active.has(value)) continue;
              active.add(value);
              stack.push({ value, leave: true });
              const items = Array.isArray(value) ? value : Object.values(value);
              for (let i = items.length - 1; i >= 0; i--) stack.push({ value: items[i] });
            }
          }
        };
        const input = event?.input as Record<string, unknown> | undefined;
        if ((event?.toolName === 'grep' || event?.toolName === 'ffgrep') && typeof input?.pattern === 'string') {
          // 这两个只读入口各自解释查询语法；路径和其他字段仍检查。
          const { pattern: _pattern, ...otherInputs } = input;
          walk(otherInputs);
        } else {
          walk(input ?? null);
        }
        let sample = '';
        if (first !== null) {
          try { sample = previewText(JSON.parse('"' + first + '"')); } catch { sample = ''; }
        }
        return { runs, total, sample };
      },
      [STAGE.DECIDE]: (s: any) => ({
        verdict: answerSet(s, [{ id: 'escape-run', when: (x: any) => x.runs > 0, why: '参数里有成串的转义' }]),
      }),
      [STAGE.ACT]: (s: any) => ({ blocked: s.verdict.verdict === 'blocked' }),
      [STAGE.REVIEW]: (s: any) => ({
        summary: s.blocked
          ? s.runs + ' 处、' + s.total + ' 个' + (s.sample ? '，一段应该是：' + s.sample : '')
          : '放行',
      }),
    };

    const { state } = runStages(stages, {});
    if (!state.blocked) return undefined;

    return {
      block: true,
      reason:
        '禁止写成串的转义：这段工具参数里有 ' + state.runs + ' 处成串的转义，共 ' + state.total + ' 个'
        + (state.sample ? '。解码样例（不代表原意）：' + state.sample : '')
        + '。若目标是普通文本，请直接写原文。若原样转义是硬要求，保留原意并报告冲突。',
    };
  });
}
