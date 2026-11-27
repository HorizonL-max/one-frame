#!/usr/bin/env python3
"""把逐句对齐结果写成片子的 timing.ts（每句属于第几个镜头、字幕、几秒开口）。

先对粗剪后的人声做逐句对齐（kit 自带的 scripts/timestamps_cpu.py，用 kit 自己的 Python 环境）：
  ~/.kit-runtime/venv/bin/python -I scripts/timestamps_cpu.py voice.wav script.json timestamps.json
  script.json = {"sentences": ["句子1", "句子2", ...]}，句子按实际说的写（口误、口头禅照写，对齐才准）

再写一个镜头表 shots.txt，一行一句，和 script.json 的句子一一对应：
  镜头号|字幕（字幕可以和说的不一样，加标点、改错字）
  1|我是怎么从一天最多剪两三条
  1|到现在一觉睡醒
  2|一条视频给你们讲明白

然后：
  python3 scripts/timing_from_ts.py timestamps.json shots.txt src/films/<片号>/timing.ts --frames 2656
  --frames 是 voice.wav / host.mp4 的总帧数（roughcut.py 打印过，也在 edl.json 里）
"""
import argparse, json

ap = argparse.ArgumentParser()
ap.add_argument('ts')
ap.add_argument('shots')
ap.add_argument('out')
ap.add_argument('--frames', type=int, required=True)
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--title', default='')
a = ap.parse_args()
sent = json.load(open(a.ts))['sentences']
rows = [l.rstrip('\n').split('|', 1) for l in open(a.shots, encoding='utf-8') if l.strip() and not l.startswith('#')]
if len(rows) != len(sent):
    raise SystemExit(f'镜头表 {len(rows)} 行，对齐结果 {len(sent)} 句，对不上')
bad = [s for s in sent if not s.get('ok', True)]
if bad:
    print(f'⚠️ 有 {len(bad)} 句对齐没把握，检查一下：', '；'.join(s['text'] for s in bad))
last_end = sent[-1]['end']
out = [
    f'// 片子{(" " + a.title) if a.title else ""}的时间表，由 scripts/timing_from_ts.py 从逐句对齐结果生成。',
    '// 重录或改剪以后重新生成；画面里的时间点都写成 L(镜头, 第几句)，会全部跟着对齐。',
    "import {Line, makeTiming} from '../../core/film';",
    '',
    '/** [镜头号, 这一句字幕, 这一句开口的时刻（秒）] */',
    'export const LINES: Line[] = [',
]
for (shot, text), s in zip(rows, sent):
    out.append(f"  [{int(shot)}, {json.dumps(text.strip(), ensure_ascii=False)}, {s['start']:.2f}],")
out += [
    '];',
    '',
    f'const T = makeTiming(LINES, {{total: {a.frames} / {a.fps}, lastEnd: {last_end:.2f}}});',
    'export const {START, TOTAL, L, S, E, CUES} = T;',
    '',
]
open(a.out, 'w', encoding='utf-8').write('\n'.join(out))
print(f'== {len(rows)} 句、{len({r[0] for r in rows})} 个镜头 → {a.out}')
