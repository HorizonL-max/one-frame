#!/usr/bin/env node
// 一次打包，连续渲多张静帧（检查画面用，比每张单独 render.mjs 快很多）。在哪个目录运行都行。
//   node scripts/stills.mjs <合成ID> <输出目录> <秒1> <秒2> ... [--scale 0.5]
// 输出 <输出目录>/t<秒×100>.jpg；拼成一张看：ffmpeg -pattern_type glob -i '<目录>/t*.jpg' -frames:v 1 -update 1 -vf "scale=480:-1,tile=4x3" sheet.jpg
import {createRequire} from 'module';
import os from 'os';
import path from 'path';
import {fileURLToPath} from 'url';
const kit = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(kit); // 不在 kit 目录里跑会卡住不出图（webpack 找不到依赖），所以先切过来
const RT = process.env.KIT_RUNTIME || path.join(os.homedir(), '.kit-runtime');
const req = createRequire(path.join(RT, 'package.json'));
const {bundle} = req('@remotion/bundler');
const {renderStill, selectComposition} = req('@remotion/renderer');
const args = process.argv.slice(2);
const si = args.indexOf('--scale');
const scale = si >= 0 ? Number(args.splice(si, 2)[1]) : 0.5;
const [id, dirArg, ...secs] = args;
const dir = path.resolve(process.env.INIT_CWD || process.cwd(), dirArg);
const serveUrl = await bundle({entryPoint: path.join(kit, 'src/index.ts'), publicDir: path.join(kit, 'public'), webpackOverride: (c) => ({...c, resolve: {...c.resolve, modules: [path.join(RT, 'node_modules'), 'node_modules']}})});
const composition = await selectComposition({serveUrl, id});
let i = 0;
for (const s of secs) {
  await renderStill({composition, serveUrl, output: path.join(dir, `t${String(Math.round(Number(s) * 100)).padStart(5, '0')}.jpg`), frame: Math.round(Number(s) * composition.fps), scale, imageFormat: 'jpeg', jpegQuality: 85});
  console.log(`PROGRESS ${++i}/${secs.length} 静帧 ${s}s`);
}
process.exit(0);
