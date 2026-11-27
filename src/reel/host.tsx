import React from 'react';
import {AbsoluteFill, OffthreadVideo} from 'remotion';
import {C, FONT, NAME} from './theme';
import {GemChip} from './kit';
import {inOut3, lerp, tw, useT} from './lib';

/**
 * 人物层：人永远不满屏，只在「片窗」里，或者退场。全片一条连续的人像视频（不用抠像）。
 *  WIN_BR / WIN_BL  右下 / 左下片窗（492×369，顶上一排齿孔，下面 CAM A · LIVE 角标），默认形态
 *  WIN_TR           右上小片窗（432×324），给左下大面积留信息
 *  REEL             人在一格胶片里：片窗变成斜 -5° 的一段胶卷（上下齿孔带 + 两侧露出相邻空格），左下角
 *  PUNCH            右下片窗原地不动，窗里推近，给情绪最高的一句
 *  OFF(形态)        片窗顺着胶卷方向滑出画面（人物退场）
 * 状态写绝对量：x/y/w/h 片窗矩形，rot 旋转，reel 胶卷化程度，span 窗里露出的源画面宽（越小越近），fy 脸在窗里的高度比例。
 * 换形态：默认 0.35s 形变；'cut' 硬切（只在转场盖住的那一刻用）。
 */
export type HostState = {x: number; y: number; w: number; h: number; rot?: number; reel?: number; span?: number; fy?: number};
export const WIN_BR: HostState = {x: 876, y: 508, w: 492, h: 369};
export const WIN_BL: HostState = {x: 72, y: 508, w: 492, h: 369};
export const WIN_TR: HostState = {x: 930, y: 122, w: 432, h: 324};
export const REEL: HostState = {x: 84, y: 520, w: 460, h: 345, rot: -5, reel: 1, span: 1300};
export const PUNCH: HostState = {...WIN_BR, span: 820};
export const OFF = (s: HostState, dx = 1500, dy = -560): HostState => ({...s, x: s.x + dx, y: s.y + dy});

export type HostRow = [number, HostState] | [number, HostState, 'morph' | 'cut'];
type G = Required<HostState>;

/** 按镜头边界表算某一刻的片窗几何。span 的默认值按源片宽 2560 定（1240 ≈ 半身）；源片不是这个宽度时按比例换 */
export const hostGeo = (t: number, rows: HostRow[], end: number, opts: {morph?: number; span?: number; drift?: number} = {}): G => {
  const {morph = 0.35, span = 1240, drift = 0.965} = opts;
  const N = (s: HostState): G => ({rot: 0, reel: 0, span, fy: 0.4, ...s});
  const mix = (a: G, b: G, m: number): G => ({
    x: lerp(a.x, b.x, m), y: lerp(a.y, b.y, m), w: lerp(a.w, b.w, m), h: lerp(a.h, b.h, m), rot: lerp(a.rot, b.rot, m),
    reel: lerp(a.reel, b.reel, m), span: lerp(a.span, b.span, m), fy: lerp(a.fy, b.fy, m),
  });
  const mode = (i: number) => (i === 0 ? 'cut' : (rows[i][2] ?? 'morph'));
  const to = (i: number) => (i + 1 >= rows.length ? end : mode(i + 1) === 'morph' ? rows[i + 1][0] : rows[i + 1][0] - 0.0001);
  for (let i = 0; i < rows.length; i++) {
    if (t <= to(i) || i === rows.length - 1) {
      const at = rows[i][0];
      const a = N(rows[i][1]);
      const pr = Math.max(0, Math.min(1, (t - at) / Math.max(0.001, to(i) - at)));
      a.span *= lerp(1, drift, pr); // 段内极缓推，窗里不死板
      if (mode(i) === 'morph' && t < at + morph) {
        const p = N(rows[i - 1][1]);
        p.span *= drift;
        return mix(p, a, inOut3(tw(t, at, morph)));
      }
      return a;
    }
  }
  return N(rows[0][1]);
};

