import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {clamp01, lerp} from '../lib';
import {NUM, WIDE} from './parts';

/**
 * 风格G 物件 · 第二批（2026-11-12「换即梦出图」这期新画的）：
 *  Pic / Clip      图片 / 视频片段的片框（银灰细边 + 可选等宽角标）
 *  MemberCard      会员卡（银灰线稿卡 / 宝石卡）
 *  Term            终端窗（标题栏三点 + 逐字打出的等宽行）
 *  Bubble          对话气泡
 *  Paper           纸条 / 提示词单（逐行打字）
 *  Receipt         小票（锯齿底边，行由调用方画）
 *  Doc             文档（折角 + 宝石书签 + 画出的行）
 *  Calendar        日历（宝石日标走一个月）
 *  Figure / FigureView  人物线稿（宝石鞋）/ 取景框：z=0 脸部特写 → z=1 全身
 *  NoiseFrame      画面 + 噪点（噪点量 n 0~1）
 *  PhoneShot       手机壳里放一张长截图，慢慢上滚
 *  Tick            宝石圆 + 勾
 */

const FRAME: React.CSSProperties = {position: 'absolute', overflow: 'hidden', background: '#0c0d10', boxShadow: '0 0 0 1.5px rgba(201,208,216,.42), 0 26px 50px #000'};
const TAG: React.CSSProperties = {position: 'absolute', left: 10, top: 8, fontFamily: FONT.mono, fontWeight: 700, fontSize: 13, letterSpacing: 2, color: '#ffc45a', whiteSpace: 'nowrap', textShadow: '0 1px 3px #000, 0 0 8px #000'};

