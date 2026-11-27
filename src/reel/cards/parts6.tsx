import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, FONT} from '../theme';
import {backOut, clamp01, lerp, power2Out, power3Out, tw} from '../lib';

/**
 * 风格G 第六批物件（2026-11-16「怎么用 AI 自动剪视频，一步一步来」这期新画的，用户挑了这三个收库）
 *  StepBadge 右上步进牌：银白金属牌 + 5 孔齿孔带（当前孔亮、走过的孔打勾、没到的空描边），换步翻滚轻砸
 *  LineLift  录屏行抽出放大：从截图里的原位抬起、放大，两端渐隐、琥珀对位角、接触阴影（配 liftP）
 *  Cartridge 技能卡匣：银灰卡匣线稿，顶上一排金手指触点（lit 点亮），正面标签窗
 * 步进牌挂右上时，Hud 传 noTR 让出右上角标和「35MM」字样。用法见 README「第六批」。
 */

// —— 步进牌 ——
export type StepState = {at: number; big?: string; no?: string; name?: string; cur: number; done: number; flip?: boolean};
// 返修 P1-9：第 6 孔只在走片（pull）时露出来，平时不画（S29 放大成「5步」时不能多一个空孔）
const Hole: React.FC<{x: number; st: 'cur' | 'done' | 'todo' | 'next'; flash: number; op?: number}> = ({x, st, flash, op = 1}) => (
  <div style={{position: 'absolute', left: x, top: 0, width: 34, height: 22, borderRadius: 4, opacity: op,
    background: st === 'cur' ? 'linear-gradient(160deg,#f2f4f6,#b5bcc4 45%,#e2e6ea 65%,#8b939d)' : st === 'done' ? 'rgba(201,208,216,.22)' : 'transparent',
    border: st === 'cur' ? 'none' : `1.5px solid ${st === 'next' ? 'rgba(242,244,246,.75)' : 'rgba(201,208,216,.5)'}`,
    boxShadow: flash > 0 ? `0 0 0 ${2 + 3 * flash}px rgba(242,244,246,${(0.7 * flash).toFixed(2)})` : undefined}}>
    {st === 'done' && (
      <svg width={34} height={22} viewBox="0 0 34 22" style={{position: 'absolute', left: -1.5, top: -1.5}}>
        <path d="M11 11.5 15 15.5 23 7" fill="none" stroke="#e6eaee" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </div>
);

/** 步进牌本体（局部坐标 0,0 起，宽 290）。t 绝对秒；states 按时间排；pulls = 齿孔带「走一孔」的时刻；flash = [时刻, 孔号] 闪孔 */
export const StepBadge: React.FC<{t: number; states: StepState[]; pulls: number[]; flash?: [number, number][]; sheen?: number; allDone?: boolean}> = ({t, states, pulls, flash = [], sheen = -9}) => {
  let i = -1;
  for (let k = 0; k < states.length; k++) if (t >= states[k].at) i = k;
  if (i < 0) return null;
  const s = states[i], prev = states[i - 1];
  const p = tw(t, s.at, 0.3, power3Out);
  const flipBig = !prev || prev.no !== s.no || prev.big !== s.big; // 整块翻
  const sc = s.flip !== false && flipBig && t < s.at + 0.32 ? (t < s.at + 0.12 ? lerp(1, 1.08, tw(t, s.at, 0.12)) : lerp(1.08, 1, tw(t, s.at + 0.12, 0.2, backOut(2)))) : 1;
  const face = (st: StepState | undefined, dy: number, op: number, part: 'all' | 'name') => {
    if (!st) return null;
    const o = {opacity: op, transform: `translateY(${dy.toFixed(1)}px)`};
    if (st.big) return part === 'all' ? <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...o}}><span style={{fontFamily: FONT.big, fontSize: 44, color: '#20242a', letterSpacing: 4}}>{st.big}</span></div> : null;
    return (
      <>
        {part === 'all' && <div style={{position: 'absolute', left: 16, top: 0, height: 62, display: 'flex', alignItems: 'center', fontFamily: FONT.wide, fontSize: 38, color: '#1c2026', ...o}}>{st.no}</div>}
        <div style={{position: 'absolute', left: 150, top: 0, height: 62, display: 'flex', alignItems: 'center', fontFamily: FONT.zh, fontSize: st.name && st.name.length > 5 ? 24 : 31, color: '#2a3038', whiteSpace: 'nowrap', ...o}}>{st.name}</div>
      </>
    );
  };
  const nameOnly = !flipBig;
  // 齿孔带：GAP 开始时整条往左抓一孔（0.35s）再弹回原位，下一孔先亮描边
  let pull = 0;
  for (const a of pulls) if (t >= a && t < a + 0.5) pull = t < a + 0.22 ? -48 * power2Out(tw(t, a, 0.22)) : -48 * (1 - power3Out(tw(t, a + 0.22, 0.28)));
  const pendingNext = pulls.some((a) => t >= a && t < s.at + 99 && a > s.at) ? s.cur + 1 : -1;
  const fl = (k: number) => Math.max(0, ...flash.filter(([a, h]) => h === k).map(([a]) => (t >= a && t < a + 0.45 ? 1 - (t - a) / 0.45 : 0)));
  const sh = t > sheen && t < sheen + 0.7 ? tw(t, sheen, 0.7) : -1;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 290, height: 96, transform: sc !== 1 ? `scale(${sc.toFixed(4)})` : undefined, transformOrigin: '50% 40%'}}>
      <div className="gem" style={{position: 'absolute', left: 0, top: 0, width: 290, height: 62, borderRadius: 8}}>
        <div style={{position: 'absolute', inset: 0, zIndex: 2, overflow: 'hidden'}}>
          {!s.big && <i style={{position: 'absolute', left: 136, top: 14, width: 1.5, height: 34, background: 'rgba(30,34,40,.45)'}} />}
          {nameOnly ? (
            <>
              {face(s, 0, 1, 'all') && <div style={{position: 'absolute', left: 16, top: 0, height: 62, display: 'flex', alignItems: 'center', fontFamily: FONT.wide, fontSize: 38, color: '#1c2026'}}>{s.no}</div>}
              {p < 1 && face(prev, -40 * p, 1 - p, 'name')}
              {face(s, 40 * (1 - p), p, 'name')}
            </>
          ) : (
            <>
              {p < 1 && face(prev, -46 * p, 1 - p, 'all')}
              {face(s, 46 * (1 - p), p, 'all')}
            </>
          )}
          {sh >= 0 && <i style={{position: 'absolute', top: -20, left: lerp(-120, 330, sh), width: 70, height: 110, transform: 'rotate(20deg)', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.95),transparent)'}} />}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 70, width: 290, height: 26, background: C.film, borderRadius: 4, boxShadow: '0 0 0 1px rgba(201,208,216,.25)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 32, top: 2, width: 260, height: 22, transform: pull ? `translateX(${pull.toFixed(1)}px)` : undefined, filter: Math.abs(pull) > 6 ? 'blur(1.2px)' : undefined}}>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <Hole key={k} x={k * 48} op={k === 5 ? Math.min(1, -pull / 20) : 1} st={k === 5 ? 'todo' : k < s.done ? 'done' : k === s.cur ? 'cur' : k === pendingNext ? 'next' : 'todo'} flash={fl(k)} />
          ))}
        </div>
      </div>
    </div>
  );
};