const Holes: React.FC<{w: number; h: number; n: number; op?: number}> = ({w, h, n, op = 0.45}) => (
  <>
    {Array.from({length: n}, (_, i) => (
      <i key={i} style={{position: 'absolute', left: Math.round(((i + 0.5) * w) / n - h * 0.27), top: Math.round(h * 0.28), width: Math.round(h * 0.54), height: Math.round(h * 0.42), borderRadius: 2, background: C.sv, opacity: op}} />
    ))}
  </>
);

/**
 * 没有人像视频时的占位：像素小人半身像，先看版式用。zoom 跟着片窗里的推近一起放大（PUNCH 形态）。
 * 字符画 16 列 × 12 行：H 头发 / S 皮肤 / E 眼睛 / M 嘴 / C 衣服 / L 衣领，. 是空。
 */
const PIXEL = [
  '................',
  '.....HHHHHH.....',
  '....HHHHHHHH....',
  '....HSSSSSSH....',
  '....SSESSESS....',
  '....SSSSSSSS....',
  '.....SSMMSS.....',
  '......SSSS......',
  '...CCCCLLCCCC...',
  '..CCCCCLLCCCCC..',
  '.CCCCCCCCCCCCCC.',
  '.CCCCCCCCCCCCCC.',
];
const PIXEL_COL: Record<string, string> = {H: '#0c0d10', S: '#d6c1ad', E: '#15171b', M: '#a67a63', C: '#8f98a3', L: '#e6eaee'};
const Dummy: React.FC<{w: number; h: number; zoom: number}> = ({w, h, zoom}) => {
  const rows = PIXEL.length, cols = PIXEL[0].length;
  const cell = Math.ceil(h / rows);
  const x0 = Math.round((w - cell * cols) / 2), y0 = h - cell * rows;
  return (
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 90% 90% at 50% 40%,#3a4048 0,#1d2025 70%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: zoom !== 1 ? `scale(${zoom.toFixed(4)})` : undefined, transformOrigin: '50% 40%'}}>
        {PIXEL.flatMap((line, r) => [...line].map((ch, c) => (ch === '.' ? null : <i key={`${r}-${c}`} style={{position: 'absolute', left: x0 + c * cell, top: y0 + r * cell, width: cell, height: cell, background: PIXEL_COL[ch]}} />)))}
      </div>
    </div>
  );
};

