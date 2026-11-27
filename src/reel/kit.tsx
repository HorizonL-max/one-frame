import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BRAND} from './brand';
import {C, CH, CW, FONT, NAME} from './theme';
import {backOut, clamp01, lerp, power1Out, power2Out, power3Out, tw, useT} from './lib';

/**
 * 风格G 零件与动作
 *  宝石件：Gem（块）/ GemText（大字）/ GemLine（线）/ GemChip（小宝石指示灯）
 *  细线件：Mono（等宽小字）/ Bracket（对位角）/ Ruler（刻度尺）/ Leader（引线标注）
 *  动作：adv 进片（顺着 -20° 胶卷方向滑进来，0.3s 落定）/ snap 定格砸入（1.14→1，落定一震）/ draw 线画出 / roll 数字滚动
 *  落定即静：动作 ≤0.35s，之后不再动；画面的活由背景胶卷滚动 + 场景极缓推负责。
 */
export const ANG = -20; // 主胶卷角度，进片方向沿它走
const RAD = (ANG * Math.PI) / 180;

/** 进片：从胶卷来向（左下）沿 -20° 滑入；back=true 从右上来 */
export const adv = (t: number, at: number, dist = 150, back = false) => {
  if (t < at) return {x: 0, y: 0, o: 0};
  const p = tw(t, at, 0.3, power3Out);
  // 胶卷走向（-20°）的单位向量 = (cos20°, -sin20°)：右上。默认从左下来（反向偏移），back 从右上来
  const k = (1 - p) * dist * (back ? 1 : -1);
  return {x: Math.round(k * Math.cos(-RAD) * 10) / 10, y: Math.round(-k * Math.sin(-RAD) * 10) / 10, o: tw(t, at, 0.12, power1Out)};
};
export const advStyle = (t: number, at: number, dist = 150, back = false): React.CSSProperties => {
  const a = adv(t, at, dist, back);
  return {opacity: a.o, transform: a.x || a.y ? `translate(${a.x}px, ${a.y}px)` : undefined};
};
/** 定格砸入：1.14 → 1（0.16s）→ 落定过冲 */
export const snap = (t: number, at: number) => {
  if (t < at) return {s: 1, o: 0};
  const p = tw(t, at, 0.16, power2Out);
  const s = t < at + 0.16 ? lerp(1.16, 0.985, p) : lerp(0.985, 1, tw(t, at + 0.16, 0.16, backOut(2)));
  return {s, o: tw(t, at, 0.06)};
};
export const snapStyle = (t: number, at: number, origin = 'center'): React.CSSProperties => {
  const a = snap(t, at);
  return {opacity: a.o, transform: a.s !== 1 ? `scale(${a.s})` : undefined, transformOrigin: origin};
};
/** 线画出 0 → 1 */
export const draw = (t: number, at: number, dur = 0.45) => tw(t, at, dur, power3Out);
/** 数字滚动：a → b，整数 */
export const roll = (t: number, at: number, a: number, b: number, dur = 0.45) => Math.round(lerp(a, b, tw(t, at, dur, power2Out)));

/** 镜头可见度：入 0.08s / 出 0.12s */
export const shotVis = (t: number, IN: number, OUT: number) => tw(t, IN, 0.08, power1Out) * (1 - tw(t, OUT - 0.12, 0.12, power1Out));

