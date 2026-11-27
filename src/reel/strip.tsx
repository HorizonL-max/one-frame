import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BRAND} from './brand';
import {C, CH, CW, FONT, NAME} from './theme';
import {clamp01, inOut3, lerp, power2In, power2Out, tw, useT} from './lib';

/**
 * 胶卷：FilmStrip 横向生成一条（齿孔 + 帧 + 边码），offset 连续变化 = 真滚动（整格数并进帧序号，正负都行）。
 * Backdrop：6 条胶卷按景深从远到近叠（远的细、暗、虚、慢；近的粗、虚焦、快；中间一条最清楚），角度各不相同，相邻反向滚。
 * SweepWipe：转场——一条大胶卷顺着 -20° 斜向猛扫过整屏。
 */
type Frame = {bg: string; kind: 'name' | 'mono' | 'blank' | 'small'};
const nf = (x: number, y: number) => `radial-gradient(ellipse 85% 80% at ${x}% ${y}%,#262a30 0,#16181c 60%,#0e1013 100%)`;
const FRAMES: Frame[] = [
  {bg: nf(50, 50), kind: 'name'},
  {bg: nf(40, 60), kind: 'blank'},
  {bg: nf(60, 40), kind: 'mono'},
  {bg: nf(50, 30), kind: 'blank'},
  {bg: nf(30, 50), kind: 'small'},
];
const FrameBody: React.FC<{k: Frame['kind']; fs: number; light?: boolean}> = ({k, fs, light}) => {
  const col = light ? 'rgba(230,235,240,.42)' : 'rgba(230,235,240,.17)';
  if (k === 'name') return <span style={{fontFamily: FONT.wide, fontSize: fs, color: col, letterSpacing: '.08em', whiteSpace: 'nowrap'}}>{NAME}</span>;
  if (k === 'mono') return <span style={{fontFamily: FONT.big, fontSize: fs * 1.5, color: col}}>{BRAND.mark}</span>;
  if (k === 'small') return <span style={{fontFamily: FONT.wide, fontSize: fs * 0.5, color: col, letterSpacing: '.4em', whiteSpace: 'nowrap'}}>{NAME}</span>;
  return null;
};