export const Host: React.FC<{
  /** 人像视频地址（staticFile(...) 之后的）；null = 占位的像素小人 */
  src: string | null;
  /** 镜头边界表 [秒, 形态] / [秒, 形态, 'cut'] */
  rows: HostRow[];
  /** 成片秒数 */
  end: number;
  /** 人脸中心，源片像素坐标（每期量一次） */
  face?: [number, number];
  /** 源片宽高 */
  srcSize?: [number, number];
  /** 默认露出的源画面宽（越小越近） */
  span?: number;
  morph?: number;
  /** 片窗下的角标 */
  tag?: string;
}> = ({src, rows, end, face = [1280, 620], srcSize = [2560, 1440], span, morph, tag = 'CAM A · LIVE'}) => {
  const t = useT();
  if (!rows.length) return null;
  const g = hostGeo(t, rows, end, {morph, span});
  if (g.x > 1460 || g.y + g.h < -40) return null; // 已滑出画面：不解码
  const f = g.w / g.span; // 源 → 屏幕的缩放
  const vw = srcSize[0] * f;
  const left = g.w / 2 - face[0] * f, top = g.h * g.fy - face[1] * f;
  const band = Math.round(lerp(26, 44, g.reel));
  const ext = g.w * 0.45 * g.reel; // 胶卷化后两侧露出的相邻格宽度
  const nHoles = Math.max(8, Math.round(g.w / 30));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: g.x, top: g.y, width: g.w, height: g.h, transform: g.rot ? `rotate(${g.rot}deg)` : undefined, transformOrigin: 'center'}}>
        {/* 胶卷化：上下齿孔带向两侧延伸 + 相邻空格 */}
        {g.reel > 0.01 && (
          <div style={{position: 'absolute', left: -ext, top: -band, width: g.w + 2 * ext, height: g.h + 2 * band, background: C.film, opacity: g.reel, WebkitMaskImage: `linear-gradient(90deg, transparent 0, #000 ${Math.round(ext * 0.85)}px, #000 calc(100% - ${Math.round(ext * 0.85)}px), transparent 100%)`}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: band}}><Holes w={g.w + 2 * ext} h={band} n={Math.round((g.w + 2 * ext) / 34)} /></div>
            <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: band}}><Holes w={g.w + 2 * ext} h={band} n={Math.round((g.w + 2 * ext) / 34)} /></div>
            {[0, 1].map((side) => (
              <div key={side} style={{position: 'absolute', top: band, height: g.h, width: ext - 14, [side ? 'right' : 'left']: 0, background: 'radial-gradient(ellipse 85% 80% at 50% 50%,#262a30 0,#16181c 60%,#0e1013 100%)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: side ? 'flex-start' : 'flex-end', overflow: 'hidden'}}>
                <span style={{fontFamily: FONT.wide, fontSize: 64, color: 'rgba(230,235,240,.16)', whiteSpace: 'nowrap', padding: '0 30px'}}>{NAME}</span>
              </div>
            ))}
            <div style={{position: 'absolute', left: ext + 8, top: 8, fontFamily: FONT.mono, fontWeight: 700, fontSize: 13, letterSpacing: 2, color: 'rgba(255,176,46,.8)'}}>{NAME}  ▸ 09   ▸ 09A</div>
          </div>
        )}
        {/* 窗顶齿孔条（片窗形态） */}
        {g.reel < 0.99 && (
          <div style={{position: 'absolute', left: 0, top: -26, width: g.w, height: 26, background: C.film, borderRadius: '10px 10px 0 0', overflow: 'hidden', opacity: 1 - g.reel}}>
            <Holes w={g.w} h={26} n={nHoles} />
          </div>
        )}
        {/* 画面 */}
        <div style={{position: 'absolute', left: 0, top: 0, width: g.w, height: g.h, overflow: 'hidden', borderRadius: g.reel > 0.5 ? 4 : '0 0 12px 12px', background: '#000', boxShadow: `0 0 0 1.5px rgba(201,208,216,.35), 0 30px 60px #000`}}>
          {src ? <OffthreadVideo src={src} muted style={{position: 'absolute', left, top, width: vw, height: (vw * srcSize[1]) / srcSize[0], maxWidth: 'none'}} /> : <Dummy w={g.w} h={g.h} zoom={(span ?? 1240) / g.span} />}
        </div>
        {/* 角标 + 对位角（片窗形态） */}
        <div style={{opacity: 1 - g.reel}}>
          <div style={{position: 'absolute', left: 14, top: g.h + 12, fontFamily: FONT.mono, fontWeight: 700, fontSize: 15, letterSpacing: 3, color: 'rgba(201,208,216,.6)', whiteSpace: 'nowrap'}}>
            <GemChip size={9} />{tag}
          </div>
          <div style={{position: 'absolute', right: 14, top: g.h + 12, fontFamily: FONT.mono, fontWeight: 700, fontSize: 15, letterSpacing: 3, color: 'rgba(201,208,216,.4)', whiteSpace: 'nowrap'}}>{NAME}</div>
          <i style={{position: 'absolute', left: -14, top: g.h - 20, width: 22, height: 22, borderLeft: `2px solid ${C.amber}`, borderBottom: `2px solid ${C.amber}`}} />
          <i style={{position: 'absolute', right: -14, top: -40, width: 22, height: 22, borderRight: `2px solid ${C.amber}`, borderTop: `2px solid ${C.amber}`}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
