import React from 'react';
import {useSec} from '../core/base';

// 发布会白卡的运动工具：缓动、弹簧、pop、震动。时间单位都是秒（相对所在的 Sequence；片子里不包 Sequence 时就是成片绝对秒）。
// 词级锚点不在这里：用 src/core/film.tsx 的 makeWords。

/** 设计帧：F(n) = 30fps 下 n 帧是多少秒。动效时长都按它写，换输出帧率节奏不变 */
export const FPS = 30;
export const F = (n: number) => n / FPS;
/** 当前时间（秒） */
export const useT = useSec;

/**
 * 防抖三件套（画面抖是观众一眼能看出的硬伤）：
 * - 坐标一律整数像素：abs() 和 R()，别把小数直接写进 left / top / translate；
 * - 缩放落定后归 1：sc()，别留 1.00001 这种小数缩放，文字边缘会逐帧来回抖；
 * - 入场只做透明度 + 整数位移 + 落定归 1 的缩放。
 */
export const R = Math.round;
export const abs = (x: number, y: number, w?: number, h?: number): React.CSSProperties => ({position: 'absolute', left: R(x), top: R(y), ...(w !== undefined ? {width: R(w)} : {}), ...(h !== undefined ? {height: R(h)} : {})});
export const sc = (s: number) => (Math.abs(s - 1) < 0.0015 ? 1 : s);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const ax = 1 - 3 * x2 + 3 * x1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 1 - 3 * y2 + 3 * y1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sy = (u: number) => ((ay * u + by) * u + cy) * u;
  const solve = (x: number) => {
    let lo = 0, hi = 1, u = x;
    for (let i = 0; i < 30; i++) {
      const v = sx(u);
      if (Math.abs(v - x) < 1e-6) break;
      if (v < x) lo = u;
      else hi = u;
      u = (lo + hi) / 2;
    }
    return u;
  };
  return (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : sy(solve(t)));
};
export const EASE = {
  snappy: bezier(0.16, 1, 0.3, 1),
  out: bezier(0.22, 1, 0.36, 1),
  smooth: bezier(0.65, 0, 0.35, 1),
  swift: bezier(0.4, 0, 0.2, 1),
  heavyOut: bezier(0.12, 0.9, 0.2, 1),
  iris: bezier(0.62, 0, 0.32, 1),
  exit: bezier(0.7, 0, 0.84, 0),
  anticip: bezier(0.5, -0.32, 0.25, 1),
  inQ: (x: number) => x * x,
  inC: (x: number) => x * x * x,
  outC: (x: number) => 1 - Math.pow(1 - x, 3),
  expoOut: (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  back: (x: number) => {
    const s = 1.7, u = x - 1;
    return 1 + (s + 1) * u * u * u + s * u * u;
  },
  lin: (x: number) => x,
};
/** t 在 [t0, t0+dur] 归一化后过缓动 */
export const rs = (t: number, t0: number, dur: number, ease: (x: number) => number = EASE.snappy) => ease(clamp01((t - t0) / Math.max(1e-6, dur)));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** 阻尼弹簧（秒制，0→1） */
export const sp = (t: number, t0: number, damping = 14, stiffness = 170) => {
  const x = t - t0;
  if (x <= 0) return 0;
  const w0 = Math.sqrt(stiffness), z = damping / (2 * Math.sqrt(stiffness));
  if (z >= 1) return 1 - Math.exp(-w0 * x) * (1 + w0 * x);
  const wd = w0 * Math.sqrt(1 - z * z);
  const v = 1 - Math.exp(-z * w0 * x) * (Math.cos(wd * x) + ((z * w0) / wd) * Math.sin(wd * x));
  return Math.abs(v - 1) < 1e-4 && x > 0.6 ? 1 : v;
};
/** 卡通 pop：0→1.12→0.96→1，12f */
export const pop = (t: number, t0: number, amp = 1) => {
  const x = (t - t0) / F(12);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const k = [0, 1.12, 0.96, 1];
  const seg = Math.min(2, Math.floor(x * 3));
  const p = x * 3 - seg;
  const e = seg === 0 ? EASE.outC(p) : EASE.smooth(p);
  const v = mix(k[seg], k[seg + 1], e);
  return amp === 1 ? v : 1 + (v - 1) * amp;
};
/** 落地 squash：[sx, sy]，4f 回正 */
export const squash = (t: number, t0: number, k = 1): [number, number] => {
  const x = (t - t0) / F(5);
  if (x < 0 || x >= 1) return [1, 1];
  const s = Math.sin(Math.PI * x) * k;
  return [1 + 0.1 * s, 1 - 0.14 * s];
};
/** 三段式可见度：入 [a, a+ia]，出 [b, b+ob] */
export const vis = (t: number, a: number, ia: number, b: number, ob = 0.3) => rs(t, a, ia, EASE.out) * (1 - rs(t, b, ob, EASE.inQ));
/** 衰减震动 */
export const shake = (t: number, t0: number, amp: number, dur = 0.4, seed = 1): [number, number] => {
  const x = t - t0;
  if (x < 0 || x > dur) return [0, 0];
  const k = amp * Math.exp(-x / (dur / 4));
  return [k * Math.sin(x * 83 + seed), k * Math.cos(x * 71 + seed * 2)];
};
/** 衰减摆动（荡 n 下停） */
export const swing = (t: number, t0: number, amp: number, period = 0.5, decay = 0.9) => {
  const x = t - t0;
  if (x <= 0) return 0;
  return amp * Math.exp(-x / decay) * Math.sin((2 * Math.PI * x) / period);
};
/** 舞台极缓推：1 + clamp(0.005×镜长, 0.012, 0.05) */
export const push = (t: number, a: number, b: number) => {
  const end = 1 + Math.max(0.012, Math.min(0.05, 0.005 * (b - a)));
  return mix(1, end, clamp01((t - a) / (b - a)));
};
export const r2 = (x: number) => Math.round(x * 100) / 100;
