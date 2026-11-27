import React from 'react';
import {continueRender, delayRender, Img, staticFile} from 'remotion';
import {C, CH, CW, FONT, NAME} from '../theme';
import {ANG} from '../kit';
import {backOut, clamp01, inOut3, lerp, power2Out, power3Out, tw} from '../lib';
import {BRAND} from '../brand';

/**
 * 风格G 第五批物件（2026-11-14「黄仁勋请愿」这期新画的）——「看片台查证」：
 *  LightTable 发光看片台（底板，贯穿除第 03 章外的全片）
 *  Dev / DevImg 显影：负片（彩色负片的橙色片基）→ 正片，显影液边线斜着推过去；p 停在半路 = 「还没显出来」
 *  EvFrame 一段真实截图冲成的底片：上下齿孔带（片基是透光的橙褐色）+ 两端渐隐
 *  Loupe 看片放大镜：圈里放大同一张图
 *  Pen* 油性笔：圈 / 划线 / 勾 / 叉 / ≠ / 箭头 / 手写字（李旭科毛笔行书）
 *  BlackTape 遮光黑胶带（不聊的东西直接贴掉）
 *  Hang 晾片绳上夹着的一格（悬）
 *  Dots 点阵（人数比例）
 *  SpliceWipe 剪接转场：两段片头从对角合上，接缝贴琥珀接片胶带，再拉开
 */

// —— 手写字体：李旭科毛笔行书 ——
export const PEN_FONT = 'PEN, "Kaiti SC", serif';
if (typeof document !== 'undefined' && !document.getElementById('kb-pen')) {
  const st = document.createElement('style');
  st.id = 'kb-pen';
  st.textContent = `@font-face{font-family:PEN;src:local("LiXuKe"),url("${staticFile(BRAND.fontDir + '/LX.ttf')}");font-display:block}`;
  document.head.appendChild(st);
  const h = delayRender('pen-font');
  // 字体不在时可能一直不返回，最多等 4 秒
  Promise.race([document.fonts.load('40px PEN', '悬不聊'), new Promise((r) => setTimeout(r, 4000))]).then(() => continueRender(h)).catch(() => continueRender(h));
}

/**
 * 截图标记数据（每期一份）：截图的原始宽高，加上要圈、要放大的几块矩形 [x, y, w, h]（原图像素）。
 * 片子开头调一次 setEv(数据)，之后 ev / markRect / markBox 按名字取。
 */
export type EvData = Record<string, {w: number; h: number; marks: Record<string, number[][]>}>;
export type EvKey = string;
let EV: EvData = {};
export const setEv = (d: EvData) => {
  EV = d;
};
export const ev = (k: EvKey) => {
  if (!EV[k]) throw new Error(`截图标记里没有「${k}」，先 setEv()`);
  return EV[k];
};

