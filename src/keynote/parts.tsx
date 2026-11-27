// 发布会白卡 · 主体件：悬浮卡、结论标签、胶囊、定宽数字、进度条、手机样机、窗口卡、终端、图标、像素小人。
// 时间参数的单位都是秒：at = 入场，out = 退场。运动相关的量都是带默认值的参数，不传就是已验收的效果。
import React from 'react';
import {useVary} from '../core/base';
import {BRAND} from './brand';
import {EASE, R, abs, clamp01, mix, pop, rs, sc, sp, useT} from './motion';
import {C, FONT, SH, SH_S} from './theme';

/**
 * 悬浮卡：白底圆角 + 柔投影。入场 = 从下方（或左右）弹起 + 0.94 → 1，退场缩一点往下淡出。
 * 两张卡交接要错开 0.15 秒以上，同时一出一进会糊成一片。
 */
export const Card: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  out?: number;
  r?: number; // 圆角
  pad?: number;
  from?: 'up' | 'left' | 'right'; // 从哪边进
  bg?: string; // 'transparent' + shadow='none' = 只借入场退场（包终端卡）
  shadow?: string;
  rise?: number; // 从下方进时走多远
  side?: number; // 从左右进时走多远
  fromScale?: number; // 入场起始大小
  damping?: number; // 入场弹簧：阻尼、刚度
  stiffness?: number;
  outDur?: number; // 退场用几秒
  outScale?: number; // 退场缩到多少
  outDrop?: number; // 退场往下掉多少
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({x, y, w, h, at, out = 999, r = 28, pad = 0, from = 'up', bg = C.bg, shadow = SH, rise = 40, side = 120, fromScale = 0.94, damping = 17, stiffness = 190, outDur = 0.28, outScale = 0.92, outDrop = 16, style, children}) => {
  const t = useT();
  const pIn = sp(t, at, damping, stiffness);
  const pOut = rs(t, out, outDur, EASE.inQ);
  if (t < at || pOut >= 1) return null;
  const pp = Math.min(1, pIn); // 位移、缩放不过冲：弹簧尾巴取整后会 1px 来回跳，回弹只留在透明度上
  const tx = from === 'left' ? -(1 - pp) * side : from === 'right' ? (1 - pp) * side : 0;
  const ty = from === 'up' ? (1 - pp) * rise : 0;
  const s = sc(mix(fromScale, 1, pp) * mix(1, outScale, pOut));
  return (
    <div style={{...abs(x, y, w, h), background: bg, borderRadius: r, boxShadow: shadow, padding: pad, boxSizing: 'border-box', opacity: clamp01(pIn * 1.6) * (1 - pOut), transform: `translate(${R(tx)}px, ${R(ty + pOut * outDrop)}px) scale(${s})`, ...style}}>
      {children}
    </div>
  );
};

/**
 * ✓ / ✗ 结论标签：pop 贴上，落在口播说到那个词的那一帧（时间用词锚 W）。文字只用口播原话。
 * mark=false 是纯色胶囊；fade 0–1 把它褪成灰（被推翻的结论）。
 * rot 歪多少度：不给时由片子种子在 2.5–5 度里取、左歪右歪也由种子定；没开随机是 -4。
 */
