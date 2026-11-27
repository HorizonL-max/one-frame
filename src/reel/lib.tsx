import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

// 词锚不在这里：每条片子用 src/core/film.tsx 的 makeWords(ts) 拿 W / WE（老片子的字级 timing.json 先过 film.tsx 的 charsToWords）。

/** 当前帧绝对秒 */
export const useT = (): number => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};

// —— 缓动与 tween（对照 GSAP 名字）——
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const tw = (t: number, t0: number, d: number, ease: (x: number) => number = (x) => x) =>
  ease(clamp01((t - t0) / d));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const power1Out = (x: number) => 1 - Math.pow(1 - x, 2);
export const power2Out = (x: number) => 1 - Math.pow(1 - x, 3);
export const power3Out = (x: number) => 1 - Math.pow(1 - x, 4);
export const power2In = (x: number) => x * x * x;
export const inOut3 = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const sineInOut = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
export const backOut = (s = 1.70158) => (x: number) => {
  const u = x - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};

/** 三段式可见度：入场 [inAt, inAt+inDur]，出场 [outAt, outAt+outDur] */
export const vis = (t: number, inAt: number, inDur: number, outAt: number, outDur = 0.25) =>
  tw(t, inAt, inDur, power2Out) * (1 - tw(t, outAt, outDur, power1Out));

/** 降权留守：demoteAt 之后压暗缩小，仍占原槽 */
export const demote = (t: number, at: number, to = 0.42) => {
  const p = tw(t, at, 0.35, power2Out);
  return {opacity: lerp(1, to, p), scale: lerp(1, 0.965, p)};
};

// —— 线稿图标（lucide 风格手写路径，24×24）——
export const Icon: React.FC<{d: string[]; size: number; color: string; stroke?: number; style?: React.CSSProperties}> = ({
  d,
  size,
  color,
  stroke = 2,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={style}>
    {d.map((p, i) => (
      <path key={i} d={p} />
    ))}
  </svg>
);

export const IC = {
  alert: ['M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z', 'M12 9v4', 'M12 17h.01'],
  sparkles: ['M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z', 'M19 3v4', 'M21 5h-4', 'M5 17v3', 'M6.5 18.5h-3'],
  bot: ['M12 8V4H8', 'M4 8h16a0 0 0 0 1 0 0v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z', 'M2 14h2', 'M20 14h2', 'M15 13v2', 'M9 13v2'],
  chat: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z'],
  wand: ['M15 4V2', 'M15 16v-2', 'M8 9h2', 'M20 9h2', 'M17.8 11.8 19 13', 'M15 9h.01', 'M17.8 6.2 19 5', 'M3 21l9-9', 'M12.2 6.2 11 5'],
  yen: ['M12 9.5V21', 'M6 3l6 6.5L18 3', 'M6 15h12', 'M6 11h12'],
  power: ['M12 2v10', 'M18.4 6.6a9 9 0 1 1-12.77.04'],
  user: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'],
  send: ['M22 2 11 13', 'M22 2 15 22l-4-9-9-4Z'],
  mail: ['M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z', 'm22 6-10 7L2 6'],
  calendar: ['M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z', 'M16 2v4', 'M8 2v4', 'M3 10h18'],
  receipt: ['M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2Z', 'M8 8h8', 'M8 12h8', 'M8 16h5'],
  card: ['M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z', 'M2 10h20', 'M6 15h4'],
  plane: ['M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z'],
  tag: ['M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4Z', 'M7 7h.01'],
  venue: ['M3 21h18', 'M5 21V8l7-5 7 5v13', 'M9 21v-6h6v6'],
  scale: ['M12 3v18', 'M5 21h14', 'M3 7h18', 'm6 7-3 7a3 3 0 0 0 6 0Z', 'm18 7-3 7a3 3 0 0 0 6 0Z'],
  key: ['M15.5 7.5a4.5 4.5 0 1 1-6.36 6.36A4.5 4.5 0 0 1 15.5 7.5Z', 'm14 9 7-7', 'm18 5 3 3', 'm15 8 2 2'],
  door: ['M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17', 'M3 21h18', 'M15 12h.01'],
  lock: ['M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z', 'M7 11V7a5 5 0 0 1 10 0v4'],
  clock: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 6v6l4 2'],
  megaphone: ['m3 11 18-5v12L3 13v-2Z', 'M11.6 16.8a3 3 0 1 1-5.8-1.6'],
  pin: ['M12 17v5', 'M9 10.8V5h6v5.8l3 3.2H6Z', 'M8 2h8'],
  table: ['M3 3h18v18H3Z', 'M3 9h18', 'M3 15h18', 'M9 3v18'],
  check: ['M20 6 9 17l-5-5'],
  x: ['M18 6 6 18', 'm6 6 12 12'],
  play: ['M6 3l14 9-14 9Z'],
  note: ['M4 3h12l4 4v14H4Z', 'M8 9h8', 'M8 13h8', 'M8 17h5'],
  folder: ['M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z', 'm9 13 2 2 4-4'],
  bell: ['M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9', 'M10.3 21a1.94 1.94 0 0 0 3.4 0'],
  radar: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M12 12 19 5'],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.3-4.3'],
  cart: ['M3 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.6L22 7H6', 'M9 21h.01', 'M18 21h.01'],
  drop: ['M12 2.7 6.3 9.3a7 7 0 1 0 11.4 0Z'],
  shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z'],
  book: ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5Z', 'M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5'],
  image: ['M3 3h18v18H3Z', 'M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z', 'm21 15-5-5L5 21'],
  pause: ['M6 4h4v16H6Z', 'M14 4h4v16h-4Z'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  refresh: ['M21 12a9 9 0 1 1-3-6.7L21 8', 'M21 3v5h-5'],
  brief: ['M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2', 'M9 3h6v4H9Z', 'm9 14 2 2 4-4'],
};