// —— 看片台 ——
export const TB = {x: 64, y: 118, w: 1312, h: 800};
/** 通电：闪两下再亮稳（at 起 0.45s）；off 起 0.3s 熄 */
export const tableOn = (t: number, at: number, off = 1e9) => {
  if (t < at) return 0;
  const d = t - at;
  let v = 1;
  if (d < 0.06) v = 0.7;
  else if (d < 0.12) v = 0.12;
  else if (d < 0.2) v = 0.85;
  else if (d < 0.26) v = 0.35;
  else v = lerp(0.6, 1, tw(d, 0.26, 0.2, power2Out));
  return v * (1 - tw(t, off, 0.3));
};
export const LightTable: React.FC<{on: number}> = ({on}) => {
  const L = clamp01(on);
  const ticks: React.ReactNode[] = [];
  for (let i = 0; i <= 27; i++) {
    const x = i * 48;
    ticks.push(<i key={`t${i}`} style={{position: 'absolute', left: x, top: 0, width: 1.5, height: i % 5 === 0 ? 14 : 7, background: 'rgba(201,208,216,.45)'}} />);
    if (i % 5 === 0 && i > 0) ticks.push(<b key={`n${i}`} style={{position: 'absolute', left: x + 4, top: 3, fontFamily: FONT.mono, fontSize: 11, fontWeight: 700, color: 'rgba(201,208,216,.4)'}}>{i}</b>);
  }
  for (let j = 0; j <= 16; j++) ticks.push(<i key={`l${j}`} style={{position: 'absolute', left: 0, top: j * 48, height: 1.5, width: j % 5 === 0 ? 14 : 7, background: 'rgba(201,208,216,.45)'}} />);
  return (
    <div style={{position: 'absolute', left: TB.x, top: TB.y, width: TB.w, height: TB.h}}>
      {/* 机壳 */}
      <div style={{position: 'absolute', inset: -12, borderRadius: 18, background: 'linear-gradient(180deg,#1d2025,#0c0e11)', boxShadow: '0 34px 70px #000d, inset 0 1px 0 #ffffff18, inset 0 0 0 1px #ffffff0c'}} />
      {/* 乳白漫射板 */}
      <div style={{position: 'absolute', inset: 0, borderRadius: 8, overflow: 'hidden', background: '#101215'}}>
        <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 72% 70% at 46% 44%, rgba(226,231,238,${(0.27 * L).toFixed(3)}) 0, rgba(196,204,214,${(0.16 * L).toFixed(3)}) 52%, rgba(150,158,168,${(0.08 * L).toFixed(3)}) 100%)`}} />
        <div style={{position: 'absolute', inset: 0, opacity: 0.3 + 0.7 * L, backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,.05) 0 1px, transparent 1px 48px), repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, transparent 1px 48px)'}} />
        <div style={{position: 'absolute', inset: 0, opacity: 0.4 + 0.6 * L}}>{ticks}</div>
        {/* 顶边一道冷白灯管反光 */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 3, background: `rgba(240,244,248,${(0.35 * L).toFixed(3)})`}} />
      </div>
      <div style={{position: 'absolute', right: 6, bottom: -30, fontFamily: FONT.mono, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(201,208,216,.4)', whiteSpace: 'nowrap'}}>LIGHT TABLE · 5000K</div>
    </div>
  );
};

// —— 显影 ——
/** 负片样子：彩色负片的橙褐片基 */
export const NEG = 'invert(1) grayscale(1) sepia(1) saturate(2.4) hue-rotate(-14deg) brightness(.6) contrast(1.12)';
/** 深色截图的「负片」：不反相（反相后是一大片浅黄），只染成橙褐片基 + 亮字 */
export const NEG_DARK = 'grayscale(1) sepia(1) saturate(2.6) hue-rotate(-16deg) brightness(.8) contrast(1.25)';
/** 显影液边线位置（0~1 → 遮罩位置）；p=1 完全显出 */
const devMask = (p: number) => {
  const e = lerp(-0.25, 1.15, p);
  return `linear-gradient(104deg, #000 ${((e - 0.22) * 100).toFixed(1)}%, transparent ${(e * 100).toFixed(1)}%)`;
};
/** 任意内容显影（文字、物件）：children 画两遍，负片在下、正片按遮罩显出 */
/** mode：latent（深色内容：暗片基 + 淡残影）/ filter（浅底内容：整片反相成橙褐负片、亮笔画）/ dark（深色内容：染橙褐、不反相） */
export const Dev: React.FC<{p: number; w: number; h: number; mode?: 'latent' | 'filter' | 'dark'; style?: React.CSSProperties; children: React.ReactNode}> = ({p, w, h, mode = 'latent', style, children}) => (
  <div style={{position: 'absolute', width: w, height: h, overflow: 'hidden', ...style}}>
    {p < 1 && mode === 'latent' && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 85% 80% at 45% 45%,#2a1d14,#150e09)'}} />}
    {p < 1 && <div style={{position: 'absolute', inset: 0, filter: mode === 'dark' ? NEG_DARK : NEG, opacity: mode === 'latent' ? 0.16 : 1}}>{children}</div>}
    {p > 0 && <div style={{position: 'absolute', inset: 0, WebkitMaskImage: p < 1 ? devMask(p) : undefined}}>{children}</div>}
  </div>
);
/** 截图显影：oy/vh 只露出图的一段（源像素） */
export const DevImg: React.FC<{src: string; w: number; srcW: number; srcH: number; p: number; oy?: number; vh?: number; dark?: boolean; style?: React.CSSProperties}> = ({src, w, srcW, srcH, p, oy = 0, vh, dark, style}) => {
  const k = w / srcW, H = Math.round((vh ?? srcH - oy) * k);
  const img = (st: React.CSSProperties) => <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: Math.round(-oy * k), width: w, height: Math.round(srcH * k), maxWidth: 'none', ...st}} />;
  return (
    <div style={{position: 'relative', width: w, height: H, overflow: 'hidden', ...style}}>
      {p < 1 && img({filter: dark ? NEG_DARK : NEG})}
      {p > 0 && img({WebkitMaskImage: p < 1 ? devMask(p) : undefined})}
    </div>
  );
};

