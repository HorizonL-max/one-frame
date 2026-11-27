// 发布会白卡 · 常驻层：品牌标、章节标、人物卡、像素小人卡、字幕条、开场作品墙。
// 这几样全片位置不变（KeynoteFilm 已经接好），每期只换数据。位置和大小都是参数，默认值是 4:3（1440×1080）的版面。
import React from 'react';
import {Img, OffthreadVideo} from 'remotion';
import type {Cue} from '../core/base';
import {useVary} from '../core/base';
import {BRAND} from './brand';
import {EASE, F, R, abs, clamp01, mix, pop, rs, sc, sp, useT} from './motion';
import {Pixel} from './parts';
import {C, FONT, SH, SH_S} from './theme';

/* ───────────── 版面常量（4:3 1440×1080） ───────────── */
/** 舞台区：出镜版 x 40–1068；不出镜版舞台加宽到 x 40–1400。卡片都摆在这里面 */
export const STAGE = {l: 40, r: 1068, rWide: 1400, t: 120, b: 900};
/** 人物卡默认位置：右侧一张窄竖卡 */
export const HOST = {x: 1104, y: 128, w: 296, h: 526};
export type Box = {x: number; y: number; w: number; h: number};

/** 右上角品牌标：全程钉住（第 0 帧就在）；白底衬底，压在深色录屏上也看得见。字和图形在 brand.ts */
export const Logo: React.FC<{x?: number; y?: number; size?: number}> = ({x = 1098, y = 34, size = 30}) => (
  <div style={{...abs(x, y), display: 'flex', alignItems: 'center', gap: 12, padding: '6px 14px 6px 12px', borderRadius: 16, background: 'rgba(255,255,255,0.92)'}}>
    <div style={{width: R(size * 1.53), height: R(size * 1.53), borderRadius: R(size * 0.43), background: C.p, display: 'grid', placeItems: 'center', boxShadow: SH_S}}>
      <svg width={size} height={size} viewBox="0 0 30 30">
        <path d={BRAND.glyph} fill="#fff" />
      </svg>
    </div>
    <div style={{fontFamily: FONT.body, fontSize: size, fontWeight: 700, color: C.ink, letterSpacing: 0.5}}>
      {BRAND.name[0]}
      <span style={{color: C.p}}>{BRAND.name[1]}</span>
    </div>
  </div>
);

/**
 * 左上角章节标：换章只靠它（旧标上推淡出、新标从下推入），章节之间不加别的转场、不黑场。
 * marks：at 换章时刻、n 编号、text 章节字（用口播原话）。
 */
export type ChapterMark = {at: number; n: string; text: string};
export const Chapter: React.FC<{marks: ChapterMark[]; end?: number; x?: number; y?: number; travel?: number; line?: number; swapDur?: number}> = ({marks, end = 9999, x = 40, y = 42, travel = 22, line = 90, swapDur = 0.3}) => {
  const t = useT();
  return (
    <>
      {marks.map((m, i) => {
        const next = marks[i + 1]?.at ?? end;
        if (t < m.at || t > next + swapDur + 0.1) return null;
        const pIn = sp(t, m.at, 18, 210);
        const pOut = rs(t, next, swapDur, EASE.swift);
        const ty = R((1 - Math.min(1, pIn)) * travel - pOut * travel);
        return (
          <div key={i} style={{...abs(x, y), display: 'flex', alignItems: 'center', gap: 14, opacity: clamp01(pIn * 1.5) * (1 - pOut), transform: ty ? `translateY(${ty}px)` : undefined}}>
            <div style={{fontFamily: FONT.num, fontSize: 24, color: '#fff', background: C.p, borderRadius: 10, padding: '7px 11px', lineHeight: 1}}>{m.n}</div>
            <div style={{fontFamily: FONT.body, fontSize: 27, fontWeight: 700, color: C.ink}}>{m.text}</div>
            <div style={{width: R((1 - pOut) * line * rs(t, m.at + 0.1, 0.5)), height: 3, borderRadius: 3, background: C.pM}} />
          </div>
        );
      })}
    </>
  );
};

/**
 * 人物卡：固定在右侧一张圆角竖卡里，全片不换位、不缩放（这套风格的规矩；要挪就改 box）。
 * src = 人物视频（和人声同一条时间轴，kit 粗剪出的 host.mp4 直接用，竖拍或方形都行）；不给 = 代码画的占位人物，看版式用。
 * 构图：face 是源片里脸心的位置比例 [x, y]（每期量一次），faceAt 是脸心落在卡里多高（0.4 = 偏上四成），zoom 再放大多少。
 */
