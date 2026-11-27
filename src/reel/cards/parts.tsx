import React from 'react';
import {C, FONT, NAME} from '../theme';
import {draw, Gem} from '../kit';
import {clamp01, lerp, tw, power2Out} from '../lib';

/** 风格G 物件（线稿 + 宝石）。坐标都是绝对像素；动画进度由调用方传 p（0~1） */

export const BIG: React.CSSProperties = {fontFamily: FONT.big, color: C.ink, lineHeight: 1, whiteSpace: 'nowrap'};
export const WIDE: React.CSSProperties = {fontFamily: FONT.wide, color: C.ink, lineHeight: 1.1, whiteSpace: 'nowrap', letterSpacing: 2};
export const NUM: React.CSSProperties = {fontFamily: FONT.num, lineHeight: 1, whiteSpace: 'nowrap'};

/**
 * 单格胶片：上下齿孔带 + 片框；children 画在片框里。
 * 两端各多露一截（ext）：齿孔带接着走 + 相邻空格的一角，再渐隐进背景——
 * 11-10 用户：「单独一段胶片拿出来的时候，左右两边的边缘没有过渡」，不许一刀切断。
 */
export const FilmFrame: React.FC<{x: number; y: number; w: number; h: number; rot?: number; band?: number; edge?: string; ext?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({
  x, y, w, h, rot = 0, band = 34, edge, ext = 120, style, children,
}) => {
  const W = w + 2 * ext, pitch = 34, n = Math.ceil(W / pitch);
  const holes = (top: number) =>
    Array.from({length: n}, (_, i) => (
      <i key={`${top}-${i}`} style={{position: 'absolute', left: Math.round(ext + ((i - Math.floor(ext / pitch)) + 0.5) * pitch - band * 0.22), top: top + Math.round(band * 0.3), width: Math.round(band * 0.44), height: Math.round(band * 0.36), borderRadius: 2, background: C.sv, opacity: 0.5}} />
    ));
  const stub: React.CSSProperties = {position: 'absolute', top: band, height: h, width: ext - 14, borderRadius: 4, background: 'radial-gradient(ellipse 85% 80% at 50% 50%,#22262c 0,#15171b 65%,#0e1013 100%)'};
  const fade = `linear-gradient(90deg, transparent 0, #000 ${Math.round(ext * 0.9)}px, #000 calc(100% - ${Math.round(ext * 0.9)}px), transparent 100%)`;
  return (
    <div style={{position: 'absolute', left: x - ext, top: y, width: W, height: h + 2 * band, transform: rot ? `rotate(${rot}deg)` : undefined, ...style}}>
      {/* 片基 + 齿孔 + 相邻格：整条带两端渐隐 */}
      <div style={{position: 'absolute', inset: 0, background: C.film, WebkitMaskImage: fade}}>
        {holes(0)}
        {holes(h + band)}
        <div style={{...stub, left: 0}} />
        <div style={{...stub, right: 0}} />
      </div>
      {/* 中间这一格的投影只落在格子下面 */}
      <div style={{position: 'absolute', left: ext, top: 0, width: w, height: h + 2 * band, boxShadow: '0 30px 50px rgba(0,0,0,.85)', borderRadius: 4, pointerEvents: 'none'}} />
      {edge && <b style={{position: 'absolute', left: ext + 12, top: 3, fontFamily: FONT.mono, fontWeight: 700, fontSize: 12, letterSpacing: 2, color: 'rgba(255,176,46,.8)', whiteSpace: 'nowrap'}}>{edge}</b>}
      <div style={{position: 'absolute', left: ext + 8, top: band, width: w - 16, height: h, borderRadius: 4, overflow: 'hidden', background: 'radial-gradient(ellipse 85% 80% at 50% 45%,#2a2e35 0,#17191d 65%,#0f1114 100%)'}}>{children}</div>
    </div>
  );
};

/** 宝石 ✕：两根宝石条交叉 */
export const GemX: React.FC<{cx: number; cy: number; L: number; th?: number; style?: React.CSSProperties}> = ({cx, cy, L, th = 30, style}) => (
  <div style={{position: 'absolute', left: cx - L / 2, top: cy - th / 2, width: L, height: th, ...style}}>
    <Gem x={0} y={0} w={L} h={th} r={th / 2} style={{transform: 'rotate(32deg)'}} />
    <Gem x={0} y={0} w={L} h={th} r={th / 2} style={{transform: 'rotate(-32deg)'}} />
  </div>
);

/** 芯片：银灰封装 + 四边引脚 + 宝石晶圆 */
export const Chip: React.FC<{x: number; y: number; s: number; label?: string; sub?: string}> = ({x, y, s, label, sub}) => {
  const pins: React.ReactNode[] = [];
  const n = Math.max(4, Math.round(s / 26));
  for (let i = 0; i < n; i++) {
    const o = Math.round(s * 0.14 + ((s * 0.72) / (n - 1)) * i);
    pins.push(<i key={`t${i}`} style={{position: 'absolute', left: o, top: -s * 0.09, width: 3, height: s * 0.09, background: C.sv2}} />);
    pins.push(<i key={`b${i}`} style={{position: 'absolute', left: o, bottom: -s * 0.09, width: 3, height: s * 0.09, background: C.sv2}} />);
    pins.push(<i key={`l${i}`} style={{position: 'absolute', top: o, left: -s * 0.09, height: 3, width: s * 0.09, background: C.sv2}} />);
    pins.push(<i key={`r${i}`} style={{position: 'absolute', top: o, right: -s * 0.09, height: 3, width: s * 0.09, background: C.sv2}} />);
  }
  const d = s * 0.56;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s * 0.06, border: `3px solid ${C.sv}`, background: 'linear-gradient(150deg,#1d2025,#0d0f12)', boxShadow: '0 24px 40px #000'}}>
      {pins}
      <Gem x={(s - d) / 2 - 3} y={(s - d) / 2 - 3} w={d} h={d} r={6}>
        {label && <span style={{...NUM, fontSize: d * 0.5, color: '#2a1300', paddingTop: d * 0.06}}>{label}</span>}
      </Gem>
      {sub && <div style={{position: 'absolute', left: 0, bottom: s * 0.05, width: s - 6, textAlign: 'center', fontFamily: FONT.mono, fontWeight: 700, fontSize: Math.max(10, s * 0.07), letterSpacing: 2, color: C.sv2}}>{sub}</div>}
    </div>
  );
};

