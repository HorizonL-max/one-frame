import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, FONT} from '../theme';
import {clamp01, lerp} from '../lib';
import {NUM, WIDE} from './parts';

/**
 * 风格G 物件 · 第三批（2026-11-12「零基础第一天出片」这期新画的）：
 *  Timeline   剪辑时间线：标尺 + 几条轨 + 片段块 + 播放头（clips 由调用方给，p 画出进度）
 *  DayRing    24 小时钟环：24 格，fill 0~1 点亮几格（宝石），中心放字
 *  AppWin     软件窗：标题栏 + 面板格（lit 点亮几个面板）
 *  Keys       键帽阵：一排排键帽，on[] 点亮哪几个
 *  Crash      崩溃弹窗：⚠ + 标题 + 两行占位 + 按钮
 *  Phone      竖放手机线稿：children 画在屏里
 *  Monitor    显示器线稿：宝石边框、底座，children 画在屏里
 *  Meter      及格线表：横条刻度 + 及格线 + 宝石填充到 v
 *  Hurdle     一道坎：竖立的栏，down 0~1 放倒
 *  Viewfinder 取景器：四角 + 中心十字 + REC
 */

const LINE = (w = 2): React.CSSProperties => ({border: `${w}px solid ${C.sv}`});

export type TClip = {track: number; a: number; b: number; gem?: boolean; label?: string};
/** 剪辑时间线：x,y,w 宽，tracks 条轨，clips 的 a/b 是 0~1 的横向位置；p = 片段画出进度；ph = 播放头位置（0~1，<0 不画） */
export const Timeline: React.FC<{x: number; y: number; w: number; tracks?: number; clips: TClip[]; p: number; ph?: number; title?: string; marks?: string[]; trackH?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({
  x, y, w, tracks = 3, clips, p, ph = -1, title, marks = [], trackH = 54, style, children,
}) => {
  const top = 74, H = top + tracks * (trackH + 12) + 16;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: H, borderRadius: 12, border: `2px solid ${C.sv2}`, background: 'linear-gradient(175deg,#16191d,#0b0c0e)', boxShadow: '0 30px 50px #000', overflow: 'hidden', ...style}}>
      {title && <div style={{position: 'absolute', left: 18, top: 10, fontFamily: FONT.mono, fontWeight: 700, fontSize: 15, letterSpacing: 3, color: C.sv2}}>{title}</div>}
      {/* 标尺 */}
      <div style={{position: 'absolute', left: 70, top: 40, width: w - 90, height: 24, borderBottom: `1.5px solid ${C.sv3}`}}>
        {Array.from({length: 31}, (_, i) => (
          <i key={i} style={{position: 'absolute', left: Math.round(((w - 90) * i) / 30), bottom: 0, width: 1.5, height: i % 5 === 0 ? 12 : 6, background: C.sv2}} />
        ))}
        {marks.map((m, i) => (
          <b key={i} style={{position: 'absolute', left: Math.round(((w - 90) * i) / Math.max(1, marks.length - 1)) - (i === marks.length - 1 ? 52 : 0), top: -4, fontFamily: FONT.mono, fontSize: 13, color: C.sv2, letterSpacing: 1}}>{m}</b>
        ))}
      </div>
      {Array.from({length: tracks}, (_, k) => (
        <React.Fragment key={k}>
          <b style={{position: 'absolute', left: 18, top: top + k * (trackH + 12) + trackH / 2 - 9, fontFamily: FONT.mono, fontSize: 14, color: C.sv3}}>{k === tracks - 1 ? 'A1' : `V${tracks - 1 - k}`}</b>
          <i style={{position: 'absolute', left: 70, top: top + k * (trackH + 12), width: w - 90, height: trackH, background: 'rgba(201,208,216,.04)', borderRadius: 4}} />
        </React.Fragment>
      ))}
      {clips.map((c, i) => {
        const q = clamp01(p * clips.length - i);
        if (q <= 0) return null;
        const L = 70 + (w - 90) * c.a, Wd = (w - 90) * (c.b - c.a) * q;
        return (
          <div key={i} className={c.gem ? 'gem' : undefined} style={{position: 'absolute', left: Math.round(L), top: top + c.track * (trackH + 12) + 3, width: Math.max(2, Math.round(Wd)), height: trackH - 6, borderRadius: 5,
            background: c.gem ? undefined : 'linear-gradient(180deg,#3a4049,#262a31)', border: c.gem ? undefined : `1.5px solid ${C.sv2}`}}>
            {c.label && q > 0.6 && <span style={{position: 'absolute', left: 10, top: Math.round(trackH / 2 - 12), zIndex: 2, fontFamily: FONT.zh, fontSize: 18, color: c.gem ? '#2a1300' : C.ink, whiteSpace: 'nowrap'}}>{c.label}</span>}
          </div>
        );
      })}
      {ph >= 0 && (
        <div style={{position: 'absolute', left: Math.round(70 + (w - 90) * ph), top: 34, width: 2, height: H - 40, background: C.amber, boxShadow: `0 0 8px ${C.amber}`}}>
          <i style={{position: 'absolute', left: -7, top: -2, width: 0, height: 0, borderLeft: '8px solid transparent', borderRight: '8px solid transparent', borderTop: `10px solid ${C.amber}`}} />
        </div>
      )}
      {children}
    </div>
  );
};