// —— 底片框（截图冲成的一段胶片，摆在看片台上） ——
const BAND = 24;
const holes = (W: number, top: number, op: number) =>
  Array.from({length: Math.ceil(W / 26)}, (_, i) => (
    <i key={`${top}-${i}`} style={{position: 'absolute', left: i * 26 + 8, top: top + 7, width: 11, height: 10, borderRadius: 2, background: `rgba(236,240,244,${op})`}} />
  ));
/** 底片：图宽 w、高 h；ext 两端多露的片基（渐隐）；edge 片边小字 */
export const EvFrame: React.FC<{x: number; y: number; w: number; h: number; ext?: number; edge?: string; rot?: number; lit?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({
  x, y, w, h, ext = 70, edge, rot = 0, lit = 1, style, children,
}) => {
  const W = w + 2 * ext;
  const fade = `linear-gradient(90deg, transparent 0, #000 ${Math.round(ext * 0.85)}px, #000 calc(100% - ${Math.round(ext * 0.85)}px), transparent 100%)`;
  return (
    <div style={{position: 'absolute', left: x - ext, top: y - BAND, width: W, height: h + 2 * BAND, transform: rot ? `rotate(${rot}deg)` : undefined, ...style}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#3a1d08,#24120a)', opacity: 0.92, WebkitMaskImage: fade}}>
        {holes(W, 0, 0.35 + 0.4 * lit)}
        {holes(W, h + BAND, 0.35 + 0.4 * lit)}
      </div>
      {edge && <b style={{position: 'absolute', left: ext + 10, top: h + BAND + 3, padding: '1px 8px', borderRadius: 3, background: 'rgba(12,8,5,.92)', fontFamily: FONT.mono, fontWeight: 700, fontSize: 13, letterSpacing: 2, color: 'rgba(255,186,70,.95)', whiteSpace: 'nowrap', zIndex: 2}}>{edge}</b>}
      <div style={{position: 'absolute', left: ext, top: BAND, width: w, height: h, overflow: 'hidden', background: '#0e0f11', boxShadow: '0 0 0 1px rgba(0,0,0,.6), 0 18px 40px rgba(0,0,0,.55)'}}>{children}</div>
    </div>
  );
};

/** 截图上某个标记框 → 屏幕坐标（图左上 ix,iy，显示宽 w；oy 是 DevImg 的源像素偏移） */
export const markRect = (k: EvKey, m: string, ix: number, iy: number, w: number, i = 0, oy = 0) => {
  const e = ev(k), s = w / e.w, r = e.marks[m][i];
  return {x: Math.round(ix + r[0] * s), y: Math.round(iy + (r[1] - oy) * s), w: Math.round(r[2] * s), h: Math.round(r[3] * s)};
};
/** 多行标记的外包框 */
export const markBox = (k: EvKey, m: string, ix: number, iy: number, w: number, oy = 0) => {
  const rs = ev(k).marks[m].map((_, i) => markRect(k, m, ix, iy, w, i, oy));
  const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
  const x1 = Math.max(...rs.map((r) => r.x + r.w)), y1 = Math.max(...rs.map((r) => r.y + r.h));
  return {x: x0, y: y0, w: x1 - x0, h: y1 - y0, rows: rs};
};

// —— 放大镜 ——
/** 镜心沿关键帧走：keys = [秒, x, y][]，相邻两帧之间 inOut 缓动 */
export const along = (t: number, keys: [number, number, number][]) => {
  if (t <= keys[0][0]) return {x: keys[0][1], y: keys[0][2]};
  for (let i = 1; i < keys.length; i++) {
    const [b, bx, by] = keys[i];
    if (t <= b) {
      const [a, ax, ay] = keys[i - 1];
      const p = inOut3(clamp01((t - a) / Math.max(0.001, b - a)));
      return {x: lerp(ax, bx, p), y: lerp(ay, by, p)};
    }
  }
  const k = keys[keys.length - 1];
  return {x: k[1], y: k[2]};
};
export const Loupe: React.FC<{src: string; srcW: number; srcH: number; ix: number; iy: number; iw: number; oy?: number; cx: number; cy: number; r?: number; z?: number; op?: number}> = ({
  src, srcW, srcH, ix, iy, iw, oy = 0, cx, cy, r = 130, z = 2.3, op = 1,
}) => {
  const k = iw / srcW;
  const W = iw * z, H = srcH * k * z;
  const left = r - (cx - ix) * z, top = r - (cy - iy + oy * k) * z;
  const X = Math.round(cx - r), Y = Math.round(cy - r);
  return (
    <div style={{position: 'absolute', left: X, top: Y, width: 2 * r, height: 2 * r, opacity: op}}>
      <div style={{position: 'absolute', inset: -14, borderRadius: '50%', background: 'conic-gradient(from 210deg,#2a2e34,#9aa3ad 12%,#3a3f46 30%,#1a1d21 55%,#c9d0d8 70%,#2a2e34 86%,#14161a)', boxShadow: '0 26px 50px rgba(0,0,0,.75)'}} />
      <div className="gem" style={{position: 'absolute', inset: -4, borderRadius: '50%'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: '#fff'}}>
        <Img src={staticFile(src)} style={{position: 'absolute', left: Math.round(left), top: Math.round(top), width: Math.round(W), height: Math.round(H), maxWidth: 'none'}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: 'inset 0 0 26px rgba(0,0,0,.55)'}} />
        <div style={{position: 'absolute', left: '14%', top: '8%', width: '46%', height: '22%', borderRadius: '50%', background: 'radial-gradient(rgba(255,255,255,.28), rgba(255,255,255,0) 70%)'}} />
      </div>
    </div>
  );
};

// —— 油性笔 ——
const PEN_W = 6;
const penPath = (d: string, len: number, p: number, w = PEN_W) => (
  <>
    <path d={d} fill="none" stroke="#e8890c" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len * p} ${len + 20}`} />
    <path d={d} fill="none" stroke="#ffd27a" strokeWidth={w * 0.34} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len * p} ${len + 20}`} opacity={0.85} transform="translate(-1,-1)" />
  </>
);
const Svg: React.FC<{children: React.ReactNode; op?: number}> = ({children, op = 1}) => (
  <svg width={CW} height={CH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op, filter: 'drop-shadow(0 0 5px rgba(255,154,26,.35))'}}>{children}</svg>
);
const plen = (pts: [number, number][]) => pts.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
const pd = (pts: [number, number][]) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
/** 手画圈：比框大一圈，转 1.12 圈收笔，半径带一点抖 */
export const PenCircle: React.FC<{x: number; y: number; w: number; h: number; p: number; pad?: number; seed?: number; op?: number}> = ({x, y, w, h, p, pad = 14, seed = 1, op = 1}) => {
  if (p <= 0) return null;
  const cx = x + w / 2, cy = y + h / 2, rx = w / 2 + pad, ry = h / 2 + pad * 0.8;
  const pts: [number, number][] = [];
  const a0 = -2.4 + seed * 0.7;
  for (let i = 0; i <= 72; i++) {
    const a = a0 + (i / 72) * Math.PI * 2 * 1.12;
    const k = 1 + 0.035 * Math.sin(3 * a + seed) + (i / 72) * 0.05;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return <Svg op={op}>{penPath(pd(pts), plen(pts), p)}</Svg>;
};
/** 划线（wave 波浪线） */
export const PenLine: React.FC<{x1: number; y1: number; x2: number; y2?: number; p: number; wave?: number; op?: number; w?: number}> = ({x1, y1, x2, y2 = y1, p, wave = 0, op = 1, w}) => {
  if (p <= 0) return null;
  const n = 30, pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) pts.push([lerp(x1, x2, i / n), lerp(y1, y2, i / n) + (wave ? Math.sin(i * 1.3) * wave : Math.sin(i * 0.4) * 1.2)]);
  return <Svg op={op}>{penPath(pd(pts), plen(pts), p, w)}</Svg>;
};
export const PenTick: React.FC<{x: number; y: number; s: number; p: number; op?: number}> = ({x, y, s, p, op = 1}) => {
  if (p <= 0) return null;
  const pts: [number, number][] = [[x, y + s * 0.5], [x + s * 0.36, y + s * 0.88], [x + s, y]];
  return <Svg op={op}>{penPath(pd(pts), plen(pts), p)}</Svg>;
};
export const PenCross: React.FC<{x: number; y: number; w: number; h?: number; p: number; op?: number}> = ({x, y, w, h = w, p, op = 1}) => {
  if (p <= 0) return null;
  const a: [number, number][] = [[x, y], [x + w, y + h]], b: [number, number][] = [[x + w, y + h * 0.05], [x + w * 0.04, y + h]];
  const la = plen(a), lb = plen(b);
  return (
    <Svg op={op}>
      {penPath(pd(a), la, clamp01(p * 2))}
      {p > 0.5 && penPath(pd(b), lb, clamp01(p * 2 - 1))}
    </Svg>
  );
};
/** ≠：两横 + 一斜 */
export const PenNe: React.FC<{cx: number; cy: number; s: number; p: number; op?: number}> = ({cx, cy, s, p, op = 1}) => {
  if (p <= 0) return null;
  const l1: [number, number][] = [[cx - s / 2, cy - s * 0.18], [cx + s / 2, cy - s * 0.2]];
  const l2: [number, number][] = [[cx - s / 2, cy + s * 0.2], [cx + s / 2, cy + s * 0.18]];
  const l3: [number, number][] = [[cx + s * 0.28, cy - s * 0.55], [cx - s * 0.26, cy + s * 0.55]];
  return (
    <Svg op={op}>
      {penPath(pd(l1), plen(l1), clamp01(p * 3))}
      {p > 0.33 && penPath(pd(l2), plen(l2), clamp01(p * 3 - 1))}
      {p > 0.66 && penPath(pd(l3), plen(l3), clamp01(p * 3 - 2))}
    </Svg>
  );
};
export const PenArrow: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number; bend?: number; op?: number}> = ({x1, y1, x2, y2, p, bend = 0.18, op = 1}) => {
  if (p <= 0) return null;
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    pts.push([(1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2]);
  }
  const L = plen(pts);
  const [ax, ay] = pts[22];
  const ang = Math.atan2(y2 - ay, x2 - ax), hs = 20;
  const head: [number, number][] = [[x2 - Math.cos(ang - 0.5) * hs, y2 - Math.sin(ang - 0.5) * hs], [x2, y2], [x2 - Math.cos(ang + 0.5) * hs, y2 - Math.sin(ang + 0.5) * hs]];
  return (
    <Svg op={op}>
      {penPath(pd(pts), L, clamp01(p / 0.8))}
      {p > 0.8 && penPath(pd(head), plen(head), clamp01((p - 0.8) / 0.2))}
    </Svg>
  );
};
/** 手写字：从左往右「写」出来（遮罩推进） */
export const PenText: React.FC<{x: number; y: number; size: number; p: number; rot?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode}> = ({x, y, size, p, rot = -4, color = '#ffb43c', style, children}) => {
  if (p <= 0) return null;
  const m = `linear-gradient(90deg, #000 ${(p * 115 - 12).toFixed(1)}%, transparent ${(p * 115).toFixed(1)}%)`;
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: PEN_FONT, fontSize: size, lineHeight: 1.05, color, whiteSpace: 'nowrap', transform: `rotate(${rot}deg)`, transformOrigin: 'left center', WebkitMaskImage: p < 1 ? m : undefined, textShadow: '0 0 10px rgba(255,140,20,.35), 0 2px 0 rgba(40,16,0,.6)', ...style}}>{children}</div>
  );
};