export const FilmStrip: React.FC<{len: number; thick: number; offset: number; start?: number; light?: boolean; edge?: boolean; holeOp?: number}> = ({
  len, thick, offset, start = 0, light = false, edge = true, holeOp = 0.5,
}) => {
  const B = Math.round(thick * 0.15), FW = Math.round(thick * 1.27), G = Math.round(FW * 0.03), step = FW + G, P = step / 4;
  const hA = B * 0.42, hL = hA * 0.74;
  const kk = Math.floor(offset / step), off = offset - kk * step, st0 = start + kk;
  const holes: React.ReactNode[] = [];
  for (let a = -(off % P), i = 0; a < len; a += P, i++) {
    for (const side of [0, 1]) {
      const c = side ? thick - B + (B - hA) * 0.42 : (B - hA) * 0.58;
      holes.push(<i key={`${i}-${side}`} style={{position: 'absolute', left: a + (P - hL) / 2, top: c, width: hL, height: hA, borderRadius: Math.max(2, hA * 0.16), background: C.sv, opacity: holeOp}} />);
    }
  }
  const frames: React.ReactNode[] = [];
  const fs = Math.round(thick * 0.2);
  for (let a = -off + G / 2, i = 0; a < len; a += step, i++) {
    const n = i + st0, f = FRAMES[((n % FRAMES.length) + FRAMES.length) % FRAMES.length];
    frames.push(
      <div key={`f${i}`} style={{position: 'absolute', left: a, top: B, width: FW, height: thick - 2 * B, background: light ? f.bg.replace('#262a30', '#454b54').replace('#16181c', '#2b2f35').replace('#0e1013', '#1d2024') : f.bg, borderRadius: 4, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <FrameBody k={f.kind} fs={fs} light={light} />
      </div>,
    );
    if (edge) frames.push(
      <b key={`e${i}`} style={{position: 'absolute', left: a + 8, top: B * 0.06, fontFamily: FONT.mono, fontWeight: 700, fontSize: B * 0.2, letterSpacing: B * 0.024, color: 'rgba(255,176,46,.55)', whiteSpace: 'nowrap'}}>
        {`${NAME}  ▸ ${String(Math.abs(n) % 100).padStart(2, '0')}   ▸ ${String(Math.abs(n) % 100).padStart(2, '0')}A`}
      </b>,
    );
  }
  return <div style={{position: 'absolute', left: 0, top: 0, width: len, height: thick, background: C.film, overflow: 'hidden'}}>{holes}{frames}</div>;
};

/** 背景的一条胶卷：cx/cy 中心，ang 角度，th 粗细，blur 虚化，op 不透明度，dir 方向（±1），v 速度（px/s），start 起始帧序号 */
export type StripLayer = {cx: number; cy: number; ang: number; th: number; blur: number; op: number; dir: number; v: number; start: number};
/** 默认 6 条：从远到近叠（远的细、虚、慢；近的粗、快；中间 -22° 那条最清楚），角度各不相同，相邻反向滚 */
export const BACKDROP_LAYERS: StripLayer[] = [
  {cx: 380, cy: 340, ang: 24, th: 110, blur: 5, op: 0.6, dir: +1, v: 26, start: 1},
  {cx: 1100, cy: 780, ang: -38, th: 100, blur: 6, op: 0.55, dir: -1, v: 22, start: 3},
  {cx: 700, cy: 120, ang: 10, th: 180, blur: 2.5, op: 0.5, dir: -1, v: 44, start: 4},
  {cx: 700, cy: 940, ang: -6, th: 220, blur: 2, op: 0.5, dir: +1, v: 56, start: 2},
  {cx: 760, cy: 540, ang: -22, th: 290, blur: 0, op: 0.58, dir: +1, v: 78, start: 0},
  {cx: 1380, cy: 100, ang: 34, th: 480, blur: 13, op: 0.38, dir: -1, v: 150, start: 2},
];
const LEN = 3000;

/**
 * 背景胶卷。亮度跟镜头走：dim 给一个数或 (t) => 数，人物镜 0.8～1，信息密的镜 0.42～0.6；只能更暗，不要更亮。
 *  layers  换一组胶卷（条数、角度、粗细、速度都能改）
 *  speed   整体滚动速度倍数
 *  vignette 四周压暗的程度 0～1
 */
export const Backdrop: React.FC<{dim?: number | ((t: number) => number); layers?: StripLayer[]; speed?: number; vignette?: number}> = ({dim = 1, layers = BACKDROP_LAYERS, speed = 1, vignette = 0.85}) => {
  const t = useT();
  const d = typeof dim === 'function' ? dim(t) : dim;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {layers.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: l.cx - LEN / 2, top: l.cy - l.th / 2, width: LEN, height: l.th, transform: `rotate(${l.ang}deg)`, opacity: l.op * d, filter: l.blur ? `blur(${l.blur}px)` : undefined}}>
          <FilmStrip len={LEN} thick={l.th} offset={1000 + l.dir * l.v * speed * t} start={l.start} />
        </div>
      ))}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 85% at 50% 48%, transparent 45%, rgba(0,0,0,${vignette}) 100%)`}} />
    </AbsoluteFill>
  );
};

/** 转场：大胶卷 -20° 斜扫。at = 遮挡峰值（胶卷正好盖住画面中心），前后各 0.32s。镜头在 at 切 */
export const SweepWipe: React.FC<{at: number}> = ({at}) => {
  const t = useT();
  const d = 0.32;
  if (t < at - d || t > at + d) return null;
  const p = (t - (at - d)) / (2 * d); // 0 → 1
  const e = p < 0.5 ? lerp(0, 0.5, power2In(p * 2)) : lerp(0.5, 1, power2Out((p - 0.5) * 2));
  const th = 1000;
  // 沿垂直于胶卷的方向推过去：从左下推到右上
  const ang = -20, rad = (ang * Math.PI) / 180;
  const nx = Math.sin(rad), ny = -Math.cos(rad); // 法线（朝右上）
  const dist = lerp(-1150, 1150, e);
  const cx = CW / 2 + nx * dist, cy = CH / 2 + ny * dist;
  const blur = 7 * Math.sin(Math.PI * clamp01(p));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* 尾流暗带：比胶卷宽，保证峰值时四角也被压暗、切镜看不出跳 */}
      <div style={{position: 'absolute', left: cx - 1700, top: cy - 900, width: 3400, height: 1800, transform: `rotate(${ang}deg)`, background: 'linear-gradient(transparent 0, rgba(5,6,8,.9) 22%, rgba(5,6,8,.9) 78%, transparent 100%)'}} />
      <div style={{position: 'absolute', left: cx - 1600, top: cy - th / 2, width: 3200, height: th, transform: `rotate(${ang}deg)`, filter: `blur(${blur.toFixed(1)}px)`, boxShadow: '0 0 80px #000'}}>
        <FilmStrip len={3200} thick={th} offset={600 + e * 1400} light holeOp={0.85} />
        <div className="gemline" style={{position: 'absolute', left: 0, top: 0, width: 3200, height: 5}} />
        <div className="gemline" style={{position: 'absolute', left: 0, bottom: 0, width: 3200, height: 5}} />
      </div>
    </AbsoluteFill>
  );
};
/** 转场遮挡度（给场景门控用：峰值前后 0.12s 内整屏被盖住） */
export const wipeCover = (t: number, at: number) => 1 - clamp01(Math.abs(t - at) / 0.14);
export {inOut3, tw};

/** 转场二：片门跳格——整屏顺着竖向跳一格：一条黑色帧线（两侧齿孔 + 宝石细边 + 帧号）从下往上扫过，扫过处画面压暗。at = 帧线过画面中心 */
export const GateSlip: React.FC<{at: number; no?: string}> = ({at, no = '▲ 0033'}) => {
  const t = useT();
  const d = 0.26;
  if (t < at - d || t > at + d) return null;
  const p = (t - (at - d)) / (2 * d);
  const e = p < 0.5 ? lerp(0, 0.5, power2In(p * 2)) : lerp(0.5, 1, power2Out((p - 0.5) * 2));
  const bh = 150;
  const y = lerp(CH + 40, -bh - 40, e);
  const dark = 1.06 * (1 - Math.abs(p - 0.5) * 2) ** 0.6;
  const holes = (left: boolean) =>
    Array.from({length: 4}, (_, i) => (
      <i key={`${left}-${i}`} style={{position: 'absolute', [left ? 'left' : 'right']: 18, top: 14 + i * 34, width: 30, height: 22, borderRadius: 3, background: C.sv, opacity: 0.8}} />
    ));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* 帧线以下（新一格）先压暗再亮出来，帧线以上（旧一格）被带走 */}
      <div style={{position: 'absolute', left: 0, top: 0, width: CW, height: Math.max(0, y), background: `rgba(5,6,8,${Math.min(0.96, dark).toFixed(3)})`}} />
      <div style={{position: 'absolute', left: 0, top: y + bh, width: CW, height: Math.max(0, CH - y - bh), background: `rgba(5,6,8,${Math.min(0.96, dark).toFixed(3)})`}} />
      <div style={{position: 'absolute', left: 0, top: y, width: CW, height: bh, background: '#000', boxShadow: '0 0 60px #000'}}>
        {holes(true)}
        {holes(false)}
        <div className="gemline" style={{position: 'absolute', left: 0, top: 0, width: CW, height: 4}} />
        <div className="gemline" style={{position: 'absolute', left: 0, bottom: 0, width: CW, height: 4}} />
        <div style={{position: 'absolute', left: 90, top: 56, fontFamily: FONT.mono, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: C.amber}}>{no}</div>
        <div style={{position: 'absolute', right: 90, top: 56, fontFamily: FONT.mono, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: C.amber}}>{NAME} ▲</div>
      </div>
    </AbsoluteFill>
  );
};
