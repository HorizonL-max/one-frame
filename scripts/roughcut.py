#!/usr/bin/env python3
"""口播原片按剪切表粗剪：同一张表同时出人声 voice.wav 和人像代理片 host.mp4，两者同一条时间轴。

这样人像镜头放在片子任何位置，嘴型都对得上（片子第 N 帧 = 人像第 N 帧），不用算偏移。

用法：
  python3 scripts/roughcut.py <原片> <剪切表.json> <输出目录> [--crop 2160:2160:0:560] [--size 1800] [--lufs -16]

剪切表：要留下的每一段 [原片里从第几秒开始, 留多少帧(30fps)]，按顺序接起来。比如
  [[16.14, 546], [39.94, 806], [68.10, 298], [83.50, 676], [121.46, 330]]
  挑重录里最好的那一遍，去掉开头说错的、长停顿。接缝尽量放在换镜头的地方（动画镜头或人像镜头开头），画面上就看不到跳切。

--crop 是 ffmpeg 的 crop（宽:高:x:y，按原片画面算，竖拍的手机素材注意已经转正）。默认从画面里裁一块方的：
  素材比 4:3 画面上下多留一圈，人像卡片的构图和切近景才有余量。眼睛大约放在方块高度的 0.39。
响度：先量粗剪后的整体响度，整体抬到 --lufs（默认 -16 LUFS），再用限幅器压住峰值（真峰值约 -1.5 dB）。
输出：voice.wav（48k 单声道）、host.mp4（30fps、无声、H.264）、edl.json（每段在片子里从第几秒开始，查接缝用）。
"""
import argparse, json, os, re, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument('src')
ap.add_argument('edl')
ap.add_argument('out')
ap.add_argument('--crop', default=None)
ap.add_argument('--size', type=int, default=1800)
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--lufs', type=float, default=-16.0)
ap.add_argument('--crf', type=int, default=19)
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
segs = json.load(open(a.edl))
if isinstance(segs, dict):
    segs = segs['segs']


def probe(*keys):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:stream_side_data=rotation', '-of', 'json', a.src], capture_output=True, text=True)
    st = json.loads(r.stdout)['streams'][0]
    w, h = st['width'], st['height']
    rot = 0
    for sd in st.get('side_data_list', []) or []:
        rot = int(sd.get('rotation', 0))
    if abs(rot) == 90:
        w, h = h, w
    return w, h


crop = a.crop
if not crop:
    w, h = probe()
    s = min(w, h)
    # 竖拍口播：眼睛一般在原片高度的 0.365 左右，让它落在方块的 0.39（F001 实测）
    y = int(max(0, min(h - s, h * 0.365 - s * 0.39))) if h > w else 0
    x = (w - s) // 2
    crop = f'{s}:{s}:{x}:{y}'
    print(f'== 自动裁方块 crop={crop}（原片 {w}x{h}）。脸不在方块里就用 --crop 自己给', flush=True)

fa, fv, plan, acc = [], [], [], 0
for i, (s0, n) in enumerate(segs):
    d = n / a.fps
    fa.append(f'[0:a]atrim={s0:.4f}:{s0 + d:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={d - 0.012:.4f}:d=0.012[a{i}]')
    fv.append(f'[0:v]trim={s0:.4f}:{s0 + d:.4f},setpts=PTS-STARTPTS,fps={a.fps},crop={crop},scale={a.size}:{a.size}:flags=lanczos[v{i}]')
    plan.append({'src': s0, 'frames': n, 'at': acc / a.fps})
    acc += n
k = len(segs)
af = os.path.join(a.out, '_a.txt')
vf = os.path.join(a.out, '_v.txt')
open(af, 'w').write(';'.join(fa) + ';' + ''.join(f'[a{i}]' for i in range(k)) + f'concat=n={k}:v=0:a=1,highpass=f=70[ao]')
open(vf, 'w').write(';'.join(fv) + ';' + ''.join(f'[v{i}]' for i in range(k)) + f'concat=n={k}:v=1:a=0,format=yuv420p[vo]')
json.dump({'frames': acc, 'seconds': acc / a.fps, 'segs': plan}, open(os.path.join(a.out, 'edl.json'), 'w'), indent=1, ensure_ascii=False)
print(f'== 一共 {acc} 帧 = {acc / a.fps:.3f} 秒；接缝在 ' + '、'.join(f'{p["at"]:.2f}' for p in plan[1:]) + ' 秒', flush=True)

raw = os.path.join(a.out, '_raw.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.src, '-filter_complex_script', af, '-map', '[ao]', '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', raw], check=True)
m = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', raw, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.search(r'"input_i"\s*:\s*"(-?[\d.]+)"', m).group(1))
gain = a.lufs - I
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.84:level=disabled:attack=3:release=60', '-ar', '48000', '-c:a', 'pcm_s16le', os.path.join(a.out, 'voice.wav')], check=True)
print(f'== 人声：原来 {I:.1f} LUFS，抬了 {gain:+.1f} dB → voice.wav', flush=True)
print('PROGRESS 1/2 人声', flush=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.src, '-filter_complex_script', vf, '-map', '[vo]', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', str(a.crf), '-g', str(a.fps), '-movflags', '+faststart', os.path.join(a.out, 'host.mp4')], check=True)
print('PROGRESS 2/2 人像', flush=True)
for f in (af, vf, raw):
    os.remove(f)
print('== 完成：voice.wav、host.mp4、edl.json →', a.out)
