#!/usr/bin/env node
// 一次打包，给一批合成各截一张图（比如给每个组件的演示片截缩略图，做「组件库」画面用）。
//   node scripts/thumbs.mjs <输出目录> <合成ID>:<秒>:<文件名> ...
//   例：node scripts/thumbs.mjs public/film/comps Std-BigStat:3:k01 Std-ChapterCard:3.4:k02
// 先用 node render.mjs --list 看有哪些合成；Std- 开头的是 4:3 版。
import {createRequire} from 'module';
import os from 'os';
import path from 'path';
import {fileURLToPath} from 'url';
const kit = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outCwd = process.cwd();
process.chdir(kit);
const RT = process.env.KIT_RUNTIME || path.join(os.homedir(), '.kit-runtime');
const req = createRequire(path.join(RT, 'package.json'));
const {bundle} = req('@remotion/bundler');
const {renderStill, selectComposition} = req('@remotion/renderer');
const [dirArg, ...items] = process.argv.slice(2);
const dir = path.resolve(outCwd, dirArg);
const serveUrl = await bundle({entryPoint: path.join(kit, 'src/index.ts'), publicDir: path.join(kit, 'public'), webpackOverride: (c) => ({...c, resolve: {...c.resolve, modules: [path.join(RT, 'node_modules'), 'node_modules']}})});
let i = 0;
for (const it of items) {
  const [id, sec, name] = it.split(':');
  const composition = await selectComposition({serveUrl, id});
  await renderStill({composition, serveUrl, output: path.join(dir, `${name || id}.jpg`), frame: Math.round(Number(sec) * composition.fps), scale: 0.5, imageFormat: 'jpeg', jpegQuality: 88});
  console.log(`PROGRESS ${++i}/${items.length} ${id}`);
}
process.exit(0);