/** 24 小时钟环：fill 0~1（亮几格），children 放在中心 */
export const DayRing: React.FC<{cx: number; cy: number; r: number; fill: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({cx, cy, r, fill, style, children}) => {
  const n = 24, lit = fill * n;
  return (
    <div style={{position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, ...style}}>
      <div style={{position: 'absolute', inset: r * 0.06, borderRadius: '50%', border: `1.5px solid ${C.sv3}`}} />
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * 360, on = clamp01(lit - i);
        return (
          <div key={i} style={{position: 'absolute', left: r - r * 0.07, top: 0, width: r * 0.14, height: r, transformOrigin: '50% 100%', transform: `rotate(${a + 7.5}deg)`}}>
            <i className={on > 0.5 ? 'gem' : undefined} style={{position: 'absolute', left: 0, top: r * 0.02, width: '100%', height: r * 0.2, borderRadius: 3, background: on > 0.5 ? undefined : 'rgba(201,208,216,.16)', opacity: on > 0.5 ? 1 : 1}} />
          </div>
        );
      })}
      {[0, 6, 12, 18].map((h) => (
        <b key={h} style={{position: 'absolute', left: r + Math.sin((h / 24) * 2 * Math.PI) * r * 0.62 - 16, top: r - Math.cos((h / 24) * 2 * Math.PI) * r * 0.62 - 10, width: 32, textAlign: 'center', fontFamily: FONT.mono, fontSize: 15, color: C.sv2}}>{String(h).padStart(2, '0')}</b>
      ))}
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
    </div>
  );
};

/** 软件窗：name 角标、cols×rows 面板格，lit 点亮的面板数 */
export const AppWin: React.FC<{x: number; y: number; w: number; h: number; name: string; cols?: number; rows?: number; lit?: number; gem?: boolean; style?: React.CSSProperties}> = ({x, y, w, h, name, cols = 3, rows = 2, lit = 0, gem = false, style}) => {
  const cells: React.ReactNode[] = [];
  const gx = 14, gy = 54, cw = (w - gx * 2 - (cols - 1) * 8) / cols, ch = (h - gy - 14 - (rows - 1) * 8) / rows;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const k = r * cols + c, on = k < lit;
      cells.push(<i key={k} style={{position: 'absolute', left: gx + c * (cw + 8), top: gy + r * (ch + 8), width: cw, height: ch, borderRadius: 4, border: `1.5px solid ${on ? '#ffc45a' : C.sv3}`, background: on ? 'rgba(255,176,46,.12)' : 'rgba(201,208,216,.04)'}} />);
    }
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 12, border: `2px solid ${C.sv2}`, background: 'linear-gradient(170deg,#1a1d22,#0b0c0e)', boxShadow: '0 30px 50px #000', overflow: 'hidden', ...style}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: 42, borderBottom: `1.5px solid ${C.sv3}`, background: 'rgba(201,208,216,.05)'}}>
        {[0, 1, 2].map((i) => <i key={i} style={{position: 'absolute', left: 16 + i * 20, top: 15, width: 11, height: 11, borderRadius: 6, border: `1.5px solid ${C.sv2}`}} />)}
      </div>
      <div className={gem ? 'gem' : undefined} style={{position: 'absolute', right: 12, top: 6, height: 30, padding: '0 14px', borderRadius: 6, border: gem ? undefined : `1.5px solid ${C.sv}`, display: 'flex', alignItems: 'center'}}>
        <span style={{position: 'relative', zIndex: 2, ...WIDE, fontSize: 20, color: gem ? '#2a1300' : C.ink}}>{name}</span>
      </div>
      {cells}
    </div>
  );
};

