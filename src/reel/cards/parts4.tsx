import React from 'react';
import {C, FONT} from '../theme';
import {clamp01, lerp} from '../lib';
import {WIDE} from './parts';

/**
 * 风格G 物件 · 第四批（2026-11-14 连载②「7 件事丢给 AI」，学参考片骨架时新画的）
 *  MdPage    真实文档页：文件名标签栏 + 标题 + 段落 / 列表 / 表格（内容由调用方给真实文本），hl 高亮某一块
 *  Tags      章节标签行：一章里要讲的几件事，正在讲的那个亮琥珀，讲过的压暗带 AI 小章
 *  NumCard   编号卡（01 / 02 / 03）：逐张进、一直挂着，正在讲的亮
 *  Stamp     印章：斜盖、宝石底、双框（糟心 / 违规）
 *  EditLine  改稿行：原句被划掉，上方写上改后的句子（琥珀）
 *  RoadMap   路书：线稿街区 + 宝石路线画出来 + 地图钉一颗颗落下
 */

// —— 真实文档页 ——
export type MdBlock =
  | {k: 'h1'; s: string}
  | {k: 'h2'; s: string}
  | {k: 'li'; s: string}
  | {k: 'table'; head: string[]; rows: string[][]; w: number[]};
export const MdPage: React.FC<{x: number; y: number; w: number; h: number; file: string; blocks: MdBlock[]; hl?: {i: number; col?: number; p: number}[]; scroll?: number; size?: number; style?: React.CSSProperties}> = ({
  x, y, w, h, file, blocks, hl = [], scroll = 0, size = 24, style,
}) => {
  let top = 0;
  const lines: React.ReactNode[] = [];
  blocks.forEach((b, i) => {
    const hp = hl.filter((q) => q.i === i);
    if (b.k === 'table') {
      const rh = Math.round(size * 1.75), tw = b.w.reduce((a, c) => a + c, 0);
      const colX = (c: number) => b.w.slice(0, c).reduce((a, v) => a + v, 0);
      lines.push(
        <div key={i} style={{position: 'absolute', left: 0, top, width: tw, fontFamily: FONT.zh, fontSize: size * 0.82, color: C.ink}}>
          {[b.head, ...b.rows].map((r, ri) => (
            <div key={ri} style={{position: 'absolute', left: 0, top: ri * rh, width: tw, height: rh, borderBottom: `1px solid ${ri === 0 ? C.sv2 : C.sv3}`, background: ri === 0 ? 'rgba(201,208,216,.07)' : undefined}}>
              {r.map((c, ci) => (
                <span key={ci} style={{position: 'absolute', left: colX(ci) + 10, top: Math.round(rh * 0.22), width: b.w[ci] - 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: ri === 0 ? C.sv : C.ink, fontWeight: ri === 0 ? 700 : 400}}>{c}</span>
              ))}
            </div>
          ))}
          {hp.map((q, k) => q.col !== undefined && (
            <i key={k} style={{position: 'absolute', left: colX(q.col) + 2, top: -2, width: b.w[q.col] - 4, height: rh * (b.rows.length + 1) + 4, borderRadius: 6, border: `2.5px solid ${C.amber}`, opacity: q.p, boxShadow: '0 0 14px #ff9a1a50', transform: `scale(${lerp(1.06, 1, q.p).toFixed(3)})`}} />
          ))}
        </div>,
      );
      top += rh * (b.rows.length + 1) + size;
      return;
    }
    const fs = b.k === 'h1' ? size * 1.5 : b.k === 'h2' ? size * 1.12 : size * 0.86;
    const lh = Math.round(fs * (b.k === 'li' ? 1.55 : 1.7));
    lines.push(
      <div key={i} style={{position: 'absolute', left: b.k === 'li' ? 22 : 0, top, width: w - 90, height: lh, fontFamily: b.k === 'li' ? FONT.zh : FONT.wide, fontSize: fs, lineHeight: `${lh}px`, color: b.k === 'li' ? 'rgba(242,244,246,.86)' : C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
        {b.k === 'li' && <i style={{position: 'absolute', left: -18, top: lh / 2 - 3, width: 6, height: 6, borderRadius: 3, background: C.sv2}} />}
        {b.s}
        {hp.map((q, k) => <i key={k} className="gemline" style={{position: 'absolute', left: 0, bottom: 4, width: `${Math.round(q.p * 100)}%`, height: 5, borderRadius: 3}} />)}
      </div>,
    );
    top += lh + (b.k === 'li' ? 0 : size * 0.3);
  });
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14, border: `2px solid ${C.sv2}`, background: 'linear-gradient(175deg,#16191d,#0b0c0e)', boxShadow: '0 34px 60px #000', overflow: 'hidden', ...style}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: 46, borderBottom: `1.5px solid ${C.sv3}`, background: 'rgba(201,208,216,.05)'}}>
        {[0, 1, 2].map((k) => <i key={k} style={{position: 'absolute', left: 18 + k * 20, top: 17, width: 11, height: 11, borderRadius: 6, background: k === 0 ? C.amber : C.sv3}} />)}
        <span style={{position: 'absolute', left: 90, top: 12, fontFamily: FONT.mono, fontWeight: 700, fontSize: 16, letterSpacing: 2, color: C.sv2}}>{file}</span>
      </div>
      <div style={{position: 'absolute', left: 40, top: 72 - scroll, width: w - 60}}>{lines}</div>
      <div style={{position: 'absolute', left: 0, bottom: 0, width: w, height: 70, background: 'linear-gradient(transparent,#0b0c0e)'}} />
    </div>
  );
};

