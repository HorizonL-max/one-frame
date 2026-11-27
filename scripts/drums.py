#!/usr/bin/env python3
"""给背景音乐候选量鼓点密度，挑鼓点稀的（口播片用，鼓点密的盖人声、用户嫌不好听）。

用法（要 librosa，用 kit 自己的环境 ~/.kit-runtime/venv/bin/python，没有就先 bash scripts/setup.sh）：
  ~/.kit-runtime/venv/bin/python -I scripts/drums.py 292:Relax\\ Beat 655:Chillax          # Mixkit 曲子编号:名字，直接读网上的音频流，不存文件
  ~/.kit-runtime/venv/bin/python -I scripts/drums.py public/bgm/relax-beat.mp3 a.mp3       # 本地文件
Mixkit 编号从曲库页面的试听地址里看：https://assets.mixkit.co/music/<编号>/<编号>.mp3

看三列：打击点（每秒几个，口播片挑 2 以下）、打击乐占比（越小鼓越轻）、前 90 秒每 5 秒的音量（开头不能有长前奏）。
参考：House Vibez 打击点 5.2、占比 0.24（用户嫌密）；Relax Beat 0.9、0.04（F001 用的）。
"""
import subprocess, sys
import numpy as np
import librosa

SR = 22050


def load(src, start=8, dur=60):
    url = src if not src.split(':')[0].isdigit() else None
    if url is None:
        mid = src.split(':')[0]
        url = f'https://assets.mixkit.co/music/{mid}/{mid}.mp3'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start), '-t', str(dur), '-i', url, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, timeout=180).stdout
    total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', url], capture_output=True, text=True, timeout=60).stdout.strip() or 0)
    return url, np.frombuffer(raw, dtype=np.float32), total


def envelope(url):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-t', '90', '-i', url, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], capture_output=True, timeout=180).stdout
    y = np.frombuffer(raw, dtype=np.float32)
    seg = 8000 * 5
    return [round(20 * np.log10(np.sqrt(np.mean(y[i:i + seg] ** 2)) + 1e-9)) for i in range(0, len(y), seg)]


rows = []
items = sys.argv[1:]
for k, it in enumerate(items):
    name = it.split(':', 1)[1] if ':' in it and it.split(':')[0].isdigit() else it
    try:
        url, y, total = load(it)
        yp = librosa.effects.percussive(y, margin=3.0)
        on = librosa.onset.onset_detect(y=yp, sr=SR, units='time')
        tempo, _ = librosa.beat.beat_track(y=y, sr=SR)
        rows.append((len(on) / (len(y) / SR), name, total, float(np.atleast_1d(tempo)[0]), float(np.sqrt(np.mean(yp ** 2)) / np.sqrt(np.mean(y ** 2))), envelope(url)))
    except Exception as e:
        print('ERR', name, e, flush=True)
    print(f'PROGRESS {k + 1}/{len(items)} {name}', flush=True)
rows.sort()
for ops, name, total, bpm, pr, env in rows:
    print(f'{name:28s} {total:5.0f}s {bpm:4.0f} BPM  打击点 {ops:4.1f}/s  打击乐占比 {pr:.2f}  每5秒音量 {" ".join(map(str, env))}')
