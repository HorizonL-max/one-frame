// 各套风格共用的地基：时间与缓动、画布、种子随机、字幕条目类型。风格自己的东西（配色、字体、组件）不放这里。
import React, {createContext, useContext} from 'react';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';

// ---------- 时间与缓动 ----------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const outCubic = (p: number) => 1 - Math.pow(1 - p, 3);
export const outExpo = (p: number) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
export const inOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const outBack = (p: number, s = 1.6) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
export const outQuint = (p: number) => 1 - Math.pow(1 - p, 5);
/** 解析弹簧：tau 是经过的秒数。默认略带一点回弹，约 0.55 秒落定 */
export const spring = (tau: number, w = 13, z = 0.78) => {
  if (tau <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + ((z * w) / wd) * Math.sin(wd * tau));
};
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** 当前时间（秒），相对所在 Sequence */
export const useSec = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};
/** 从 at 开始、历时 dur 的 0→1 进度 */
export const ramp = (t: number, at: number, dur: number, ease: (p: number) => number = outCubic) => ease(clamp01((t - at) / dur));

// ---------- 画布 ----------
/** 当前画布的尺寸和类型：wide = 16:9 横屏，std = 4:3 一类，tall = 竖屏 / 3:4 */
export const useCanvas = () => {
  const {width, height} = useVideoConfig();
  const r = width / height;
  return {w: width, h: height, kind: (r > 1.5 ? 'wide' : r >= 1 ? 'std' : 'tall') as 'wide' | 'std' | 'tall'};
};
/**
 * 自适应：里面的内容按 width（设计宽度）做，画布放不下时等比缩小到刚好放下（两侧各留 margin）。
 * 画布够宽时不放大。用于那些按横屏排开的宽组件。
 */
export const Fit: React.FC<{width: number; margin?: number; origin?: string; style?: React.CSSProperties; children: React.ReactNode}> = ({width, margin = 60, origin = 'center center', style, children}) => {
  const {w} = useCanvas();
  const k = Math.min(1, (w - margin * 2) / width);
  return <div style={{width, flexShrink: 0, transform: k < 1 ? `scale(${k})` : undefined, transformOrigin: origin, ...style}}>{children}</div>;
};

// ---------- 种子随机 ----------
// 每条片子一个种子（Film），片里每个镜头一个名字（Shot）。组件里没被明确指定的「风味」参数
// 由 种子 + 镜头名 + 组件名 推算，只在各自的安全范围内取值：
//   · 不同片子 → 不同；同一片子的不同镜头 → 不同；同一片子重渲、返修 → 永远不变。
//   · 明确传了参数的，永远以传的为准。
//   · 不包 Film，或 Film random={false}（验证片用）→ 一律用默认值。
type FilmCtx = {seed: string | null; shot: string};
const FilmContext = createContext<FilmCtx>({seed: null, shot: ''});
export const Film: React.FC<{seed?: string; random?: boolean; children: React.ReactNode}> = ({seed, random: on = true, children}) => (
  <FilmContext.Provider value={{seed: on && seed ? seed : null, shot: ''}}>{children}</FilmContext.Provider>
);
export const Shot: React.FC<{id: string; children: React.ReactNode}> = ({id, children}) => {
  const f = useContext(FilmContext);
  return <FilmContext.Provider value={{seed: f.seed, shot: id}}>{children}</FilmContext.Provider>;
};
/** 组件内取随机风味：range 在 [min,max] 里取数，pick 在几个选项里挑，sign 取正负。没开随机时返回默认值 */
export const useVary = (name: string) => {
  const {seed, shot} = useContext(FilmContext);
  const r = (k: string) => random(`${seed}|${shot}|${name}|${k}`);
  return {
    on: seed !== null,
    range: (k: string, min: number, max: number, dflt: number) => (seed === null ? dflt : lerp(min, max, r(k))),
    pick: <T,>(k: string, options: T[], dflt: T): T => (seed === null ? dflt : options[Math.floor(r(k) * options.length) % options.length]),
    sign: (k: string, dflt = 1) => (seed === null ? dflt : r(k) < 0.5 ? -1 : 1),
  };
};


/** 一条字幕：from 到 to 秒显示 text */
export type Cue = {from: number; to: number; text: string};