// —— 章节标签行 ——
export const Tags: React.FC<{x: number; y: number; items: string[]; cur: number; done?: number; op?: number}> = ({x, y, items, cur, done = cur, op = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: op}}>
    {items.map((s, i) => {
      const on = i === cur, past = i < done;
      return (
        <div key={i} style={{position: 'relative', height: 46, padding: '0 18px 0 14px', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10,
          border: `2px solid ${on ? C.amber : 'rgba(201,208,216,.3)'}`, background: on ? 'rgba(255,176,46,.1)' : 'rgba(10,11,13,.75)', boxShadow: on ? '0 0 16px #ff9a1a40' : undefined, opacity: on ? 1 : past ? 0.62 : 0.4}}>
          <span style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 14, letterSpacing: 2, color: on ? C.amber : C.sv2}}>{String(i + 1).padStart(2, '0')}</span>
          <span style={{...WIDE, fontSize: 26, color: on ? C.ink : 'rgba(242,244,246,.8)'}}>{s}</span>
          {past && !on && <i className="gem" style={{position: 'relative', width: 30, height: 18, borderRadius: 4}}><b style={{position: 'absolute', inset: 0, zIndex: 2, fontFamily: FONT.num, fontSize: 15, color: '#2a1000', textAlign: 'center', lineHeight: '19px'}}>AI</b></i>}
        </div>
      );
    })}
  </div>
);

// —— 编号卡 ——
export const NumCard: React.FC<{x: number; y: number; w?: number; no: string; name: string; on: number; stack?: boolean; style?: React.CSSProperties}> = ({x, y, w = 300, no, name, on, stack = false, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 104, borderRadius: 14, border: `2px solid ${on > 0.5 ? C.amber : 'rgba(201,208,216,.35)'}`,
    background: 'linear-gradient(170deg,#1c1f24,#0d0f12)', boxShadow: on > 0.5 ? '0 0 22px #ff9a1a40, 0 24px 40px #000' : '0 24px 40px #000', opacity: lerp(0.45, 1, on), ...style}}>
    {/* stack：数字在上、名字在下（5 张并排、卡窄时用） */}
    <span className={on > 0.5 ? 'gemt' : undefined} style={{position: 'absolute', left: stack ? 16 : 22, top: stack ? 10 : 18, fontFamily: FONT.num, fontSize: stack ? 44 : 66, lineHeight: 1, color: on > 0.5 ? undefined : C.sv2}}>{no}</span>
    <span style={{position: 'absolute', left: stack ? 18 : 104, top: stack ? 60 : 34, ...WIDE, fontSize: stack ? (name.length > 6 ? 22 : 25) : name.length > 4 ? 30 : 36}}>{name}</span>
  </div>
);

