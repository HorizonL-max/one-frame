#!/usr/bin/env python3
"""口播中间要停下来插一段别的东西（放实测片、放一段带原声的素材）时，生成带空档的 timing.ts。

先照常做：roughcut.py 粗剪 → timestamps_cpu.py 逐句对齐 → 写镜头表 shots.txt。然后：
  python3 scripts/timing_gap.py <timestamps.json> <shots.txt> <src/films/片号/timing.ts> <public/film/片号/edl.json> --seg -2 --gap 16.2 [--title 片名]

--seg  空档插在粗剪表第几段的开头（从 0 数，负数从后往前数：-1 = 最后一段，-2 = 倒数第二段）。
       只能插在两段之间，所以想插的位置要先在粗剪表里切成一个接缝。
--gap  插进去多少秒。

生成的 timing.ts 多导出两个量：CUT（接缝在人声 / 人像素材里的位置，秒）和 GAP。接缝之后的句子在片子里的时刻 = 素材里的时刻 + GAP。
片子里要配合做三件事（F002 是第一条这样做的，照它抄）：
  1. 人声拆两段放：<Sequence durationInFrames={CUT 帧}><Audio src={VOICE}/></Sequence>
                   <Sequence from={CUT 帧 + GAP 帧}><Audio src={VOICE} trimBefore={CUT 帧}/></Sequence>
  2. 接缝之后的人像镜头给 HostSplit 的 host 传 {at: 镜头开始, srcAt: 镜头开始 - GAP}，嘴型才对得上。
  3. 空档里那段自己排时间（从 CUT 起算）；配乐要不要让开自己定。字幕在空档里不显示（CUES 已处理）。
"""
import argparse, json, subprocess, sys, os

ap = argparse.ArgumentParser()
ap.add_argument('ts'); ap.add_argument('shots'); ap.add_argument('out'); ap.add_argument('edl')
ap.add_argument('--seg', type=int, required=True)
ap.add_argument('--gap', type=float, required=True)
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--title', default='')
a = ap.parse_args()
edl = json.load(open(a.edl))
frames = edl['frames']
cut = round(edl['segs'][a.seg]['at'] * a.fps)
last_end = json.load(open(a.ts))['sentences'][-1]['end']
here = os.path.dirname(os.path.abspath(__file__))
subprocess.run([sys.executable, os.path.join(here, 'timing_from_ts.py'), a.ts, a.shots, a.out, '--frames', str(frames), '--fps', str(a.fps), '--title', a.title], check=True)
s = open(a.out, encoding='utf-8').read()
head = s.split('const T = makeTiming')[0].replace('export const LINES: Line[] = [', 'const RAW: Line[] = [')
head += f'''/**
 * 口播在 CUT 处停下来，中间插 GAP 秒别的内容，再接着说。由 scripts/timing_gap.py 生成（--seg {a.seg} --gap {a.gap}）。
 * CUT = 接缝在人声 / 人像素材里的位置（秒）；接缝之后的句子在片子里的时刻 = 素材里的时刻 + GAP。
 */
export const CUT = {cut} / {a.fps};
export const GAP = {a.gap};
export const LINES: Line[] = RAW.map(([shot, text, at]) => [shot, text, at >= CUT ? at + GAP : at]);

const T = makeTiming(LINES, {{total: {frames} / {a.fps} + GAP, lastEnd: {last_end:.2f} + GAP}});
const {{START, TOTAL, L, S, E}} = T;
export {{START, TOTAL, L, S, E}};
/** 字幕：空档里不出字幕（接缝前最后一句只显示到说完） */
export const CUES = T.CUES.map((c) => (c.from < CUT && c.to > CUT ? {{...c, to: CUT + 0.2}} : c));
'''
open(a.out, 'w', encoding='utf-8').write(head)
print(f'== CUT = 第 {cut} 帧（{cut / a.fps:.2f} 秒），GAP = {a.gap} 秒，片子总长 {frames / a.fps + a.gap:.2f} 秒 → {a.out}')
