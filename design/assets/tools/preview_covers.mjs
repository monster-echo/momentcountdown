#!/usr/bin/env node
/**
 * 封面预览：把 Covers.ets + CoverPainter.ets 去掉类型后丢进无头 Chrome 画成一张总览图，
 * 用来在不打包 HAP 的情况下快速走查全部封面的构图（大卡 / 方形缩略 / 整屏三种比例）。
 *
 * 用法：node design/assets/tools/preview_covers.mjs [输出.png]
 * 依赖：本机装有 Google Chrome；Node ≥ 24（自带 stripTypeScriptTypes）。
 */
import { stripTypeScriptTypes } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const ETS = path.join(ROOT, 'entry/src/main/ets');
const OUT = process.argv[2] || path.join(ROOT, 'design/assets/preview/covers.png');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const work = mkdtempSync(path.join(tmpdir(), 'mc-covers-'));
const toJs = (file) => stripTypeScriptTypes(readFileSync(path.join(ETS, file), 'utf8'), { mode: 'strip' });

/** 去掉 import/export，拼成一个普通脚本内联进页面：无头截图不依赖模块加载时序。 */
function bundle(file) {
  return toJs(file)
    .replace(/^import[^;]*;\n/gm, '')
    .replace(/^export (?=(const|let|function|class|interface|type)\b)/gm, '');
}
const SCRIPT = bundle('model/Covers.ets') + '\n' + bundle('components/CoverPainter.ets');

writeFileSync(
  path.join(work, 'index.html'),
  `<!doctype html><meta charset="utf-8">
<style>
  body{margin:0;padding:24px;background:#2B2622;color:#F3E7DA;font:12px/1.5 -apple-system,"PingFang SC",sans-serif}
  h2{font-size:14px;margin:22px 0 10px;color:#FFB38A}
  .grid{display:grid;grid-template-columns:repeat(5,360px);gap:26px 18px}
  .cell{display:flex;flex-direction:column;gap:6px}
  .row{display:flex;gap:6px;align-items:flex-end}
  canvas{display:block;border-radius:12px}
  .hero{width:210px;height:120px}.sq{width:96px;height:96px}.tall{width:56px;height:121px;border-radius:10px}
  .name{color:#E9DCCD}.pro{color:#FFD36E}
</style>
<h2>基础封面 24（大卡 210×120 · 方 96 · 高 56×121）</h2><div class="grid" id="base"></div>
<h2>插画封面 16（★ 免费 4）</h2><div class="grid" id="illus"></div>
<h2>系列封面 4（Pro）</h2><div class="grid" id="series"></div>
<h2>灰阶（已过期）</h2><div class="grid" id="muted"></div>
<script>
(function(){
${SCRIPT}
const dpr = 2;
function paint(canvas, spec, w, h, opts, withText) {
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  CoverPainter.draw(ctx, w, h, spec.id, opts);
  if (withText) {
    ctx.fillStyle = coverInk(spec.id); ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('距 考研', 10, 20);
    ctx.font = '900 40px sans-serif'; ctx.fillText('22', 10, 62);
    ctx.font = 'bold 13px sans-serif'; ctx.fillText('天', 62, 62);
    ctx.font = '9px sans-serif'; ctx.fillText('2026.12.20 周日', 10, 110);
  }
}
function cell(spec, muted) {
  const el = document.createElement('div'); el.className = 'cell';
  const row = document.createElement('div'); row.className = 'row';
  const opts = { muted, tall: false, legible: true };
  for (const [cls, w, h, tall] of [['hero', 210, 120, false], ['sq', 96, 96, false], ['tall', 56, 121, true]]) {
    const c = document.createElement('canvas'); c.className = cls;
    paint(c, spec, w, h, { muted, tall, legible: true }, cls === 'hero');
    row.appendChild(c);
  }
  const name = document.createElement('div'); name.className = 'name' + (spec.pro ? ' pro' : '');
  name.textContent = spec.name + (spec.pro ? ' · PRO' : '') + '  ' + spec.id;
  el.appendChild(row); el.appendChild(name);
  return el;
}
function fill(id, list, muted) { const g = document.getElementById(id); for (const s of list) g.appendChild(cell(s, muted)); }
fill('base', baseCovers(), false); fill('illus', illustrationCovers(), false); fill('series', seriesCovers(), false);
fill('muted', baseCovers().slice(0, 7), true);
})();
</script>`
);

if (!existsSync(CHROME)) {
  console.error('未找到 Google Chrome：' + CHROME);
  process.exit(1);
}
rmSync(OUT, { force: true });
const CHROME_ARGS = [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
  '--allow-file-access-from-files', '--virtual-time-budget=4000'
];
try {
  execFileSync(CHROME, [...CHROME_ARGS, `--window-size=1900,3050`, `--screenshot=${OUT}`, 'file://' + path.join(work, 'index.html')],
    { stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8' });
} catch (e) {
  const log = String(e.stderr || '');
  console.error(log.split('\n').filter((l) => /CONSOLE|Uncaught|error|Error/.test(l)).slice(0, 12).join('\n'));
  throw e;
}
console.log('已生成 ' + path.relative(ROOT, OUT));