/** 键帽阵：rows 每行键名；on 点亮的键名 */
export const Keys: React.FC<{x: number; y: number; k: number; rows: string[][]; on: string[]; style?: React.CSSProperties}> = ({x, y, k, rows, on, style}) => (
  <div style={{position: 'absolute', left: x, top: y, ...style}}>
    {rows.map((row, r) => {
      let cx = r * k * 0.3;
      return row.map((key, i) => {
        const w = key.length > 1 ? k * (0.5 + key.length * 0.28) : k;
        const lit = on.includes(key);
        const el = (
          <div key={`${r}-${i}`} style={{position: 'absolute', left: Math.round(cx), top: Math.round(r * (k + 12)), width: Math.round(w), height: k, borderRadius: 10,
            border: `2px solid ${lit ? C.amber : C.sv2}`, background: lit ? 'linear-gradient(170deg,#3a2608,#1a1206)' : 'linear-gradient(170deg,#23272d,#121418)', boxShadow: lit ? `0 6px 0 #050607, 0 0 18px rgba(255,154,26,.35)` : '0 6px 0 #050607, 0 14px 20px #000'}}>
            <span style={{position: 'absolute', inset: 0, zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: key.length > 1 ? FONT.mono : FONT.num, fontWeight: 700, fontSize: key.length > 1 ? k * 0.26 : k * 0.46, color: lit ? '#ffc45a' : C.sv}}>{key}</span>
          </div>
        );
        cx += w + 12;
        return el;
      });
    })}
  </div>
);