// —— 遮光黑胶带 ——
export const BlackTape: React.FC<{x: number; y: number; w: number; h: number; rot?: number; t: number; at: number; label?: string}> = ({x, y, w, h, rot = -6, t, at, label}) => {
  if (t < at) return null;
  const p = tw(t, at, 0.14, power3Out);
  const s = lerp(1.1, 1, p);
  const zig = (n: number) => {
    const L: string[] = [], R: string[] = [];
    for (let i = 0; i <= n; i++) {
      const yy = (i / n) * 100;
      L.push(`${i % 2 ? 2.2 : 0}% ${yy}%`);
      R.push(`${i % 2 ? 97.8 : 100}% ${100 - yy}%`);
    }
    return `polygon(${[...L, ...R].join(',')})`;
  };
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg) scale(${s.toFixed(4)})`, opacity: tw(t, at, 0.05), clipPath: zig(10), background: 'linear-gradient(180deg,#1b1c20,#0a0b0d 60%,#141518)', boxShadow: '0 10px 24px rgba(0,0,0,.7)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: '22%', height: '12%', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.07),transparent)'}} />
      {label && <PenText x={Math.round(w / 2 - h * 0.45)} y={Math.round(h * 0.16)} size={Math.round(h * 0.62)} p={tw(t, at + 0.25, 0.4)} rot={0}>{label}</PenText>}
    </div>
  );
};

// —— 晾片绳 + 夹子 + 挂着的一格 ——
export const DryLine: React.FC<{x1: number; x2: number; y: number; sag?: number; p?: number}> = ({x1, x2, y, sag = 26, p = 1}) => {
  const xe = lerp(x1, x2, p);
  return (
    <svg width={CW} height={CH} style={{position: 'absolute', left: 0, top: 0}}>
      <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`} fill="none" stroke="rgba(201,208,216,.6)" strokeWidth={2} strokeDasharray={`${(xe - x1) * 1.05} 4000`} />
    </svg>
  );
};
/** 晾片绳的弧上某个 x 处的 y */
export const lineY = (x: number, x1: number, x2: number, y: number, sag = 26) => {
  const u = (x - x1) / (x2 - x1);
  return y + 2 * u * (1 - u) * sag * 2;
};
/** 夹子 + 挂着的内容：at 起挂上去，带衰减摆动（摆轴在夹子） */
export const Hang: React.FC<{x: number; y: number; w: number; h: number; t: number; at: number; amp?: number; children: React.ReactNode}> = ({x, y, w, h, t, at, amp = 9, children}) => {
  if (t < at - 0.01) return null;
  const d = t - at;
  const drop = lerp(-60, 0, tw(t, at, 0.28, backOut(1.4)));
  const ang = amp * Math.exp(-d * 0.9) * Math.sin(d * 4.2) + 0.8 * Math.sin(d * 1.3);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h + 30, transform: `translateY(${drop.toFixed(1)}px) rotate(${ang.toFixed(2)}deg)`, transformOrigin: '50% 0', opacity: tw(t, at, 0.08)}}>
      {/* 木夹子 */}
      <div style={{position: 'absolute', left: w / 2 - 13, top: -18, width: 26, height: 44, borderRadius: 4, background: 'linear-gradient(90deg,#5b5f66,#c9d0d8 45%,#6b7078)', boxShadow: '0 4px 8px rgba(0,0,0,.6)'}} />
      <div className="gem" style={{position: 'absolute', left: w / 2 - 4, top: -6, width: 8, height: 8, borderRadius: '50%'}} />
      <div style={{position: 'absolute', left: 0, top: 22, width: w, height: h}}>{children}</div>
    </div>
  );
};