export const Verdict: React.FC<{
  x: number;
  y: number;
  at: number;
  ok: boolean;
  text?: string;
  size?: number;
  rot?: number;
  out?: number;
  mark?: boolean;
  fade?: number;
  amp?: number; // pop 的过冲幅度，1 = 标准
  outDur?: number;
}> = ({x, y, at, ok, text, size = 30, rot: rotP, out = 999, mark = true, fade = 0, amp = 1.4, outDur = 0.25}) => {
  const t = useT();
  const v = useVary('Verdict');
  const rot = rotP ?? (v.on ? v.range('rot', 2.5, 5, 4) * v.sign('dir', -1) : -4);
  if (t < at || t > out + outDur) return null;
  const s = sc(pop(t, at, amp) * (1 - rs(t, out, outDur, EASE.inQ)));
  const col = ok ? C.green : C.red;
  if (!mark)
    return (
      <div style={{...abs(x, y), padding: `${R(size * 0.3)}px ${R(size * 0.7)}px`, borderRadius: 999, background: fade > 0 ? `color-mix(in srgb, ${col} ${R((1 - fade) * 100)}%, ${C.mute})` : col, color: '#fff', fontFamily: FONT.body, fontSize: size, fontWeight: 700, lineHeight: 1.1, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 50%', whiteSpace: 'nowrap', boxShadow: SH_S}}>
        {text}
      </div>
    );
  const c2 = fade > 0 ? `color-mix(in srgb, ${col} ${R((1 - fade) * 100)}%, ${C.mute})` : col;
  return (
    <div style={{...abs(x, y), display: 'flex', alignItems: 'center', gap: R(size * 0.32), padding: `${R(size * 0.28)}px ${R(size * 0.6)}px ${R(size * 0.28)}px ${R(size * 0.3)}px`, background: C.bg, borderRadius: 999, boxShadow: SH_S, border: `3px solid ${c2}`, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: '20% 50%', whiteSpace: 'nowrap'}}>
      <div style={{width: R(size * 1.25), height: R(size * 1.25), borderRadius: 999, background: c2, color: '#fff', display: 'grid', placeItems: 'center', fontFamily: FONT.num, fontSize: R(size * 0.9), lineHeight: 1}}>{ok ? '✓' : '✕'}</div>
      {text && <div style={{fontFamily: FONT.body, fontSize: size, color: fade > 0.5 ? C.mute : C.ink, fontWeight: 700}}>{text}</div>}
    </div>
  );
};

/** 胶囊小标：「4× 倍速」角标、选手 / 套餐标。tone 五种；origin 是 pop 的锚点。倍速片一定要标 */
export const Pill: React.FC<{x: number; y: number; at: number; text: string; tone?: 'p' | 'ink' | 'soft' | 'white' | 'grey'; size?: number; out?: number; origin?: string; font?: 'num' | 'body'; amp?: number; outDur?: number}> = ({x, y, at, text, tone = 'p', size = 24, out = 999, origin = '0% 50%', font = 'body', amp = 1, outDur = 0.25}) => {
  const t = useT();
  if (t < at || t > out + outDur) return null;
  const s = sc(pop(t, at, amp) * (1 - rs(t, out, outDur, EASE.inQ)));
  const bg = tone === 'p' ? C.p : tone === 'ink' ? C.ink : tone === 'soft' ? C.pL : tone === 'grey' ? '#E4E4EC' : C.bg;
  const fg = tone === 'soft' ? C.pD : tone === 'white' || tone === 'grey' ? C.ink : '#fff';
  return <div style={{...abs(x, y), padding: `${R(size * 0.3)}px ${R(size * 0.7)}px`, borderRadius: 999, background: bg, color: fg, fontFamily: font === 'num' ? FONT.num : FONT.body, fontWeight: 700, fontSize: size, lineHeight: 1.1, transform: `scale(${s})`, transformOrigin: origin, whiteSpace: 'nowrap', boxShadow: tone === 'soft' || tone === 'grey' ? 'none' : SH_S}}>{text}</div>;
};

/**
 * 跳动的数字：每一位放进定宽格子。Poppins 没有等宽数字，数字一跳整串就左右挪，看着在抖。
 * 计数器、打分、价格这类会跳的数字都用它；静止的数字直接写字就行。
 */
export const Digits: React.FC<{text: string; cell?: number}> = ({text, cell = 0.64}) => (
  <>
    {[...text].map((ch, i) => (
      <span key={i} style={{display: 'inline-block', width: /[0-9]/.test(ch) ? `${cell}em` : undefined, textAlign: 'center'}}>{ch}</span>
    ))}
  </>
);

/**
 * 进度条：0 → v%，右端数字跟着跳。打分、对比用；主角用品牌色，陪衬用灰（col）。
 * dur 涨多久：超过约 0.65 秒数字原地换太久，看着像在闪，默认 0.6。
 */
export const Bar: React.FC<{
  x: number;
  y: number;
  w: number;
  at: number;
  v: number; // 涨到百分之几
  label?: string;
  dur?: number;
  col?: string;
  track?: string; // 槽的颜色
  h?: number;
  num?: boolean; // 显示数字
  unit?: string;
  labelW?: number; // >0 时标签在左边
  labelSize?: number;
  numW?: number; // 数字框宽（放得下最终数字 + 单位）
  numSize?: number;
  ease?: (x: number) => number;
}> = ({x, y, w, at, v, label = '', dur = 0.6, col = C.p, track = '#E9E9F0', h = 26, num = true, unit = '', labelW = 0, labelSize = 30, numW = 120, numSize = 40, ease = EASE.outC}) => {
  const t = useT();
  const cur = v * rs(t, at, dur, ease);
  if (t < at - 0.15) return null;
  return (
    <div style={{...abs(x, y, w), opacity: rs(t, at - 0.15, 0.2), display: 'flex', alignItems: 'center', gap: 18}}>
      {labelW > 0 && <div style={{width: labelW, fontFamily: FONT.body, fontSize: labelSize, color: C.ink, fontWeight: 700, textAlign: 'right'}}>{label}</div>}
      <div style={{flex: 1, height: h, borderRadius: 999, background: track, overflow: 'hidden'}}>
        <div style={{width: `${cur}%`, height: '100%', borderRadius: 999, background: col}} />
      </div>
      {/* 数字框定宽 + 逐位定宽：数字在跳时宽度不变，不然进度条会被挤得来回晃 */}
      {num && (
        <div style={{width: numW, flex: 'none', fontFamily: FONT.num, fontSize: numSize, color: col, lineHeight: 1, textAlign: 'right', whiteSpace: 'nowrap'}}>
          <Digits text={String(Math.round(cur))} />
          {unit}
        </div>
      )}
    </div>
  );
};

/** iPhone 样机（竖屏交付物）：children 画在屏幕里。本身不带定位和入场，放在一个 abs() 定位的 div 里用 */
export const Phone: React.FC<{w: number; ratio?: number; screen?: string; body?: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({w, ratio = 2.05, screen = '#000', body = '#1A1A1F', style, children}) => {
  const h = w * ratio;
  const bz = R(w * 0.045);
  return (
    <div style={{position: 'relative', width: R(w), height: R(h), borderRadius: R(w * 0.16), background: body, boxShadow: `${SH}, inset 0 0 0 2px #3A3A42`, padding: bz, boxSizing: 'border-box', ...style}}>
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: R(w * 0.125), background: screen, overflow: 'hidden'}}>
        {children}
        <div style={{...abs((w - 2 * bz) / 2 - w * 0.15, w * 0.035, w * 0.3, w * 0.085), borderRadius: 999, background: '#0A0A0C'}} />
      </div>
    </div>
  );
};

/** 横屏窗口卡（横屏交付物）：顶部三点栏（栏里不写字）+ 内容区。套在 Card 里用，Card 给白底和投影 */
export const WIN_BAR = 40;
export const WIN_PAD = 10;
export const Window: React.FC<{w: number; h: number; inner?: string; children?: React.ReactNode}> = ({w, h, inner = C.well, children}) => (
  <div style={{position: 'relative', width: R(w), height: R(h)}}>
    <div style={{height: WIN_BAR, display: 'flex', alignItems: 'center', gap: 9, paddingLeft: 18}}>
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
        <div key={c} style={{width: 13, height: 13, borderRadius: 99, background: c}} />
      ))}
    </div>
    <div style={{position: 'absolute', left: WIN_PAD, right: WIN_PAD, top: WIN_BAR, bottom: WIN_PAD, borderRadius: 18, overflow: 'hidden', background: inner}}>{children}</div>
  </div>
);