export const Host: React.FC<{
  at: number;
  src?: string | null;
  box?: Box;
  face?: [number, number];
  faceAt?: number;
  zoom?: number;
  srcW?: number; // 源片宽高，只用来算比例
  srcH?: number;
  slide?: number; // 入场从右边滑进来多远
  pad?: number; // 白边
  r?: number;
}> = ({at, src = null, box = HOST, face = [0.5, 0.42], faceAt = 0.4, zoom = 1.12, srcW = 1440, srcH = 2560, slide = 160, pad = 8, r = 30}) => {
  const t = useT();
  if (t < at) return null;
  const p = sp(t, at, 17, 170);
  const iw = box.w - 2 * pad, ih = box.h - 2 * pad;
  const s = Math.max(iw / srcW, ih / srcH) * zoom; // 先铺满卡，再放大 zoom 倍
  const vw = srcW * s, vh = srcH * s;
  const left = Math.min(0, Math.max(iw - vw, iw / 2 - face[0] * vw));
  const top = Math.min(0, Math.max(ih - vh, ih * faceAt - face[1] * vh));
  return (
    <div style={{...abs(box.x, box.y, box.w, box.h), borderRadius: r, background: C.bg, boxShadow: SH, padding: pad, boxSizing: 'border-box', opacity: clamp01(p * 1.4), transform: `translateX(${R((1 - Math.min(1, p)) * slide)}px)`}}>
      <div style={{position: 'relative', width: iw, height: ih, borderRadius: r - 7, overflow: 'hidden', background: '#222'}}>
        {src ? <OffthreadVideo src={src} muted style={{position: 'absolute', left: R(left), top: R(top), width: R(vw), height: R(vh), maxWidth: 'none'}} /> : <HostPlaceholder w={iw} h={ih} />}
      </div>
    </div>
  );
};
/** 占位人物：灰背景 + 头肩剪影，轻微起伏（只是让版式看得出有个人在讲） */
const HostPlaceholder: React.FC<{w: number; h: number}> = ({w, h}) => {
  const t = useT();
  const breathe = R(Math.sin(t * 2.2) * 2);
  return (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #5E6472 0%, #3B404B 100%)'}}>
      <div style={{...abs(w / 2 - 70, h * 0.24 + breathe, 140, 170), borderRadius: '50%', background: '#C9A58A'}} />
      <div style={{...abs(w / 2 - 74, h * 0.24 - 14 + breathe, 148, 70), borderRadius: '70px 70px 20px 20px', background: '#2A2A30'}} />
      <div style={{...abs(w / 2 - 130, h * 0.24 + 190 + breathe, 260, h), borderRadius: '110px 110px 0 0', background: '#E8E4DC'}} />
      <div style={{...abs(14, h - 40), fontFamily: FONT.body, fontSize: 18, fontWeight: 700, color: 'rgba(255,255,255,0.7)'}}>占位人物</div>
    </div>
  );
};

/**
 * 常驻像素小人：口播到点冒气泡（✓ 绿 / ✕ 红 / ! 红），全片 10 次以内。
 * dock='host'（出镜版）：站在人物卡下面的卡里；dock='subs'（不出镜版）：字幕条右边 138×138 小卡。box 给了就用 box。
 * away = [起, 止]：小人跳进主舞台演戏的时段，常驻卡整张让出来（同屏不能有两个小人）；hops：轻跳一下的时刻；end：退场时刻。
 * 眨眼间隔不给时由片子种子在 2.6–3.6 秒里取。
 */