// —— 印章 ——
export const Stamp: React.FC<{x: number; y: number; text: string; size?: number; rot?: number; style?: React.CSSProperties}> = ({x, y, text, size = 76, rot = -9, style}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`, transformOrigin: 'center', ...style}}>
    <div className="gem" style={{position: 'relative', padding: `${Math.round(size * 0.18)}px ${Math.round(size * 0.34)}px ${Math.round(size * 0.13)}px`, borderRadius: 10}}>
      <div style={{position: 'relative', zIndex: 2, fontFamily: FONT.big, fontSize: size, lineHeight: 1, color: '#2a1000', letterSpacing: 6, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
    <div style={{position: 'absolute', inset: -9, borderRadius: 16, border: '2.5px solid rgba(255,190,90,.75)'}} />
  </div>
);

// —— 改稿行：segs 里 del=true 的段被划掉（p 划线进度），ins 写在上方（q 写出进度） ——
export type Seg = {s: string; del?: boolean; ins?: string};
export const EditLine: React.FC<{x: number; y: number; segs: Seg[]; size?: number; p: number; q: number; op?: number}> = ({x, y, segs, size = 40, p, q, op = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, ...WIDE, fontSize: size, whiteSpace: 'nowrap', opacity: op}}>
    {segs.map((g, i) => (
      <span key={i} style={{position: 'relative', display: 'inline-block', color: g.del && p > 0 ? `rgba(242,244,246,${lerp(1, 0.4, p).toFixed(2)})` : C.ink}}>
        {g.s}
        {g.del && <i className="gemline" style={{position: 'absolute', left: -4, top: '52%', width: `calc(${Math.round(p * 100)}% + 8px)`, height: 5, borderRadius: 3}} />}
        {g.ins && q > 0 && (
          <span className="gems" style={{position: 'absolute', left: 0, bottom: '96%', fontSize: size * 0.82, whiteSpace: 'nowrap', opacity: clamp01(q * 3), clipPath: `inset(0 ${Math.round((1 - q) * 100)}% 0 0)`}}>{g.ins}</span>
        )}
      </span>
    ))}
  </div>
);

// —— 路书：街区线稿 + 宝石路线 p 画出 + 钉子 n 颗落下（0~pins.length，可小数） ——
export const RoadMap: React.FC<{x: number; y: number; w: number; h: number; p: number; n: number; style?: React.CSSProperties}> = ({x, y, w, h, p, n, style}) => {
  const pins = [[0.16, 0.78], [0.42, 0.52], [0.7, 0.62], [0.84, 0.24]];
  const path = `M${w * 0.16} ${h * 0.78} C ${w * 0.26} ${h * 0.6}, ${w * 0.3} ${h * 0.5}, ${w * 0.42} ${h * 0.52} S ${w * 0.6} ${h * 0.72}, ${w * 0.7} ${h * 0.62} S ${w * 0.8} ${h * 0.32}, ${w * 0.84} ${h * 0.24}`;
  const L = w * 1.6;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14, border: `2px solid ${C.sv2}`, background: 'linear-gradient(165deg,#15181c,#0b0c0e)', boxShadow: '0 30px 50px #000', overflow: 'hidden', ...style}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        {/* 街区 */}
        {[0.2, 0.45, 0.72].map((f, i) => <line key={`h${i}`} x1={0} y1={h * f} x2={w} y2={h * f + (i - 1) * 18} stroke="rgba(201,208,216,.16)" strokeWidth={10} />)}
        {[0.28, 0.6, 0.88].map((f, i) => <line key={`v${i}`} x1={w * f} y1={0} x2={w * f - (i - 1) * 24} y2={h} stroke="rgba(201,208,216,.12)" strokeWidth={8} />)}
        <path d={`M0 ${h * 0.9} Q ${w * 0.4} ${h * 0.8} ${w} ${h * 0.95}`} stroke="rgba(120,140,160,.22)" strokeWidth={18} fill="none" />
        {/* 路线 */}
        <path d={path} fill="none" stroke="#ffb02e" strokeWidth={6} strokeLinecap="round" strokeDasharray={`${L * p} ${L}`} style={{filter: 'drop-shadow(0 0 6px #ff9a1a90)'}} />
      </svg>
      {pins.map(([px, py], i) => {
        const q = clamp01(n - i);
        if (q <= 0) return null;
        const drop = (1 - Math.min(1, q * 1.4)) * -40;
        return (
          <div key={i} style={{position: 'absolute', left: w * px - 18, top: h * py - 50 + drop, width: 36, height: 50, opacity: Math.min(1, q * 2)}}>
            <div className="gem" style={{position: 'absolute', left: 0, top: 0, width: 36, height: 36, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)'}} />
            <i style={{position: 'absolute', left: 13, top: 11, width: 10, height: 10, borderRadius: 5, background: '#2a1000', zIndex: 3}} />
          </div>
        );
      })}
    </div>
  );
};