// —— 点阵（比例） ——
export const Dots: React.FC<{x: number; y: number; cols: number; n: number; lit: number; cell?: number; p?: number; leave?: number; litP?: number}> = ({x, y, cols, n, lit, cell = 30, p = 1, leave = 0, litP = 1}) => {
  const shown = Math.round(n * clamp01(p));
  const L = Math.round(lit * clamp01(litP));
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      {Array.from({length: shown}, (_, i) => {
        const on = i < L;
        const c = i % cols, r = Math.floor(i / cols);
        // leave：点从右边飘走（「跑光了」），按序错开
        const lp = clamp01(leave * 1.6 - (i / n) * 0.6);
        const dx = Math.round(lp * lp * 900), op = 1 - lp;
        const s = cell * 0.56;
        return (
          <i key={i} style={{position: 'absolute', left: c * cell + dx, top: r * cell, width: s, height: s, borderRadius: '50%', opacity: op,
            background: on ? 'radial-gradient(circle at 35% 30%,#ffe2a0,#ffb02e 45%,#b35a00 100%)' : 'transparent', boxShadow: on ? '0 0 8px rgba(255,154,26,.35)' : 'inset 0 0 0 1.5px rgba(201,208,216,.5)'}} />
        );
      })}
    </div>
  );
};