// —— 宝石件 ——
export const Gem: React.FC<{x: number; y: number; w: number; h: number; r?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, r = 8, style, children}) => (
  <div className="gem" style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, ...style}}>
    {children && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2}}>{children}</div>}
  </div>
);
export const GemText: React.FC<{size: number; font?: string; style?: React.CSSProperties; children: React.ReactNode}> = ({size, font = FONT.big, style, children}) => (
  <span className="gemt" style={{fontFamily: font, fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', display: 'inline-block', ...style}}>{children}</span>
);
export const GemLine: React.FC<{x: number; y: number; w: number; h?: number; p?: number; style?: React.CSSProperties}> = ({x, y, w, h = 6, p = 1, style}) => (
  <div className="gemline" style={{position: 'absolute', left: x, top: y, width: Math.max(0, w * p), height: h, borderRadius: h / 2, ...style}} />
);
export const GemChip: React.FC<{size?: number; style?: React.CSSProperties}> = ({size = 10, style}) => (
  <i className="gem" style={{position: 'relative', display: 'inline-block', width: size, height: size, transform: 'rotate(45deg)', borderRadius: 2, marginRight: size, verticalAlign: 1, ...style}} />
);

// —— 细线件 ——
export const Mono: React.FC<{x: number; y: number; size?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode}> = ({x, y, size = 18, color = C.amber, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: FONT.mono, fontWeight: 700, fontSize: size, letterSpacing: 3, color, whiteSpace: 'nowrap', ...style}}>{children}</div>
);
export const Bracket: React.FC<{x: number; y: number; h: 'left' | 'right'; v: 'top' | 'bottom'; L?: number; color?: string; w?: number}> = ({x, y, h, v, L = 22, color = C.amber, w = 2}) => (
  <i style={{position: 'absolute', left: x, top: y, width: L, height: L, [`border${h === 'left' ? 'Left' : 'Right'}`]: `${w}px solid ${color}`, [`border${v === 'top' ? 'Top' : 'Bottom'}`]: `${w}px solid ${color}`}} />
);
/** 刻度尺（带宝石底线），p 画出进度 */
export const Ruler: React.FC<{x: number; y: number; w: number; n?: number; p?: number}> = ({x, y, w, n = 20, p = 1}) => {
  const ticks: React.ReactNode[] = [];
  for (let i = 0; i <= n; i++) {
    if (i / n > p + 1e-6) break;
    const big = i % 5 === 0;
    ticks.push(<i key={i} style={{position: 'absolute', left: Math.round((i * w) / n), top: big ? 0 : 10, width: 2, height: big ? 18 : 8, background: '#ffc45a'}} />);
  }
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: 24}}>
      {ticks}
      <i className="gemline" style={{position: 'absolute', left: 0, top: 17, width: w * p, height: 6, borderRadius: 3}} />
    </div>
  );
};
/** 引线：从 (x1,y1) 竖下再横出到 (x2,y2)，起点一颗琥珀点 */
export const Leader: React.FC<{x1: number; y1: number; x2: number; y2: number; p?: number}> = ({x1, y1, x2, y2, p = 1}) => {
  const L1 = Math.abs(y2 - y1), L2 = Math.abs(x2 - x1), tot = L1 + L2, s = tot * p;
  const d = `M${x1} ${y1} V${y2} H${x2}`;
  return (
    <svg width={CW} height={CH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <path d={d} fill="none" stroke={C.sv2} strokeWidth={1.5} strokeDasharray={`${s} ${tot + 10}`} />
      <circle cx={x1} cy={y1} r={5} fill={C.amber} opacity={p > 0 ? 1 : 0} />
    </svg>
  );
};

// —— 震屏（全片 3 处）——
export type Hit = {t: number; amp?: number; tau?: number};
export const shakeAt = (t: number, hits: Hit[]) => {
  let x = 0, y = 0;
  for (const h of hits) {
    const d = t - h.t;
    if (d < 0 || d > 0.4) continue;
    const a = (h.amp ?? 12) * Math.exp(-d * (h.tau ?? 14));
    x += a * Math.sin(d * 90);
    y += a * Math.cos(d * 70) * 0.7;
  }
  return {x, y};
};

// —— 科技细线层：四角对位框 + 卷号时码 + 镜号 + 右侧刻度尺 ——
export const Hud: React.FC<{shotNo: (t: number) => string; fps: number; total?: number; chapter?: (t: number) => [number, string, string]; noTR?: boolean}> = ({shotNo, fps, total = 35.6, chapter, noTR}) => {
  const t = useT();
  const fr = Math.round(t * fps);
  const ss = Math.floor(fr / 30), ff = fr % 30;
  const tc = `00:${String(Math.floor(ss / 60)).padStart(2, '0')}:${String(ss % 60).padStart(2, '0')}:${String(ff).padStart(2, '0')}`;
  const c = 'rgba(201,208,216,.4)', L = 34, I = 36;
  const br = (h: 'left' | 'right', v: 'top' | 'bottom') => (
    <i style={{position: 'absolute', [h]: I, [v]: I, width: L, height: L, [`border${h === 'left' ? 'Left' : 'Right'}`]: `2px solid ${c}`, [`border${v === 'top' ? 'Top' : 'Bottom'}`]: `2px solid ${c}`}} />
  );
  const ticks: React.ReactNode[] = [];
  for (let y = 150; y <= 880; y += 18) {
    const big = (y - 150) % 90 === 0;
    ticks.push(<i key={y} style={{position: 'absolute', left: 1404 - (big ? 18 : 9), top: y, width: big ? 18 : 9, height: 1.5, background: big ? 'rgba(201,208,216,.6)' : 'rgba(201,208,216,.27)'}} />);
  }
  // 刻度尺上一颗游标跟着时间走（全片从上到下走一遍）
  const cy = Math.round(150 + (730 * t) / total);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {br('left', 'top')}{!noTR && br('right', 'top')}{br('left', 'bottom')}{br('right', 'bottom')}
      {ticks}
      <i style={{position: 'absolute', left: 1374, top: cy - 5, width: 0, height: 0, borderTop: '5px solid transparent', borderBottom: '5px solid transparent', borderLeft: `8px solid ${C.amber}`}} />
      <div style={{position: 'absolute', left: 84, top: 48, fontFamily: FONT.mono, fontWeight: 700, fontSize: 16, letterSpacing: 3, color: 'rgba(201,208,216,.6)', whiteSpace: 'nowrap'}}>
        <GemChip size={10} />
        {NAME}{'  ·  '}{BRAND.reel}{'  ·  '}{shotNo(t)}{'  ·  '}{tc}
      </div>
      {/* 章节行（参考片骨架：换章换字，换字时旧字上滑淡出） */}
      {chapter && (() => {
        const [at, no, name] = chapter(t);
        const p = clamp01((t - at) / 0.3);
        return (
          <div style={{position: 'absolute', left: 84, top: 78, fontFamily: FONT.mono, fontWeight: 700, fontSize: 20, letterSpacing: 3, whiteSpace: 'nowrap', opacity: at > 0 ? p : 1, transform: at > 0 ? `translateY(${((1 - p) * 10).toFixed(1)}px)` : undefined}}>
            <span style={{color: 'rgba(201,208,216,.55)'}}>// </span><span style={{color: C.amber}}>{no}</span><span style={{color: 'rgba(201,208,216,.55)'}}> — </span><span style={{fontFamily: FONT.wide, letterSpacing: 2, color: 'rgba(242,244,246,.85)'}}>{name}</span>
          </div>
        );
      })()}
      {!noTR && <div style={{position: 'absolute', right: 84, top: 48, fontFamily: FONT.mono, fontWeight: 700, fontSize: 16, letterSpacing: 3, color: 'rgba(201,208,216,.4)'}}>35MM · 24FPS</div>}
    </AbsoluteFill>
  );
};
export {clamp01};

/** 入场样式再乘一个透明度（别写 {opacity: x, ...advStyle()}——后者的 opacity 会把前者盖掉） */
export const withOp = (o: number, st: React.CSSProperties): React.CSSProperties => ({...st, opacity: (typeof st.opacity === 'number' ? st.opacity : 1) * o});
