#!/usr/bin/env node
// 渲染入口：依赖装在本机 ~/.kit-runtime（清单是本目录的 package.json，bash scripts/setup.sh 安装；移动盘是 exFAT，不放盘上）。
//   node render.mjs <合成ID> <输出.mp4|.png> [--still 帧号] [--range 起-止帧] [--scale 0.5] [--list]
import {createRequire} from 'module';
import os from 'os';
import path from 'path';
import {fileURLToPath} from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const RT = process.env.KIT_RUNTIME || path.join(os.homedir(), '.kit-runtime');
const req = createRequire(path.join(RT, 'package.json'));
const {bundle} = req('@remotion/bundler');
const {renderMedia, renderStill, selectComposition, getCompositions} = req('@remotion/renderer');

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf('--' + n); return i < 0 ? null : (args[i + 1] ?? true); };
const [id, out] = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').match(/^--(still|range|scale)$/));

const serveUrl = await bundle({
  entryPoint: path.join(here, 'src/index.ts'),
  publicDir: path.join(here, 'public'),
  webpackOverride: (c) => ({...c, resolve: {...c.resolve, modules: [path.join(RT, 'node_modules'), 'node_modules']}}),
});
if (args.includes('--list')) {
  for (const c of await getCompositions(serveUrl)) console.log(c.id, `${c.durationInFrames}f`, `${c.width}x${c.height}`);
  process.exit(0);
}
const composition = await selectComposition({serveUrl, id});
const scale = Number(flag('scale') || 1);
if (flag('still') !== null) {
  await renderStill({composition, serveUrl, output: path.resolve(out), frame: Number(flag('still')), scale});
} else {
  const r = flag('range');
  let last = -1;
  await renderMedia({
    composition, serveUrl, codec: 'h264', outputLocation: path.resolve(out), scale,
    frameRange: r ? r.split('-').map(Number) : null,
    onProgress: ({progress}) => { const p = Math.floor(progress * 100); if (p !== last) { last = p; console.log(`PROGRESS ${p}% 渲染 ${id}`); } },
  });
}
console.log('完成 →', out);
process.exit(0);