/** 手柄线稿 + 宝石按键 */
export const Pad: React.FC<{x: number; y: number; w: number; p: number}> = ({x, y, w, p}) => {
  const h = w * 0.6;
  const L = 900;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      <svg width={w} height={h} viewBox="0 0 300 180" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d="M70 30 H230 C270 30 292 70 296 120 C300 160 270 178 248 160 L210 128 H90 L52 160 C30 178 0 160 4 120 C8 70 30 30 70 30 Z" fill="none" stroke={C.sv} strokeWidth={5} strokeLinejoin="round" strokeDasharray={`${L * p} ${L}`} />
        <path d="M78 70 V104 M61 87 H95" fill="none" stroke={C.sv} strokeWidth={5} strokeLinecap="round" opacity={p > 0.8 ? 1 : 0} />
      </svg>
      {[[0.74, 0.36], [0.82, 0.5], [0.66, 0.5], [0.74, 0.64]].map(([fx, fy], i) => (
        <Gem key={i} x={w * fx - w * 0.035} y={h * fy - w * 0.035} w={w * 0.07} h={w * 0.07} r={99} style={{opacity: clamp01((p - 0.7 - i * 0.05) * 6)}} />
      ))}
    </div>
  );
};

/** 店面：宝石条纹雨棚（波浪下摆）+ 招牌 */
export const Store: React.FC<{x: number; y: number; w: number; p: number; sign: string}> = ({x, y, w, p, sign}) => {
  const n = 7, sw = w / n, ah = 96;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: ah + sw / 2, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}}>
        {Array.from({length: n}, (_, i) => (
          <div key={i} className={i % 2 ? undefined : 'gem'} style={{position: 'absolute', left: i * sw, top: 0, width: sw, height: ah, background: i % 2 ? '#1b1e23' : undefined, borderBottomLeftRadius: sw / 2, borderBottomRightRadius: sw / 2}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: w * 0.04, top: ah + 34, width: w * 0.92, height: 104, border: `2px solid ${C.sv2}`, borderRadius: 10, background: 'linear-gradient(160deg,#1a1d22,#0c0d10)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: tw(p, 0.6, 0.4), boxShadow: '0 20px 40px #000'}}>
        <span style={{...WIDE, fontSize: 46}}>{sign}</span>
      </div>
      <div style={{position: 'absolute', left: w * 0.04, top: ah + 150, width: w * 0.92, height: 2, background: C.sv3, opacity: tw(p, 0.6, 0.4)}} />
    </div>
  );
};

/** 价格走势：银灰坐标 + 宝石折线（p 画出进度）+ 宝石数据点 */
export const PriceChart: React.FC<{x: number; y: number; w: number; h: number; p: number; vals: number[]; labels: string[]}> = ({x, y, w, h, p, vals, labels}) => {
  const max = 4600, min = 2800;
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * w, h - ((v - min) / (max - min)) * h] as [number, number]);
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const tot = segs.reduce((a, b) => a + b, 0);
  const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
  let acc = 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      {[0, 0.5, 1].map((f) => (
        <i key={f} style={{position: 'absolute', left: 0, top: Math.round(f * h), width: w, height: 1, background: f === 1 ? C.sv2 : C.sv3}} />
      ))}
      <i style={{position: 'absolute', left: 0, top: 0, width: 1.5, height: h, background: C.sv2}} />
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs>
          <linearGradient id="gemstroke" x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0" stopColor="#ffe0a0" /><stop offset=".35" stopColor="#f39a12" /><stop offset=".6" stopColor="#ffc458" /><stop offset="1" stopColor="#c86404" />
          </linearGradient>
        </defs>
        <path d={d} fill="none" stroke="url(#gemstroke)" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${tot * p} ${tot + 20}`} style={{filter: 'drop-shadow(0 0 8px rgba(255,154,26,.45))'}} />
      </svg>
      {pts.map((q, i) => {
        const at = i === 0 ? 0 : (acc += segs[i - 1]) / tot;
        const on = p >= at - 1e-6;
        return (
          <React.Fragment key={i}>
            <Gem x={q[0] - 9} y={q[1] - 9} w={18} h={18} r={3} style={{transform: 'rotate(45deg)', opacity: on ? 1 : 0}} />
            <div style={{position: 'absolute', left: q[0] - 40, top: h + 14, width: 80, textAlign: 'center', fontFamily: FONT.mono, fontWeight: 700, fontSize: 14, color: C.sv2, opacity: on ? 1 : 0.25}}>{labels[i]}</div>
            {(i === 0 || i === pts.length - 1) && <div style={{position: 'absolute', left: q[0] - 50, top: q[1] - 46, width: 100, textAlign: 'center', ...NUM, fontSize: 32, color: i ? C.amber : C.ink, opacity: on ? 1 : 0}}>{vals[i]}</div>}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** 屏幕：横放手机屏线稿 + 宝石扫描线（刷新）+ 细横纹 */
export const Screen: React.FC<{x: number; y: number; w: number; t: number; on: number}> = ({x, y, w, t, on}) => {
  const h = w * 0.46;
  const sy = ((t * 1.6) % 1) * (h - 24);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 28, border: `4px solid ${C.sv}`, background: '#0b0c0f', overflow: 'hidden', opacity: on}}>
      <div style={{position: 'absolute', inset: 10, borderRadius: 20, background: 'repeating-linear-gradient(0deg, rgba(201,208,216,.06) 0 2px, transparent 2px 7px)'}} />
      <i className="gemline" style={{position: 'absolute', left: 14, top: 12 + Math.round(sy), width: w - 36, height: 4, borderRadius: 2, opacity: 0.9}} />
      <i style={{position: 'absolute', left: w * 0.5 - 6, top: 14, width: 12, height: 12, borderRadius: 6, background: '#000', boxShadow: `0 0 0 2px ${C.sv3}`}} />
    </div>
  );
};

/** 电池：银灰外壳 + 十格宝石（fill 0~1 逐格充满） */
export const Battery: React.FC<{x: number; y: number; w: number; fill: number}> = ({x, y, w, fill}) => {
  const h = w * 0.38, cw = (w - 24 - 9 * 6) / 10;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, border: `3px solid ${C.sv}`, borderRadius: 16, background: '#0b0c0e'}}>
        {Array.from({length: 10}, (_, i) => {
          const on = fill * 10 > i + 0.5;
          return on ? (
            <Gem key={i} x={9 + i * (cw + 6)} y={9} w={cw} h={h - 24} r={4} />
          ) : (
            <i key={i} style={{position: 'absolute', left: 9 + i * (cw + 6), top: 9, width: cw, height: h - 24, borderRadius: 4, border: `1.5px dashed ${C.sv3}`, boxSizing: 'border-box'}} />
          );
        })}
      </div>
      <i style={{position: 'absolute', left: w + 2, top: h * 0.3, width: 12, height: h * 0.4, borderRadius: '0 6px 6px 0', background: C.sv}} />
    </div>
  );
};

/** 均热板：银灰圆角板 + 三根宝石热管（p 画出进度） */
export const VaporChamber: React.FC<{x: number; y: number; w: number; p: number}> = ({x, y, w, p}) => {
  const h = w * 0.55, L = 700;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, border: `3px solid ${C.sv}`, background: 'linear-gradient(150deg,#1b1e23,#0c0d10)'}}>
      <svg width={w} height={h} viewBox="0 0 320 176" style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="pipe" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c86404" /><stop offset=".4" stopColor="#ffc458" /><stop offset=".7" stopColor="#f39a12" /><stop offset="1" stopColor="#ffe0a0" />
          </linearGradient>
        </defs>
        {['M24 40 C 120 40, 150 88, 296 88', 'M24 88 H296', 'M24 136 C 120 136, 150 88, 296 88'].map((d, i) => (
          <path key={i} d={d} fill="none" stroke="url(#pipe)" strokeWidth={10} strokeLinecap="round" strokeDasharray={`${L * clamp01(p * 1.25 - i * 0.12)} ${L}`} />
        ))}
        <rect x={232} y={58} width={60} height={60} rx={6} fill="none" stroke="#c9d0d8" strokeOpacity={0.6} strokeWidth={2.5} strokeDasharray="6 5" />
      </svg>
    </div>
  );
};

export const ease = power2Out;
export {lerp, draw, NAME};

/**
 * 一条连续滚动的胶卷（11-10 用户：参数段三格「用一条滚动的胶卷来表示，先滚到第一个定住，讲完再到第二个、第三个」）。
 * pos = 当前对准片门的格号（连续值，整数 = 定住）。片基 + 齿孔跟着格子一起走；屏幕两侧渐隐，不一刀切。
 * 片门（琥珀对位角）固定在屏幕上不动，胶卷从它下面走过。滚动时沿片向做方向模糊。
 */
export const ReelStrip: React.FC<{
  cx: number; cy: number; fw: number; fh: number; gap?: number; band?: number; rot?: number;
  pos: number; vel: number; first: number; last: number; gateOp: number;
  label: (i: number) => string; frame: (i: number, near: number) => React.ReactNode;
}> = ({cx, cy, fw, fh, gap = 44, band = 44, rot = -6, pos, vel, first, last, gateOp, label, frame}) => {
  const P = fw + gap, H = fh + 2 * band, LEN = 2600;
  const shift = -pos * P; // 第 0 格对准片门时 shift = 0
  const blur = Math.min(10, Math.abs(vel) * P / 260);
  const hp = 36, nh = Math.ceil(((last - first + 3) * P) / hp);
  const x0 = (first - 1.5) * P; // 片基起点（相对片门中心）
  const holes = (top: number) => Array.from({length: nh}, (_, k) => (
    <i key={`${top}-${k}`} style={{position: 'absolute', left: Math.round(k * hp + hp / 2 - band * 0.22), top: top + Math.round(band * 0.3), width: Math.round(band * 0.44), height: Math.round(band * 0.36), borderRadius: 2, background: C.sv, opacity: 0.5}} />
  ));
  const ids = Array.from({length: last - first + 1}, (_, k) => first + k);
  return (
    <div style={{position: 'absolute', left: cx - LEN / 2, top: cy - H / 2, width: LEN, height: H, transform: `rotate(${rot}deg)`,
      WebkitMaskImage: `linear-gradient(90deg, transparent ${LEN / 2 - 760}px, #000 ${LEN / 2 - 520}px, #000 ${LEN / 2 + 520}px, transparent ${LEN / 2 + 760}px)`}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="reelmb" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${blur.toFixed(2)} 0`} /></filter>
      </svg>
      {/* 走动的部分：片基、齿孔、所有格子 */}
      <div style={{position: 'absolute', left: LEN / 2 + shift, top: 0, width: 0, height: H, filter: blur > 0.3 ? 'url(#reelmb)' : undefined}}>
        <div style={{position: 'absolute', left: x0 - fw / 2, top: 0, width: nh * hp, height: H, background: C.film, boxShadow: '0 34px 60px rgba(0,0,0,.85)'}}>
          {holes(0)}
          {holes(fh + band)}
        </div>
        {ids.map((i) => {
          const near = Math.max(0, 1 - Math.abs(i - pos)); // 1 = 正对片门
          const l = i * P - fw / 2;
          return (
            <React.Fragment key={i}>
              <b style={{position: 'absolute', left: l + 12, top: 4, fontFamily: FONT.mono, fontWeight: 700, fontSize: 14, letterSpacing: 2, color: `rgba(255,176,46,${(0.35 + 0.5 * near).toFixed(2)})`, whiteSpace: 'nowrap'}}>{label(i)}</b>
              <div style={{position: 'absolute', left: l, top: band, width: fw, height: fh, borderRadius: 5, overflow: 'hidden',
                background: 'radial-gradient(ellipse 85% 80% at 50% 45%,#2a2e35 0,#17191d 65%,#0f1114 100%)'}}>
                <div style={{position: 'absolute', inset: 0, opacity: 0.3 + 0.7 * near}}>{frame(i, near)}</div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      {/* 片门：固定的琥珀对位角 */}
      <div style={{position: 'absolute', left: LEN / 2 - fw / 2 - 14, top: band - 14, width: fw + 28, height: fh + 28, opacity: gateOp, pointerEvents: 'none'}}>
        {[[0, 0, 'Left', 'Top'], [1, 0, 'Right', 'Top'], [0, 1, 'Left', 'Bottom'], [1, 1, 'Right', 'Bottom']].map(([rx, ry, sx, sy], k) => (
          <i key={k} style={{position: 'absolute', [rx ? 'right' : 'left']: 0, [ry ? 'bottom' : 'top']: 0, width: 34, height: 34,
            [`border${sx}`]: `3px solid ${C.amber}`, [`border${sy}`]: `3px solid ${C.amber}`} as React.CSSProperties} />
        ))}
      </div>
    </div>
  );
};
