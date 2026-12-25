// 接线判据：这个插件**只注册一个钩子**，且配置是每次调用现读的。
//
// 2026-11-26 使用者定的范围：只保留 tool_call 与「拒绝执行」。
// 原来的 session_start（读配置缓存）、tool_result、message_end（还原）、
// /escape-guard 命令全部删除，所以这里要钉的就是「删干净了」——
// 留着一条没人要的钩子，等于给以后的人一个「这里还该有逻辑」的暗示。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BS = String.fromCharCode(92);
const SEG3 = BS + "u4f60" + BS + "u597d" + BS + "u4e16";

async function setup(cfgObj: any = {}) {
  const CFG = path.join(os.tmpdir(), "esc-wire-" + process.pid + "-" + Math.random().toString(36).slice(2) + ".json");
  fs.writeFileSync(CFG, JSON.stringify(cfgObj));
  process.env.ESC_GUARD_CONFIG = CFG;
  const prevLog = console.log;
  console.log = () => {};
  try {
    const install = (await import("../src/index.ts")).default;
    const hooks: string[] = [];
    const h: Record<string, any> = {};
    const cmds: Record<string, any> = {};
    await install({
      on(e: string, f: any) { hooks.push(e); h[e] = f; },
      registerCommand(n: string, spec: any) { cmds[n] = spec; },
    });
    return { hooks, h, cmds, CFG };
  } finally {
    console.log = prevLog;
  }
}

test("只注册 tool_call 一个钩子", async () => {
  const { hooks, CFG } = await setup();
  try {
    assert.deepEqual(hooks, ["tool_call"], "注册的钩子必须只有 tool_call，实际：" + JSON.stringify(hooks));
  } finally {
    fs.rmSync(CFG, { force: true });
  }
});

test("不再注册任何命令（还原与观察面都已删）", async () => {
  const { cmds, CFG } = await setup();
  try {
    assert.deepEqual(Object.keys(cmds), [], "不该注册命令，实际：" + JSON.stringify(Object.keys(cmds)));
  } finally {
    fs.rmSync(CFG, { force: true });
  }
});

test("未变化的设置不用重复读文件，写入和删除后立即重新判断", async () => {
  const { h, CFG } = await setup();
  const saved = fs.readFileSync;
  let reads = 0;
  fs.readFileSync = ((file: unknown, ...options: unknown[]) => {
    if (file === CFG) reads++;
    return Reflect.apply(saved, fs, [file, ...options]);
  }) as typeof saved;
  const run = () => h["tool_call"]({ input: { content: SEG3 } });
  try {
    assert.equal((await run())?.block, true);
    const initial = reads;
    for (let i = 0; i < 100; i++) assert.equal((await run())?.block, true);
    assert.equal(reads, initial);
    fs.writeFileSync(CFG, '{"on":false}');
    assert.equal(await run(), undefined);
    fs.rmSync(CFG);
    assert.equal((await run())?.block, true);
  } finally {
    fs.readFileSync = saved;
    fs.rmSync(CFG, { force: true });
  }
});

test("配置每次调用现读：改完文件下一次调用就生效，不用重装也不用重开会话", async () => {
  const { h, CFG } = await setup();
  try {
    const first = await h["tool_call"]({ input: { content: SEG3 } });
    assert.equal(first?.block, true, "前提：默认配置下应当拦");

    // 只改盘上的配置，不重新 install、不碰任何缓存
    fs.writeFileSync(CFG, JSON.stringify({ block: { on: false } }));
    const second = await h["tool_call"]({ input: { content: SEG3 } });
    assert.equal(second, undefined, "关掉之后下一次调用就该放行，实际：" + JSON.stringify(second));
  } finally {
    fs.rmSync(CFG, { force: true });
  }
});

test('非法门槛不做隐式转换，默认对象不共享可变状态', async () => {
  const { CFG } = await setup();
  try {
    const { readConfig } = await import('../src/config.ts');
    for (const min of [true, '1', [2], 1.5, 0, -2, Number.MAX_SAFE_INTEGER + 1]) {
      fs.writeFileSync(CFG, JSON.stringify({block:{min}}));
      assert.equal(readConfig().block.min, 3);
    }
    fs.writeFileSync(CFG, '{');
    readConfig().block.on = false;
    assert.equal(readConfig().block.on, true);
  } finally { fs.rmSync(CFG, {force:true}); }
});
test('长转义只预览前 64 个单元，计数完整',async()=>{
  const {h,CFG}=await setup();
  try {
    const r=await h.tool_call({input:{text:SEG3.repeat(2000)}});
    assert.ok(r.block && r.reason.length < 250);
    assert.match(r.reason,/6000 个/);
  } finally { fs.rmSync(CFG,{force:true}); }
});

test('普通调用不查设置文件；带转义的单次调用只检查一次版本', async () => {
  const {h, CFG} = await setup();
  const stat = fs.statSync;
  let checks = 0;
  try {
    fs.statSync = ((file: unknown, ...args: unknown[]) => {
      if (file === CFG) checks++;
      return Reflect.apply(stat, fs, [file, ...args]);
    }) as typeof stat;
    for (let i=0;i<50;i++) await h.tool_call({input:{path:'C:/work',text:'普通中文'}});
    assert.equal(checks,0);
    assert.ok((await h.tool_call({input:{a:SEG3,b:SEG3}})).block);
    assert.equal(checks,1);
  } finally { fs.statSync=stat; fs.rmSync(CFG,{force:true}); }
});