export const MASCOT_HOST: Box = {x: HOST.x, y: HOST.y + HOST.h + 26, w: HOST.w, h: 268};
export const MASCOT_SUBS: Box = {x: 1262, y: 920, w: 138, h: 138};
export type Bubble = {at: number; out: number; ok: boolean; ch: string};
export const Mascot: React.FC<{at: number; bubbles?: Bubble[]; dock?: 'host' | 'subs'; box?: Box; away?: [number, number][]; hops?: number[]; end?: number; blinkEvery?: number; bob?: number; rise?: number}> = ({at, bubbles = [], dock = 'host', box: boxP, away = [], hops = [], end = 9999, blinkEvery, bob: bobAmp = 3, rise = 60}) => {
  const t = useT();
  const v = useVary('Mascot');
  const every = blinkEvery ?? v.range('blink', 2.6, 3.6, 3.1);
  if (t < at || t > end + 0.4) return null;
  const big = dock === 'host';
  const box = boxP ?? (big ? MASCOT_HOST : MASCOT_SUBS);
  const p = sp(t, at, 16, 190);
  const pe = rs(t, end, 0.3, EASE.inQ);
  const aw = Math.max(0, ...away.map(([x, y]) => rs(t, x - 0.1, 0.25) * (1 - rs(t, y, 0.3))));
  const hop = hops.reduce((m, h) => {
    const x = (t - h) / F(6);
    return x > 0 && x < 1 ? Math.max(m, Math.sin(Math.PI * x)) : m;
  }, 0);
  const bob = big ? R(Math.sin(t * 4) * (bobAmp / 2)) * 2 : 0;
  const op = clamp01(p * 1.5) * (1 - aw) * (1 - pe);
  if (op <= 0) return null;
  const px = big ? 10 : 6;
  const bub = big ? {x: box.w - 100, y: 18, s: 64, f: 40, r: 20} : {x: box.w - 38, y: -14, s: 48, f: 30, r: 15};
  return (
    <div style={{...abs(box.x, box.y, box.w, box.h), borderRadius: big ? 30 : 26, background: C.bg, boxShadow: big ? SH : SH_S, opacity: op, transform: `translateY(${R((1 - Math.min(1, p)) * rise + aw * 30)}px)`}}>
      <div style={{position: 'absolute', left: R((box.w - 12 * px) / 2), top: (big ? 34 : 16) + bob - R(hop * 4)}}>
        <Pixel px={px} blink={t % every < 0.12} />
      </div>
      {bubbles.map((b, i) =>
        t > b.at && t < b.out ? (
          <div key={i} style={{...abs(bub.x, bub.y, bub.s, bub.s), borderRadius: bub.r, background: b.ok ? C.green : C.red, color: '#fff', display: 'grid', placeItems: 'center', fontFamily: FONT.num, fontSize: bub.f, transform: `scale(${sc(pop(t, b.at, 1.3) * (1 - rs(t, b.out - 0.15, 0.15, EASE.inQ)))})`, boxShadow: SH_S}}>
            {b.ch}
          </div>
        ) : null,
      )}
      {big && <div style={{position: 'absolute', left: 60, right: 60, bottom: 20, height: 10, borderRadius: 99, background: C.well}} />}
    </div>
  );
};

/**
 * 字幕：舞台区下方一条白卡，一句一条，关键词（hi）品牌色，不带标点。固定在底部。
 * 出镜版 x 40 宽 1028（不压人物卡）；不出镜版宽 1200。一句超过约 24 个字 42px 放不下，拆句。
 */
export const Subs: React.FC<{cues: Cue[]; hi?: string[]; x?: number; y?: number; w?: number; size?: number; inDur?: number; rise?: number}> = ({cues, hi = [], x = 40, y = 948, w = 1028, size = 42, inDur = F(5), rise = 8}) => {
  const t = useT();
  const cur = cues.find((l) => t >= l.from && t < l.to);
  if (!cur) return null;
  const esc = (h: string) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = hi.length ? cur.text.split(new RegExp(`(${[...hi].sort((a, b) => b.length - a.length).map(esc).join('|')})`, 'g')) : [cur.text];
  const q = rs(t, cur.from, inDur, EASE.out);
  const ty = R((1 - q) * rise);
  return (
    <div style={{...abs(x, y, w), display: 'flex', justifyContent: 'center'}}>
      <div style={{padding: '12px 30px', borderRadius: 20, background: C.bg, boxShadow: SH_S, fontFamily: FONT.body, fontSize: size, fontWeight: 700, color: C.ink, opacity: q, transform: ty ? `translateY(${ty}px)` : undefined, whiteSpace: 'nowrap', lineHeight: 1.2}}>
        {parts.map((s, i) => (hi.includes(s) ? <span key={i} style={{color: C.p}}>{s}</span> : <span key={i}>{s}</span>))}
      </div>
    </div>
  );
};

/**
 * 开场作品墙：5×3 共 15 格，往期成片截帧飞入拼墙，out 时从中心向外散掉（约 1.5 秒，开场问句说完就散）。
 * imgs = 截帧图地址（staticFile 过的），不够就循环用；空数组画占位格。mascotCell 那格放像素小人，brandCell 那格放账号名。
 * 飞入方向不给 spin 时由片子种子定（每条片子散开的样子不一样）。
 */