/**
 * 终端：黑框，一行行逐字打出。把缺点做成证据截图用（红字是证据），别嘴上带过。
 * 每行：t 开打的时刻、cps 每秒打几个字、col 整行颜色、spans 一行里从第几个字起换色。cursorFrom 之后光标闪。
 */
export type TLine = {t: number; text: string; col?: string; cps?: number; spans?: {from: number; col: string}[]};
export const Terminal: React.FC<{w: number; h: number; lines: TLine[]; title?: string; cursorFrom?: number; size?: number; cps?: number}> = ({w, h, lines, title = 'zsh — 80×24', cursorFrom, size = 30, cps = 40}) => {
  const t = useT();
  const typingAny = lines.some((l) => t >= l.t && Math.floor((t - l.t) * (l.cps ?? cps)) < [...l.text].length);
  const blink = cursorFrom !== undefined && t >= cursorFrom && !typingAny && Math.floor((t - cursorFrom) * 2) % 2 === 0;
  return (
    <div style={{width: w, height: h, borderRadius: 18, background: C.term, boxShadow: '0 30px 70px rgba(10,6,30,0.30)', overflow: 'hidden'}}>
      <div style={{height: 38, background: '#1C1C22', display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 16}}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <div key={c} style={{width: 12, height: 12, borderRadius: 99, background: c}} />
        ))}
        <div style={{flex: 1, textAlign: 'center', marginRight: 60, color: '#8B8B98', fontFamily: FONT.mono, fontSize: 16}}>{title}</div>
      </div>
      <div style={{padding: '22px 28px', fontFamily: FONT.mono, fontSize: size, lineHeight: 1.5}}>
        {lines.map((l, i) => {
          if (t < l.t) return null;
          const chars = [...l.text];
          const n = Math.floor((t - l.t) * (l.cps ?? cps));
          return (
            <div key={i} style={{color: l.col ?? '#D7D7E0', whiteSpace: 'pre'}}>
              {chars.slice(0, n).map((ch, k) => {
                const sp0 = (l.spans ?? []).filter((s) => k >= s.from).pop();
                return (
                  <span key={k} style={{color: sp0?.col}}>
                    {ch}
                  </span>
                );
              })}
              {n < chars.length && <span style={{background: '#D7D7E0'}}>&nbsp;</span>}
            </div>
          );
        })}
        {blink && <span style={{background: '#D7D7E0'}}>&nbsp;</span>}
      </div>
    </div>
  );
};