/** 崩溃弹窗 */
export const Crash: React.FC<{x: number; y: number; w: number; title: string; style?: React.CSSProperties}> = ({x, y, w, title, style}) => {
  const h = Math.round(w * 0.56);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14, border: `2px solid ${C.sv}`, background: 'linear-gradient(170deg,#24282e,#111316)', boxShadow: '0 34px 60px #000', ...style}}>
      <div className="gem" style={{position: 'absolute', left: 26, top: 26, width: h * 0.34, height: h * 0.34, clipPath: 'polygon(50% 0, 100% 100%, 0 100%)'}} />
      <b style={{position: 'absolute', left: 26 + h * 0.34 / 2 - 6, top: 26 + h * 0.1, zIndex: 3, fontFamily: FONT.num, fontSize: h * 0.2, color: '#2a1300'}}>!</b>
      <div style={{position: 'absolute', left: 50 + h * 0.34, top: 34, ...WIDE, fontSize: Math.round(w * 0.07)}}>{title}</div>
      {[0.7, 0.5].map((f, i) => <i key={i} style={{position: 'absolute', left: 50 + h * 0.34, top: 34 + w * 0.1 + i * 22, width: (w - 90 - h * 0.34) * f, height: 9, borderRadius: 5, background: C.sv3}} />)}
      <div style={{position: 'absolute', right: 26, bottom: 22, width: w * 0.26, height: h * 0.2, borderRadius: 8, border: `2px solid ${C.sv2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...WIDE, fontSize: Math.round(w * 0.045), color: C.sv}}>确定</div>
    </div>
  );
};

/** 手机（竖放）：children 画在屏里（屏宽 w-24） */
export const Phone: React.FC<{x: number; y: number; w: number; rot?: number; label?: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, rot = 0, label, style, children}) => {
  const h = Math.round(w * 2.02);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: w * 0.14, ...LINE(3), background: '#0c0d10', boxShadow: '0 30px 50px #000', transform: rot ? `rotate(${rot}deg)` : undefined, ...style}}>
      <div style={{position: 'absolute', left: 10, top: 10, right: 10, bottom: 10, borderRadius: w * 0.1, overflow: 'hidden', background: 'radial-gradient(ellipse 90% 70% at 50% 40%,#22262c,#121418)'}}>{children}</div>
      <i style={{position: 'absolute', left: w / 2 - w * 0.13, top: 16, width: w * 0.26, height: 9, borderRadius: 5, background: '#000', border: `1px solid ${C.sv3}`}} />
      {label && <b style={{position: 'absolute', left: 0, top: h + 14, width: w, textAlign: 'center', fontFamily: FONT.mono, fontWeight: 700, fontSize: 15, letterSpacing: 3, color: C.sv2}}>{label}</b>}
    </div>
  );
};

/** 显示器：gem = 宝石边框；children 画在屏里 */
export const Monitor: React.FC<{x: number; y: number; w: number; gem?: boolean; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, gem = false, style, children}) => {
  const h = Math.round(w * 0.6);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h + w * 0.2, ...style}}>
      <div className={gem ? 'gem' : undefined} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: 14, border: gem ? undefined : `3px solid ${C.sv}`}} />
      <div style={{position: 'absolute', left: 10, top: 10, width: w - 20, height: h - 20, borderRadius: 8, overflow: 'hidden', background: 'radial-gradient(ellipse 90% 80% at 50% 40%,#22262c,#0e1013)', zIndex: 2}}>{children}</div>
      <i style={{position: 'absolute', left: w / 2 - 10, top: h, width: 20, height: w * 0.12, background: C.sv2}} />
      <i style={{position: 'absolute', left: w * 0.3, top: h + w * 0.12, width: w * 0.4, height: 8, borderRadius: 4, background: C.sv}} />
    </div>
  );
};

/** 及格线表：横条 w，line 及格线位置（0~1），v 当前填充（0~1） */
export const Meter: React.FC<{x: number; y: number; w: number; v: number; line: number; label: string}> = ({x, y, w, v, line, label}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 120}}>
    <div style={{position: 'absolute', left: 0, top: 40, width: w, height: 44, borderRadius: 10, border: `2px solid ${C.sv2}`, background: 'rgba(201,208,216,.05)', overflow: 'hidden'}}>
      <div className="gem" style={{position: 'absolute', left: 0, top: 0, width: Math.max(0, w * v), height: '100%', borderRadius: 8}} />
    </div>
    {Array.from({length: 11}, (_, i) => <i key={i} style={{position: 'absolute', left: Math.round((w * i) / 10), top: 92, width: 2, height: i % 5 === 0 ? 16 : 9, background: C.sv2}} />)}
    <i style={{position: 'absolute', left: Math.round(w * line) - 1, top: 22, width: 3, height: 80, background: C.ink}} />
    <b style={{position: 'absolute', left: Math.round(w * line) - 60, top: -16, width: 120, textAlign: 'center', ...WIDE, fontSize: 28}}>{label}</b>
  </div>
);

/** 一道坎：竖立的栏，down 0~1 往后平躺（压扁高度，标签另画在地面上） */
export const Hurdle: React.FC<{x: number; y: number; w: number; h: number; label: string; down: number}> = ({x, y, w, h, label, down}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transformOrigin: '50% 100%', transform: `perspective(600px) rotateX(${(down * 78).toFixed(2)}deg)`, opacity: lerp(1, 0.45, down)}}>
    <i style={{position: 'absolute', left: 0, bottom: 0, width: 8, height: h, background: C.sv2}} />
    <i style={{position: 'absolute', right: 0, bottom: 0, width: 8, height: h, background: C.sv2}} />
    <div style={{position: 'absolute', left: -6, top: 0, width: w + 12, height: h * 0.36, borderRadius: 6, border: `2px solid ${C.sv}`, background: 'repeating-linear-gradient(135deg,#2a2e35 0 16px,#16181c 16px 32px)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <span style={{...WIDE, fontSize: Math.round(h * 0.18), textShadow: '0 2px 4px #000'}}>{label}</span>
    </div>
  </div>
);

/** 取景器：四角 + 十字 + REC */
export const Viewfinder: React.FC<{x: number; y: number; w: number; h: number; rec?: boolean; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, rec = true, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}}>
    {children}
    {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([rx, ry], k) => (
      <i key={k} style={{position: 'absolute', [rx ? 'right' : 'left']: 0, [ry ? 'bottom' : 'top']: 0, width: 40, height: 40, [`border${rx ? 'Right' : 'Left'}`]: `3px solid ${C.sv}`, [`border${ry ? 'Bottom' : 'Top'}`]: `3px solid ${C.sv}`} as React.CSSProperties} />
    ))}
    <i style={{position: 'absolute', left: w / 2 - 18, top: h / 2 - 1, width: 36, height: 2, background: C.sv2}} />
    <i style={{position: 'absolute', left: w / 2 - 1, top: h / 2 - 18, width: 2, height: 36, background: C.sv2}} />
    {rec && <b style={{position: 'absolute', left: 20, top: 14, fontFamily: FONT.mono, fontWeight: 700, fontSize: 16, letterSpacing: 3, color: C.amber}}>● REC</b>}
  </div>
);

/** 小图（本期素材截图）：blur 虚焦程度 */
export const Shot: React.FC<{src: string; x: number; y: number; w: number; h: number; blur?: number; label?: string; style?: React.CSSProperties}> = ({src, x, y, w, h, blur = 0, label, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 6, overflow: 'hidden', background: '#0c0d10', boxShadow: '0 0 0 1.5px rgba(201,208,216,.42), 0 22px 40px #000', ...style}}>
    <Img src={staticFile(src)} style={{position: 'absolute', left: -blur * 2, top: -blur * 2, width: w + blur * 4, height: h + blur * 4, objectFit: 'cover', filter: blur ? `blur(${blur}px)` : undefined}} />
    {label && <b style={{position: 'absolute', left: 10, top: 8, fontFamily: FONT.mono, fontWeight: 700, fontSize: 13, letterSpacing: 2, color: '#ffc45a', textShadow: '0 1px 3px #000'}}>{label}</b>}
  </div>
);

export {NUM};

/** 软件图标（官方 SVG / PNG 放 public/icons/），圆角 + 投影 */
export const AppIcon: React.FC<{src: string; x: number; y: number; s: number; r?: number; bg?: string; style?: React.CSSProperties}> = ({src, x, y, s, r, bg, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: r ?? s * 0.22, overflow: 'hidden', background: bg, boxShadow: '0 0 0 1.5px rgba(201,208,216,.35), 0 18px 30px #000', display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>
    <Img src={staticFile(src)} style={{width: bg ? '78%' : '100%', height: bg ? '78%' : '100%', objectFit: 'contain'}} />
  </div>
);

/** 真实软件界面窗：标题栏（图标 + 名字）+ 界面截图；rects 是面板框（0~1 相对坐标），lit 点亮前几个 */
export const AppShot: React.FC<{x: number; y: number; w: number; h: number; src: string; icon: string; name: string; iconBg?: string; lit?: number; rects?: [number, number, number, number][]; style?: React.CSSProperties}> = ({x, y, w, h, src, icon, name, iconBg, lit = 0, rects = [], style}) => {
  const bar = 40, ih = h - bar;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 10, overflow: 'hidden', border: `2px solid ${C.sv2}`, background: '#0b0c0e', boxShadow: '0 30px 50px #000', ...style}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: bar, background: 'linear-gradient(180deg,#22262c,#16181c)', borderBottom: `1.5px solid ${C.sv3}`}}>
        {[0, 1, 2].map((i) => <i key={i} style={{position: 'absolute', left: 14 + i * 19, top: 14, width: 11, height: 11, borderRadius: 6, border: `1.5px solid ${C.sv2}`}} />)}
        <AppIcon src={icon} x={78} y={6} s={28} r={6} bg={iconBg} style={{boxShadow: 'none'}} />
        <span style={{position: 'absolute', left: 116, top: 8, ...WIDE, fontSize: 20}}>{name}</span>
      </div>
      <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: bar, width: w, height: ih, objectFit: 'cover', objectPosition: '50% 0'}} />
      {rects.map(([a, b, c, d], k) => k < lit && (
        <i key={k} style={{position: 'absolute', left: Math.round(a * w), top: Math.round(bar + b * ih), width: Math.round((c - a) * w), height: Math.round((d - b) * ih), border: `2.5px solid ${C.amber}`, borderRadius: 4, background: 'rgba(255,176,46,.10)', boxShadow: `0 0 12px rgba(255,154,26,.4)`}} />
      ))}
    </div>
  );
};