export const Wall: React.FC<{
  imgs?: string[];
  out: number;
  at?: number;
  brand?: string;
  x?: number; // 整面墙左上角
  y?: number;
  cols?: number;
  rows?: number;
  cellW?: number;
  cellH?: number;
  gap?: number;
  mascotCell?: number;
  brandCell?: number;
  stagger?: number; // 每格晚多久
  fly?: number; // 从多远飞进来
  flyDur?: number;
  spin?: number; // 飞入方向整体转多少（弧度）
  scatterDur?: number; // 散掉用几秒
}> = ({imgs = [], out, at = 0.08, brand = BRAND.wall, x = 90, y = 254, cols = 5, rows = 3, cellW = 236, cellH = 177, gap = 20, mascotCell = 7, brandCell = 13, stagger = 0.045, fly = 900, flyDur = 0.5, spin: spinP, scatterDur = 0.32}) => {
  const t = useT();
  const v = useVary('Wall');
  const spin = spinP ?? v.range('spin', 0, Math.PI * 2, 0);
  const n = cols * rows;
  const base = [7, 2, 11, 5, 9, 0, 13, 4, 14, 1, 8, 12, 3, 10, 6];
  const order = (i: number) => (n === 15 ? base[i] : (i * 7 + 3) % n);
  let k = 0;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        const cx = x + col * (cellW + gap), cy = y + row * (cellH + gap);
        const a = at + order(i) * stagger;
        const p = rs(t, a, flyDur, EASE.heavyOut); // 不用弹簧：十几格同时回弹会整面墙 1px 来回抖
        const ang = (((((Math.sin((i + 3) * 127.1 + 311.7) * 43758.5453) % 1) + 1) % 1) * Math.PI * 2) + spin;
        const q = rs(t, out + Math.hypot(col - (cols - 1) / 2, row - (rows - 1) / 2) * 0.05, scatterDur, EASE.exit);
        const idx = k;
        const special = i === mascotCell || i === brandCell;
        if (!special) k += 1;
        if (t < a || q >= 1) return null;
        const content =
          i === mascotCell ? (
            <div style={{width: '100%', height: '100%', background: C.p, display: 'grid', placeItems: 'center'}}>
              <Pixel px={R(cellH / 22)} />
            </div>
          ) : i === brandCell ? (
            <div style={{width: '100%', height: '100%', background: C.pL, display: 'grid', placeItems: 'center', fontFamily: FONT.body, fontSize: 30, fontWeight: 700, color: C.p}}>{brand}</div>
          ) : imgs.length ? (
            <Img src={imgs[idx % imgs.length]} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          ) : (
            <WallPlaceholder n={idx + 1} w={cellW} h={cellH} />
          );
        // 每格底部一条播放进度线一直在走：拼好以后墙也不是静止的
        const prog = special ? 0 : R(cellW * clamp01((t - a - flyDur) * 0.4 + (i % cols) * 0.08));
        const tx = Math.cos(ang) * fly * (1 - p), ty = Math.sin(ang) * fly * (1 - p) - q * 60;
        return (
          <div key={i} style={{...abs(cx, cy, cellW, cellH), borderRadius: 18, overflow: 'hidden', boxShadow: SH_S, background: C.bg, opacity: clamp01(p * 2) * (1 - q), transform: `translate(${R(tx)}px, ${R(ty)}px) rotate(${(Math.sin(i * 9.7) * 15 * (1 - p)).toFixed(2)}deg) scale(${sc(mix(0.7, 1, p) * mix(1, 0.6, q))})`}}>
            {content}
            {prog > 0 && <div style={{...abs(0, cellH - 5, prog, 5), background: C.p, opacity: 0.85}} />}
          </div>
        );
      })}
    </>
  );
};
const WALL_TINTS = ['#E9E6FF', '#E3F1FF', '#FFEFE3', '#E5F7EC', '#F4E8FF', '#FFF6D9'];
const WallPlaceholder: React.FC<{n: number; w: number; h: number}> = ({n, w, h}) => (
  <div style={{width: '100%', height: '100%', background: WALL_TINTS[n % WALL_TINTS.length], position: 'relative'}}>
    <div style={{...abs(w / 2 - 30, h / 2 - 30, 60, 60), borderRadius: 999, background: 'rgba(21,21,28,0.12)', display: 'grid', placeItems: 'center'}}>
      <svg width={26} height={26} viewBox="0 0 26 26">
        <path d="M8 5l14 8-14 8z" fill="rgba(21,21,28,0.45)" />
      </svg>
    </div>
    <div style={{...abs(14, h - 37), fontFamily: FONT.num, fontSize: 20, color: 'rgba(21,21,28,0.4)'}}>#{String(n).padStart(2, '0')}</div>
  </div>
);