/** 图片片框；k = 0~1 的慢推进度（1 → 1.06） */
export const Pic: React.FC<{src: string; x: number; y: number; w: number; h: number; k?: number; pos?: string; label?: string; r?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({
  src, x, y, w, h, k = 0, pos = '50% 50%', label, r = 6, style, children,
}) => (
  <div style={{...FRAME, left: x, top: y, width: w, height: h, borderRadius: r, ...style}}>
    <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${(1 + 0.06 * k).toFixed(4)})`}} />
    {label && <b style={TAG}>{label}</b>}
    {children}
  </div>
);

/** 视频片段片框：at = 开始播的绝对秒（Sequence from），from = 素材里从第几秒起。不要直接写 OffthreadVideo（会按整片时间取帧，短素材定格） */
export const Clip: React.FC<{src: string; at: number; from?: number; x: number; y: number; w: number; h: number; label?: string; r?: number; style?: React.CSSProperties}> = ({src, at, from = 0, x, y, w, h, label, r = 6, style}) => {
  const {fps} = useVideoConfig();
  return (
    <div style={{...FRAME, left: x, top: y, width: w, height: h, borderRadius: r, ...style}}>
      <Sequence from={Math.round(at * fps)} layout="none"><OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(from * fps)} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence>
      {label && <b style={TAG}>{label}</b>}
    </div>
  );
};

/** 会员卡：gem=true 是宝石卡（深色字），否则银灰线稿卡 */
export const MemberCard: React.FC<{x: number; y: number; w?: number; name: string; sub?: string; right?: string; gem?: boolean; rot?: number; style?: React.CSSProperties}> = ({x, y, w = 380, name, sub, right, gem = false, rot = 0, style}) => {
  const h = Math.round(w * 0.62), ink = gem ? '#2a1300' : C.ink, sv = gem ? 'rgba(42,19,0,.7)' : C.sv2;
  return (
    <div className={gem ? 'gem' : undefined} style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: Math.round(w * 0.05), border: gem ? undefined : `2.5px solid ${C.sv}`, background: gem ? undefined : 'linear-gradient(150deg,#20242a,#0d0f12)', boxShadow: gem ? undefined : '0 26px 44px #000', transform: rot ? `rotate(${rot}deg)` : undefined, ...style}}>
      <div style={{position: 'absolute', inset: 0, zIndex: 2}}>
        {/* 芯片 */}
        <i style={{position: 'absolute', left: w * 0.08, top: h * 0.16, width: w * 0.15, height: w * 0.11, borderRadius: 5, border: `2px solid ${sv}`, background: gem ? 'rgba(42,19,0,.12)' : 'rgba(201,208,216,.08)'}} />
        <i style={{position: 'absolute', left: w * 0.08, top: h * 0.16 + w * 0.055 - 1, width: w * 0.15, height: 2, background: sv}} />
        <div style={{position: 'absolute', right: w * 0.07, top: h * 0.15, fontFamily: FONT.mono, fontWeight: 700, fontSize: Math.max(11, w * 0.038), letterSpacing: 3, color: sv}}>MEMBER</div>
        <div style={{position: 'absolute', left: w * 0.08, top: h * 0.46, ...WIDE, fontSize: Math.round(w * 0.15), color: ink}}>{name}</div>
        {sub && <div style={{position: 'absolute', left: w * 0.08, bottom: h * 0.1, ...WIDE, fontSize: Math.round(w * 0.062), color: sv, letterSpacing: 1}}>{sub}</div>}
        {right && <div style={{position: 'absolute', right: w * 0.07, bottom: h * 0.08, ...NUM, fontSize: Math.round(w * 0.12), color: ink}}>{right}</div>}
      </div>
    </div>
  );
};

/** 逐字打出：p 0~1 */
export const typed = (s: string, p: number) => {
  const n = Math.round(clamp01(p) * [...s].length);
  return [...s].slice(0, n).join('');
};

/** 终端窗：lines 每行 {s 文字, p 打字进度, c 颜色} */
export const Term: React.FC<{x: number; y: number; w: number; h: number; title: string; size?: number; lines: {s: string; p: number; c?: string}[]; style?: React.CSSProperties}> = ({x, y, w, h, title, size = 34, lines, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14, border: `2px solid ${C.sv2}`, background: 'linear-gradient(170deg,#15181c,#0a0b0d)', boxShadow: '0 30px 50px #000', overflow: 'hidden', ...style}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: 44, borderBottom: `1.5px solid ${C.sv3}`, background: 'rgba(201,208,216,.05)'}}>
      {[0, 1, 2].map((i) => <i key={i} style={{position: 'absolute', left: 18 + i * 22, top: 16, width: 12, height: 12, borderRadius: 6, border: `1.5px solid ${C.sv2}`}} />)}
      <div style={{position: 'absolute', left: 0, top: 11, width: '100%', textAlign: 'center', fontFamily: FONT.mono, fontWeight: 700, fontSize: 17, letterSpacing: 3, color: C.sv2}}>{title}</div>
    </div>
    {lines.map((l, i) => l.p > 0 && (
      <div key={i} style={{position: 'absolute', left: 26, top: 66 + i * Math.round(size * 1.62), fontFamily: FONT.zh, fontSize: size, color: l.c ?? C.ink, whiteSpace: 'nowrap', letterSpacing: 1}}>
        <span style={{fontFamily: FONT.mono, color: C.amber, marginRight: 14}}>›</span>
        {typed(l.s, l.p)}
        {l.p < 1 && <i style={{display: 'inline-block', width: Math.round(size * 0.5), height: Math.round(size * 0.95), marginLeft: 4, background: C.amber, verticalAlign: -4}} />}
      </div>
    ))}
  </div>
);

/** 对话气泡：side = 尾巴在哪边；gem = 宝石底（回复） */
export const Bubble: React.FC<{x: number; y: number; w: number; h: number; side?: 'left' | 'right'; gem?: boolean; size?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({x, y, w, h, side = 'left', gem = false, size = 40, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}}>
    <div className={gem ? 'gem' : undefined} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: side === 'left' ? '22px 22px 22px 4px' : '22px 22px 4px 22px', border: gem ? undefined : `2px solid ${C.sv}`, background: gem ? undefined : 'linear-gradient(160deg,#1d2126,#0e1013)', boxShadow: gem ? undefined : '0 22px 40px #000'}}>
      <div style={{position: 'absolute', inset: 0, zIndex: 2, display: 'flex', alignItems: 'center', padding: '0 26px', ...WIDE, fontSize: size, color: gem ? '#2a1300' : C.ink}}>{children}</div>
    </div>
  </div>
);

/** 纸条 / 提示词单：标题 + 逐行打字；blank = 先画几道横线占位（p 画出进度） */
export const Paper: React.FC<{x: number; y: number; w: number; h: number; title: string; rot?: number; size?: number; lines?: {s: string; p: number; gem?: boolean}[]; blank?: number; style?: React.CSSProperties}> = ({x, y, w, h, title, rot = 0, size = 40, lines = [], blank = 0, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 8, border: `2px solid ${C.sv}`, background: 'linear-gradient(175deg,#1b1e23,#0e1013)', boxShadow: '0 28px 46px #000', transform: rot ? `rotate(${rot}deg)` : undefined, ...style}}>
    <div style={{position: 'absolute', left: 24, top: 16, fontFamily: FONT.mono, fontWeight: 700, fontSize: 17, letterSpacing: 3, color: C.amber}}>{title}</div>
    <i style={{position: 'absolute', left: 24, top: 48, width: w - 48, height: 1.5, background: C.sv3}} />
    {blank > 0 && [0.86, 0.62, 0.74, 0.5].map((f, i) => (
      <i key={i} style={{position: 'absolute', left: 26, top: 78 + i * Math.round((h - 110) / 4), width: Math.round((w - 52) * f * clamp01(blank * 1.6 - i * 0.2)), height: 10, borderRadius: 5, background: 'rgba(201,208,216,.28)'}} />
    ))}
    {lines.map((l, i) => l.p > 0 && (
      <div key={i} style={{position: 'absolute', left: 26, top: 66 + i * Math.round(size * 1.5), ...WIDE, fontSize: size}}>
        <span className={l.gem ? 'gems' : undefined}>{typed(l.s, l.p)}</span>
      </div>
    ))}
  </div>
);

/** 小票：锯齿底边；行由 children 画（坐标相对小票左上角） */
export const Receipt: React.FC<{x: number; y: number; w: number; h: number; title: string; rot?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, title, rot = 0, style, children}) => {
  const n = Math.round(w / 28), z: string[] = [];
  for (let i = 0; i <= n; i++) z.push(`${((1 - i / n) * 100).toFixed(2)}% ${i % 2 ? 100 : 97.2}%`);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: rot ? `rotate(${rot}deg)` : undefined, filter: 'drop-shadow(0 28px 30px #000)', ...style}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(178deg,#23272d,#121418)', clipPath: `polygon(0 0, 100% 0, ${z.join(', ')})`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: 3, background: C.sv2}} />
        <div style={{position: 'absolute', left: 30, top: 24, fontFamily: FONT.mono, fontWeight: 700, fontSize: 18, letterSpacing: 4, color: C.amber}}>{title}</div>
        <i style={{position: 'absolute', left: 30, top: 60, width: w - 60, height: 0, borderTop: `2px dashed ${C.sv3}`}} />
        {children}
      </div>
    </div>
  );
};

/** 文档：折角 + 宝石书签 + 画出的行（p） */
export const Doc: React.FC<{x: number; y: number; w: number; h: number; title: string; p: number; rot?: number; style?: React.CSSProperties}> = ({x, y, w, h, title, p, rot = 0, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: rot ? `rotate(${rot}deg)` : undefined, filter: 'drop-shadow(0 28px 30px #000)', ...style}}>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(170deg,#262a31,#121418)', border: `2px solid ${C.sv}`, borderRadius: 8, clipPath: `polygon(0 0, ${w - 54}px 0, 100% 54px, 100% 100%, 0 100%)`}}>
      <div style={{position: 'absolute', left: 28, top: 30, ...WIDE, fontSize: Math.round(w * 0.2)}}>{title}</div>
      {[0.84, 0.66, 0.78, 0.52, 0.7, 0.4].map((f, i) => (
        <i key={i} style={{position: 'absolute', left: 30, top: Math.round(h * 0.4) + i * Math.round(h * 0.085), width: Math.round((w - 60) * f * clamp01(p * 1.8 - i * 0.16)), height: 9, borderRadius: 5, background: i === 1 ? '#ffb02e' : 'rgba(201,208,216,.34)'}} />
      ))}
    </div>
    <svg width={56} height={56} style={{position: 'absolute', right: 0, top: 0}}><path d="M2 0 L56 54 L2 54 Z" fill="#0e1013" stroke={C.sv} strokeWidth={2} /></svg>
    <i className="gem" style={{position: 'absolute', left: Math.round(w * 0.74), top: -8, width: 34, height: 96, clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)'}} />
  </div>
);

/** 日历：p 0→1，宝石日标从今天滑到一个月之后（下一页同一格） */
export const Calendar: React.FC<{x: number; y: number; w: number; p: number; head: string; style?: React.CSSProperties}> = ({x, y, w, p, head, style}) => {
  const h = Math.round(w * 0.9), cw = (w - 44) / 7, top = 96, rh = (h - top - 18) / 5;
  const flip = clamp01((p - 0.3) / 0.4); // 中段翻页
  const cell = (k: number) => ({left: 22 + (k % 7) * cw, top: top + Math.floor(k / 7) * rh});
  const day = 17;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 16, border: `2.5px solid ${C.sv}`, background: 'linear-gradient(165deg,#1d2126,#0d0f12)', boxShadow: '0 28px 46px #000', overflow: 'hidden', ...style}}>
      <div className="gem" style={{position: 'absolute', left: 0, top: 0, width: w, height: 70}}>
        <div style={{position: 'absolute', inset: 0, zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', ...WIDE, fontSize: 38, color: '#2a1300'}}>{head}</div>
      </div>
      {Array.from({length: 35}, (_, k) => {
        const c = cell(k);
        return <i key={k} style={{position: 'absolute', left: c.left + cw / 2 - 5, top: c.top + rh / 2 - 5, width: 10, height: 10, borderRadius: 5, background: 'rgba(201,208,216,.3)', opacity: 1 - 0.75 * Math.sin(Math.PI * flip)}} />;
      })}
      {/* 翻页扫光 */}
      {flip > 0 && flip < 1 && <i style={{position: 'absolute', left: 0, top: 70 + (h - 70) * flip - 20, width: w, height: 40, background: 'linear-gradient(transparent, rgba(255,196,90,.35), transparent)'}} />}
      {/* 宝石日标：先在这一格亮着，翻页后还在同一格（= 一个月之后的同一天） */}
      <i className="gem" style={{position: 'absolute', left: cell(day).left + 5, top: cell(day).top + 5, width: cw - 10, height: rh - 10, borderRadius: 8, opacity: p < 0.3 ? 0.55 : p < 0.7 ? 0.25 : 1, transform: `scale(${p >= 0.7 ? lerp(1.3, 1, clamp01((p - 0.7) / 0.15)) : 1})`}} />
    </div>
  );
};

/** 人物线稿（200×520 画板）：shoe = 鞋子的宝石亮度 0~1 */
export const Figure: React.FC<{h: number; shoe?: number; ghost?: boolean}> = ({h, shoe = 0, ghost = false}) => {
  const s = ghost ? 'rgba(201,208,216,.75)' : '#dfe4ea', da = ghost ? '9 8' : undefined;
  return (
    <svg width={(h * 200) / 520} height={h} viewBox="0 0 200 520" fill="none" stroke={s} strokeWidth={ghost ? 4.5 : 3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} style={{display: 'block', overflow: 'visible'}}>
      <defs>
        <linearGradient id="shoeg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe2a4" /><stop offset=".45" stopColor="#ffb02e" /><stop offset="1" stopColor="#c06404" /></linearGradient>
      </defs>
      {/* 长发 */}
      <path d="M66 60 C60 10, 140 10, 134 60 C146 100, 150 150, 142 190 M66 60 C54 100, 50 150, 58 190" />
      {/* 脸 */}
      <path d="M72 58 C72 26, 128 26, 128 58 C128 84, 114 98, 100 98 C86 98, 72 84, 72 58 Z" fill={ghost ? 'none' : '#15171b'} />
      {!ghost && <path d="M86 60 h8 M106 60 h8 M93 80 q7 5 14 0" strokeWidth={3} />}
      {/* 脖子 + 上衣 */}
      <path d="M92 98 v12 M108 98 v12 M62 124 q38 -22 76 0 l12 96 h-22 l-4 -56 v70 h-48 v-70 l-4 56 h-22 Z" fill={ghost ? 'none' : '#15171b'} />
      <path d="M84 116 l16 22 l16 -22" />
      {/* 裙 */}
      <path d="M76 234 h48 l22 86 h-92 Z" fill={ghost ? 'none' : '#15171b'} />
      {/* 腿 */}
      <path d="M84 320 l-2 150 M116 320 l2 150" />
      {/* 鞋 */}
      <path d="M62 500 q0 -28 22 -28 h10 v34 h-32 Z" fill={shoe > 0.02 ? 'url(#shoeg)' : 'none'} fillOpacity={shoe} stroke={shoe > 0.5 ? '#ffd89a' : s} />
      <path d="M138 500 q0 -28 -22 -28 h-10 v34 h32 Z" fill={shoe > 0.02 ? 'url(#shoeg)' : 'none'} fillOpacity={shoe} stroke={shoe > 0.5 ? '#ffd89a' : s} />
    </svg>
  );
};

/** 取景框：z = 0 只框到脸（特写）→ z = 1 全身都在框里 */
export const FigureView: React.FC<{x: number; y: number; w: number; h: number; z: number; shoe?: number; ghost?: boolean; label?: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, z, shoe = 0, ghost = false, label, style, children}) => {
  const Hf = lerp(h * 3.3, h * 0.9, z), sc = Hf / 520;
  const top = lerp(h * 0.52 - 62 * sc, (h - Hf) / 2, z), left = w / 2 - 100 * sc;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 6, overflow: 'hidden', background: ghost ? 'transparent' : 'radial-gradient(ellipse 85% 80% at 50% 40%,#2a2e35 0,#17191d 65%,#0f1114 100%)', border: ghost ? `2px dashed ${C.sv2}` : undefined, boxShadow: ghost ? undefined : '0 0 0 1.5px rgba(201,208,216,.42), 0 26px 50px #000', ...style}}>
      <div style={{position: 'absolute', left: Math.round(left), top: Math.round(top)}}><Figure h={Math.round(Hf)} shoe={shoe} ghost={ghost} /></div>
      {label && <b style={{...TAG, color: ghost ? C.sv2 : '#ffc45a'}}>{label}</b>}
      {children}
    </div>
  );
};

/** 一张示意画面（山 + 太阳线稿）+ 噪点：n = 噪点量 0~1。id 每个实例要不同 */
export const NoiseFrame: React.FC<{id: string; x: number; y: number; w: number; h: number; n: number; label?: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({id, x, y, w, h, n, label, style, children}) => (
  <div style={{...FRAME, left: x, top: y, width: w, height: h, borderRadius: 6, background: 'linear-gradient(180deg,#39424e 0%,#232a33 55%,#14181d 100%)', ...style}}>
    <svg width={w} height={h} viewBox="0 0 300 180" preserveAspectRatio="none" style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="7" result="t" />
          <feColorMatrix in="t" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.6 1.6 1.6 0 -1.9" />
        </filter>
      </defs>
      <circle cx="222" cy="52" r="22" fill="#cfd6de" opacity=".85" />
      <path d="M0 150 L70 78 L112 118 L160 60 L236 132 L300 96 L300 180 L0 180 Z" fill="#0f1317" stroke="#c9d0d8" strokeOpacity=".5" strokeWidth="2" />
      <path d="M0 162 L60 128 L120 156 L190 122 L300 160 L300 180 L0 180 Z" fill="#090b0d" />
      <rect x="0" y="0" width="300" height="180" filter={`url(#${id})`} opacity={clamp01(n)} />
    </svg>
    {label && <b style={TAG}>{label}</b>}
    {children}
  </div>
);

/** 手机壳 + 长截图上滚（p 0→1 滚过 scroll 像素） */
export const PhoneShot: React.FC<{src: string; x: number; y: number; w: number; h: number; imgH: number; p: number; scroll?: number; style?: React.CSSProperties}> = ({src, x, y, w, h, imgH, p, scroll, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 34, border: `3px solid ${C.sv}`, background: '#050607', boxShadow: '0 30px 54px #000', ...style}}>
    <div style={{position: 'absolute', left: 9, top: 9, width: w - 24, height: h - 24, borderRadius: 24, overflow: 'hidden', background: '#000'}}>
      <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: -Math.round((scroll ?? Math.max(0, imgH - (h - 24))) * clamp01(p)), width: w - 24, height: imgH}} />
    </div>
    <i style={{position: 'absolute', left: w / 2 - 34, top: 16, width: 62, height: 16, borderRadius: 8, background: '#050607'}} />
  </div>
);

/** 宝石圆 + 勾 */
export const Tick: React.FC<{x: number; y: number; s?: number; style?: React.CSSProperties}> = ({x, y, s = 56, style}) => (
  <div className="gem" style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s / 2, ...style}}>
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="#2a1300" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" style={{position: 'absolute', left: 0, top: 0, zIndex: 2}}><path d="M6.5 12.5 10.5 16.5 17.5 8" /></svg>
  </div>
);