// —— 录屏行抽出放大 ——
export type Rect = {x: number; y: number; w: number};
export const LineLift: React.FC<{src: string; sw: number; sh: number; from: Rect; to: Rect; p: number; op?: number; fade?: number; bracket?: boolean}> = ({src, sw, sh, from, to, p, op = 1, fade = 24, bracket = true}) => {
  if (op <= 0) return null;
  const x = lerp(from.x, to.x, p), y = lerp(from.y, to.y, p), w = lerp(from.w, to.w, p);
  const h = (sh * w) / sw;
  const pad = fade * (w / to.w);
  return (
    <div style={{position: 'absolute', left: Math.round(x - pad), top: Math.round(y), width: Math.round(w + 2 * pad), height: Math.round(h), opacity: op}}>
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 0.55 * p, filter: 'blur(18px)', transform: `translateY(${(18 * p).toFixed(1)}px)`}} />
      <div style={{position: 'absolute', inset: 0, background: '#262628', WebkitMaskImage: `linear-gradient(90deg, transparent 0, #000 ${Math.round(pad)}px, #000 calc(100% - ${Math.round(pad)}px), transparent 100%)`}}>
        <Img src={staticFile(src)} style={{position: 'absolute', left: Math.round(pad), top: 0, width: Math.round(w), height: Math.round(h), maxWidth: 'none'}} />
      </div>
      {bracket && p > 0.3 && (
        <>
          <i style={{position: 'absolute', left: pad - 12, top: -12, width: 22, height: 22, borderLeft: `2px solid ${C.amber}`, borderTop: `2px solid ${C.amber}`, opacity: clamp01((p - 0.3) / 0.4)}} />
          <i style={{position: 'absolute', right: pad - 12, bottom: -12, width: 22, height: 22, borderRight: `2px solid ${C.amber}`, borderBottom: `2px solid ${C.amber}`, opacity: clamp01((p - 0.3) / 0.4)}} />
        </>
      )}
    </div>
  );
};
/** 抬起 0.35s、落回 0.3s 的进度 */
export const liftP = (t: number, up: number, down = 1e9) => tw(t, up, 0.35, power3Out) * (1 - tw(t, down, 0.3, power2Out));