/** 流水线节点图标（只用图形，不配字）：0 查 / 1 写 / 2 录 / 3 图 / 4 码 / 5 云 / 6 ✓ */
export const Ico: React.FC<{k: number; c: string; s?: number; stroke?: number}> = ({k, c, s = 44, stroke = 3.2}) => {
  const st = {fill: 'none', stroke: c, strokeWidth: stroke, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const g = [
    <g key={0} {...st}><circle cx={19} cy={19} r={10} /><path d="M27 27l9 9" /></g>,
    <g key={1} {...st}><path d="M10 36l4-12L31 7l6 6-17 17z" /><path d="M27 11l6 6" /></g>,
    <g key={2} {...st}><rect x={16} y={6} width={12} height={20} rx={6} /><path d="M10 22a12 12 0 0024 0M22 34v5" /></g>,
    <g key={3} {...st}><rect x={7} y={9} width={30} height={26} rx={4} /><circle cx={16} cy={18} r={3} /><path d="M9 32l9-9 6 6 4-4 8 8" /></g>,
    <g key={4} {...st}><path d="M16 12L6 22l10 10M28 12l10 10-10 10M25 8l-6 28" /></g>,
    <g key={5} {...st}><path d="M13 32a8 8 0 01-1-16 11 11 0 0121-2 8 8 0 01-1 18z" /><path d="M22 20v10M18 26l4 4 4-4" /></g>,
    <g key={6} {...st}><circle cx={22} cy={22} r={15} /><path d="M15 22l5 5 9-10" /></g>,
  ][k % 7];
  return <svg width={s} height={s} viewBox="0 0 44 44">{g}</svg>;
};

/** 像素小人：格子和颜色在 brand.ts；head = 只画头（前 10 行，做小头像）；blink = 这一帧闭眼 */
export const Pixel: React.FC<{px?: number; blink?: boolean; head?: boolean}> = ({px = 10, blink = false, head = false}) => {
  const rows = head ? BRAND.pixel.slice(0, 10) : BRAND.pixel;
  const cols = Math.max(...rows.map((r) => r.length));
  return (
    <svg width={cols * px} height={rows.length * px} viewBox={`0 0 ${cols} ${rows.length}`} shapeRendering="crispEdges" style={{display: 'block', filter: 'drop-shadow(0 6px 10px rgba(32,22,72,0.18))'}}>
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) => {
          if (ch === '.' || !BRAND.pixelColors[ch]) return null;
          const c = blink && BRAND.pixelBlink.includes(ch) ? BRAND.pixelBlinkTo : BRAND.pixelColors[ch];
          return <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={c} />;
        }),
      )}
    </svg>
  );
};