// —— 剪接转场 ——
/** 两段片头沿 -20° 从两侧合上（at 时完全盖住），接缝贴一条琥珀接片胶带，再朝两边拉开 */
export const SpliceWipe: React.FC<{at: number; t: number}> = ({at, t}) => {
  if (t < at - 0.42 || t > at + 0.5) return null;
  const close = tw(t, at - 0.42, 0.4, power2Out);
  const open = tw(t, at + 0.12, 0.36, (x) => x * x);
  const off = (1 - close + open) * 1500;
  const tapeP = tw(t, at - 0.06, 0.1, power3Out) * (1 - tw(t, at + 0.12, 0.2));
  const D = 2800;
  const panel = (sgn: 1 | -1) => (
    <div style={{position: 'absolute', left: 0, top: sgn < 0 ? 0 : D / 2, width: D, height: D / 2, transform: `translateY(${(sgn * off).toFixed(1)}px)`, background: C.film}}>
      <div style={{position: 'absolute', left: 0, width: D, height: 34, [sgn < 0 ? 'bottom' : 'top']: 0, background: '#121418'}}>
        {Array.from({length: Math.ceil(D / 34)}, (_, i) => (
          <i key={i} style={{position: 'absolute', left: i * 34 + 10, top: 10, width: 14, height: 13, borderRadius: 2, background: C.sv, opacity: 0.5}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, width: D, height: 3, [sgn < 0 ? 'bottom' : 'top']: 34, background: 'rgba(255,176,46,.5)'}} />
    </div>
  );
  return (
    <div style={{position: 'absolute', left: CW / 2 - D / 2, top: CH / 2 - D / 2, width: D, height: D, transform: `rotate(${ANG}deg)`, pointerEvents: 'none'}}>
      {panel(-1)}
      {panel(1)}
      {tapeP > 0.01 && (
        <div style={{position: 'absolute', left: 0, top: D / 2 - 19, width: D, height: 38, transform: `scaleY(${tapeP.toFixed(3)})`, background: 'linear-gradient(180deg, rgba(160,168,178,.35), rgba(110,118,128,.3))', boxShadow: '0 0 0 1px rgba(255,216,150,.4)'}}>{/* 11-16 返修 P2-10 回收：胶带收窄到 38、底色银灰，只留两条琥珀细边 */}
          <div className="gemline" style={{position: 'absolute', left: 0, top: 0, width: D, height: 3}} />
          <div className="gemline" style={{position: 'absolute', left: 0, bottom: 0, width: D, height: 3}} />
          <b style={{position: 'absolute', left: D / 2 - 120, top: 9, fontFamily: FONT.mono, fontSize: 16, fontWeight: 700, letterSpacing: 8, color: 'rgba(60,24,0,.75)', whiteSpace: 'nowrap'}}>SPLICE · {NAME}</b>
        </div>
      )}
    </div>
  );
};
export const spliceCover = (t: number, at: number) => (t > at - 0.06 && t < at + 0.14 ? 1 : 0);

// —— 小件 ——
/** 等宽时间签：深底银边，琥珀点 */
export const TimeTag: React.FC<{x: number; y: number; text: string; style?: React.CSSProperties; size?: number}> = ({x, y, text, style, size = 24}) => (
  <div style={{position: 'absolute', left: x, top: y, padding: '8px 16px 8px 14px', background: 'rgba(10,11,13,.88)', boxShadow: 'inset 0 0 0 1.5px rgba(201,208,216,.45)', borderRadius: 4, fontFamily: FONT.wide, fontSize: size, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap', ...style}}>
    <i className="gem" style={{display: 'inline-block', width: 10, height: 10, borderRadius: 2, transform: 'rotate(45deg)', marginRight: 12, verticalAlign: 3}} />
    {text}
  </div>
);
/** 信封（道歉信）：线稿，信纸只画横线不写字 */
export const Envelope: React.FC<{x: number; y: number; w: number; p: number}> = ({x, y, w, p}) => {
  const h = w * 0.62;
  const paperUp = lerp(0, -h * 0.45, tw(p, 0.35, 0.65, power2Out));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      <div style={{position: 'absolute', left: w * 0.08, top: h * 0.08 + paperUp, width: w * 0.84, height: h * 0.8, background: '#e9ecef', borderRadius: 3, boxShadow: '0 4px 10px rgba(0,0,0,.4)'}}>
        {[0.18, 0.32, 0.46, 0.6].map((yy, i) => (
          <i key={i} style={{position: 'absolute', left: '10%', top: `${yy * 100}%`, width: `${i === 3 ? 48 : 78}%`, height: 5, borderRadius: 3, background: 'rgba(60,66,74,.35)'}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, top: h * 0.3, width: w, height: h * 0.7, background: 'linear-gradient(180deg,#2a2e35,#1c1f24)', borderRadius: '0 0 6px 6px', boxShadow: 'inset 0 0 0 2px rgba(201,208,216,.55)'}} />
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M2 ${h * 0.3} L${w / 2} ${h * 0.72} L${w - 2} ${h * 0.3}`} fill="none" stroke="rgba(201,208,216,.55)" strokeWidth={2} />
      </svg>
      <div className="gem" style={{position: 'absolute', left: w / 2 - 16, top: h * 0.62, width: 32, height: 32, borderRadius: '50%'}} />
    </div>
  );
};
/** 调查进度条：p 走到 stop 就停（没做完），游标闪 */
export const Probe: React.FC<{x: number; y: number; w: number; t: number; at: number; stop?: number; label: string}> = ({x, y, w, t, at, stop = 0.42, label}) => {
  const p = stop * tw(t, at, 1.0, power2Out);
  const blink = Math.floor((t - at) * 2.5) % 2 === 0 ? 1 : 0.25;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w}}>
      <div style={{fontFamily: FONT.wide, fontSize: 28, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap'}}>{label}</div>
      <div style={{position: 'relative', marginTop: 12, width: w, height: 18, borderRadius: 9, boxShadow: 'inset 0 0 0 1.5px rgba(201,208,216,.55)', overflow: 'hidden'}}>
        <div className="gem" style={{position: 'absolute', left: 0, top: 0, width: Math.round(w * p), height: 18, borderRadius: 9}} />
      </div>
      <i style={{position: 'absolute', left: Math.round(w * p) + 6, top: 44, width: 3, height: 26, background: C.amber, opacity: t > at ? blink : 0}} />
    </div>
  );
};
export {tw, lerp, clamp01, power2Out, power3Out, inOut3, backOut};