// —— 技能卡匣 ——
export const Cartridge: React.FC<{x: number; y: number; w: number; h: number; label?: string; labelOp?: number; lit?: number[]; rot?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, label, labelOp = 1, lit = [], rot = 0, style, children}) => {
  const n = 9, cw = (w - 56) / n;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: rot ? `rotate(${rot}deg)` : undefined, ...style}}>
      {/* 顶上一排金手指触点 */}
      {Array.from({length: n}, (_, i) => (
        <i key={i} className={lit.includes(i) ? 'gem' : undefined} style={{position: 'absolute', left: 28 + i * cw + 3, top: 0, width: cw - 6, height: 22, borderRadius: '3px 3px 0 0', background: lit.includes(i) ? undefined : 'rgba(201,208,216,.16)', border: lit.includes(i) ? undefined : '1.5px solid rgba(201,208,216,.4)', borderBottom: 'none'}} />
      ))}
      <div style={{position: 'absolute', left: 0, top: 20, width: w, height: h - 20, borderRadius: 16, border: `2.5px solid ${C.sv}`, background: 'linear-gradient(165deg,#22262b,#101215 70%)', boxShadow: '0 30px 46px #000, inset 0 0 0 6px rgba(201,208,216,.05)', overflow: 'hidden'}}>
        {/* 握持纹 */}
        {[0, 1, 2, 3].map((i) => <i key={i} style={{position: 'absolute', left: 22, top: h - 60 - i * 12, width: 40, height: 2, background: 'rgba(201,208,216,.25)'}} />)}
        {/* 标签窗 */}
        <div style={{position: 'absolute', left: 22, top: 22, width: w - 44, height: 62, borderRadius: 8, border: '1.5px solid rgba(201,208,216,.4)', background: 'rgba(0,0,0,.35)'}}>
          {label && (
            <div className="gem" style={{position: 'absolute', left: 4, top: 4, width: w - 52, height: 54, borderRadius: 6, opacity: labelOp}}>
              <div style={{position: 'absolute', inset: 0, zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.mono, fontWeight: 700, fontSize: Math.min(30, (w - 70) / label.length * 1.6), color: '#1c2026'}}>{label}</div>
            </div>
          )}
        </div>
        {children}
      </div>
    </div>
  );
};

