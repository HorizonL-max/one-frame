#!/usr/bin/env node
// 斜向胶卷（reel）画廊：每个组件截一帧（冻结在入场落定的时刻），再拼一张总览。约 1 分钟。
//   node scripts/reel_gallery.mjs [输出目录，默认 out/reel-gallery] [--scale 0.5]
// 输出 <目录>/<组件名>.jpg 和 <目录>/总览.jpg。组件清单 = src/demos/reel.tsx 里的 it(...) 行，顺序即帧序。
import {execFileSync} from 'child_process';
import fs from 'fs';
import {createRequire} from 'module';
import os from 'os';
import path from 'path';
import {fileURLToPath} from 'url';
const kit = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cwd = process.cwd();
process.chdir(kit);
const RT = process.env.KIT_RUNTIME || path.join(os.homedir(), '.kit-runtime');
const req = createRequire(path.join(RT, 'package.json'));
const {bundle} = req('@remotion/bundler');
const {renderStill, selectComposition, getCompositions} = req('@remotion/renderer');
const args = process.argv.slice(2);
const si = args.indexOf('--scale');
const scale = si >= 0 ? Number(args.splice(si, 2)[1]) : 1;
const dir = path.resolve(cwd === kit ? kit : cwd, args[0] || 'out/reel-gallery');
fs.mkdirSync(dir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(kit, 'src/index.ts'), publicDir: path.join(kit, 'public'), webpackOverride: (c) => ({...c, resolve: {...c.resolve, modules: [path.join(RT, 'node_modules'), 'node_modules']}})});
const names = (await getCompositions(serveUrl)).map((c) => c.id).filter((id) => id.startsWith('Demo-RL-')).map((id) => id.slice(8));
const composition = await selectComposition({serveUrl, id: 'Reel-Gallery'});
const list = [];
for (let i = 0; i < names.length; i++) {
  const out = path.join(dir, `${names[i]}.jpg`);
  await renderStill({composition, serveUrl, output: out, frame: i, scale, imageFormat: 'jpeg', jpegQuality: 90});
  list.push(out);
  console.log(`PROGRESS ${i + 1}/${names.length} ${names[i]}`);
}
// 总览：6 列缩略图
const cols = 6, rows = Math.ceil(list.length / cols);
const txt = path.join(dir, '_list.txt');
fs.writeFileSync(txt, list.map((f) => `file '${f.replace(/'/g, "'\\''")}'\nduration 1\n`).join(''));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', txt, '-vf', `scale=360:270,tile=${cols}x${rows}`, '-frames:v', '1', '-update', '1', '-q:v', '3', path.join(dir, '总览.jpg')]);
fs.unlinkSync(txt);
console.log('完成 →', dir);
process.exit(0);
