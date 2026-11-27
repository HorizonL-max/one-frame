// 第六批：从 F001《组件库》里收出来的镜头组件。时间参数一律是秒（片子时间），位置是画布像素。
import React from 'react';
import {AbsoluteFill, Img, random} from 'remotion';
import {Float, Rise, clamp01, inOutCubic, lerp, outCubic, ramp, spring, useCanvas, useSec} from './base';
import {Tag} from './components';
import {VideoThumb} from './components4';
import {C, F, Tone, surface} from './theme';

// =====================================================================
// 30. 发牌计数 DealCount
// =====================================================================
/**
 * 一堆卡快速闪过、摞成一摞（下面跟着报编号和名字），然后像发牌一样铺成一面，边铺边数，数到总数。
 * 用在「做了 N 条 / 拆了 N 个 / 攒了 N 个」这类句子。闪的那段放「……的组件」那句，铺开放「第一轮拆下来，有二十三个」。
 * 最后闪的那张在最上面、最先发出去，落在第一格。
 */
export const DealCount: React.FC<{
  images: string[]; // 每张卡的图，张数 = 总数
  names?: string[]; // 闪的时候下面报的名字，不给就不报
  flashAt: number; // 第一张出现
  flashEnd: number; // 最后一张出现（闪完）
  dealAt: number; // 开始铺开
  deal?: number; // 每隔多少秒发一张
  cols?: number; // 铺开后每排几张
  cellW?: number; // 铺开后的小卡宽
  gap?: number;
  gridTop?: number; // 铺开后第一排离顶部多远
  bigW?: number; // 闪的时候的大卡宽
  pileY?: number; // 那一摞的中心高度
  pileLiftY?: number; // 开始铺的时候，剩下那一摞往上让到多高（给下面的数字腾地方）
  pileLiftScale?: number;
  tilt?: number; // 摞起来时每张随机歪多少度（最大）
  label?: string; // 数字上面那行小字
  unit?: string; // 数字后面
  countTop?: number; // 数字那一块离顶部多远
  countSize?: number;
}> = ({images, names, flashAt, flashEnd, dealAt, deal = 0.06, cols = 6, cellW = 200, gap = 12, gridTop = 66, bigW = 860, pileY = 410, pileLiftY = 300, pileLiftScale = 0.84, tilt = 9, label = '第一轮拆下来', unit = '个组件', countTop = 592, countSize = 250}) => {
  const t = useSec();
  const {w} = useCanvas();
  const N = images.length;
  const BH = (bigW * 9) / 16;
  const CX = w / 2;
  const CH = (cellW * 9) / 16;
  const gridLeft = (w - (cols * cellW + (cols - 1) * gap)) / 2;
  const k = cellW / bigW;
  const per = (flashEnd - flashAt) / Math.max(1, N);
  const goAt = (slot: number) => dealAt + slot * deal;
  const cur = Math.max(0, Math.min(N - 1, Math.floor((t - flashAt) / per)));
  const count = Math.max(0, Math.min(N, Math.floor((t - dealAt - 0.14) / deal) + 1));
  const tDone = goAt(N - 1) + 0.14;
  const bump = Math.sin(Math.PI * clamp01((t - tDone) / 0.4));
  const chipOut = ramp(t, dealAt - 0.05, 0.2);
  const lift = spring(t - (dealAt - 0.12), 12, 0.86);
  const py = lerp(pileY, pileLiftY, lift);
  const pk = lerp(1, pileLiftScale, lift);
  return (
    <>
      {images.map((src, j) => {
        const showAt = flashAt + j * per;
        if (t < showAt) return null;
        const slot = N - 1 - j;
        const a = spring(t - showAt, 24, 0.8);
        const g = spring(t - goAt(slot), 12, 0.84);
        const row = Math.floor(slot / cols);
        const col = slot % cols;
        const inRow = Math.min(cols, N - row * cols);
        const rowPad = ((cols - inRow) * (cellW + gap)) / 2; // 最后一排不满，居中
        const sx = gridLeft + rowPad + col * (cellW + gap) + cellW / 2;
        const sy = gridTop + row * (CH + gap) + CH / 2;
        const rot = (random(`pile-r${j}`) - 0.5) * tilt;
        const ox = (random(`pile-x${j}`) - 0.5) * 40;
        const oy = (random(`pile-y${j}`) - 0.5) * 26;
        return (
          <div
            key={j}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: bigW,
              height: BH,
              boxSizing: 'border-box',
              borderRadius: 26,
              overflow: 'hidden',
              border: '4px solid rgba(255,255,255,0.2)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
              opacity: clamp01((t - showAt) / 0.05),
              transform: `translate(${lerp(CX + ox, sx, g) - bigW / 2}px, ${lerp(py + oy, sy, g) - BH / 2}px) rotate(${rot * (1 - g)}deg) scale(${lerp(lerp(1.14, 1, a) * pk, k, g)})`,
              zIndex: j,
            }}
          >
            <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
          </div>
        );
      })}
      {names && t >= flashAt && chipOut < 1 ? (
        <AbsoluteFill style={{alignItems: 'center', top: pileY + BH / 2 + 44, bottom: 'auto', height: 90, opacity: 1 - chipOut, zIndex: N + 10}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '12px 34px', borderRadius: 26, ...surface('dark', false)}}>
            <span style={{fontFamily: 'Menlo, monospace', fontSize: 40, color: C.lilac, fontVariantNumeric: 'tabular-nums'}}>{String(cur + 1).padStart(2, '0')}</span>
            <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 46, color: '#fff'}}>{names[cur]}</span>
          </div>
        </AbsoluteFill>
      ) : null}
      <Rise at={dealAt + 0.1} dy={30} style={{position: 'absolute', left: 0, right: 0, top: countTop, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: N + 10}}>
        {label ? <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 44, color: 'rgba(255,255,255,0.8)'}}>{label}</div> : null}
        <div style={{display: 'flex', alignItems: 'baseline', gap: 24, transform: `scale(${1 + bump * 0.07})`, transformOrigin: 'center 70%'}}>
          <span style={{fontFamily: F.display, fontSize: countSize, lineHeight: 1.08, color: C.lilac, fontVariantNumeric: 'tabular-nums'}}>{count}</span>
          <span style={{fontFamily: F.display, fontSize: countSize * 0.384, color: C.white}}>{unit}</span>
        </div>
      </Rise>
    </>
  );
};

// =====================================================================
// 31. 叠卡演示 StackCard + WordRail
// =====================================================================
/**
 * 几张大卡一张盖一张，每张演示一个点：左上角编号 + 标题，左下角紫色状态胶囊（跟着卡里的变化换字）。
 * 被下一张盖住（coverAt）以后压暗，只露一圈边，里面就不再画了，省渲染。
 * 用在「有四个方面」「分三步」这类并列句；底下配 WordRail，讲到哪个词哪个亮。
 * 卡里要放整屏尺寸做的东西（比如卡片墙），套一层 Mini 缩进来。
 */
export const StackCard: React.FC<{
  i: number; // 第几张（从 0 数），决定编号和叠放顺序
  at: number; // 盖上来的时刻
  coverAt?: number; // 被下一张盖住的时刻
  word: string; // 标题
  state?: React.ReactNode; // 左下角状态胶囊里的字
  from?: [number, number, number]; // 飞进来的起点：x 偏移、y 偏移、旋转角
  rest?: [number, number, number]; // 停下来的位置：x 偏移、y 偏移、旋转角（一点点歪，叠起来才看得出一摞）
  width?: number;
  left?: number;
  top?: number;
  radius?: number;
  corner?: React.ReactNode; // 右下角再放点东西（读数之类）
  children?: React.ReactNode;
}> = ({i, at, coverAt = 1e9, word, state, from = [230, 110, 7], rest = [0, 0, 0], width = 1240, left = 100, top = 86, radius = 30, corner, children}) => {
  const t = useSec();
  if (t < at) return null;
  const a = spring(t - at, 12, 0.82);
  const cov = ramp(t, coverAt, 0.3);
  const live = t < coverAt + 0.45;
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height: (width * 9) / 16,
        borderRadius: radius,
        overflow: 'hidden',
        isolation: 'isolate',
        background: C.darkCard2,
        boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
        opacity: clamp01((t - at) / 0.1),
        transform: `translate(${lerp(from[0], rest[0], a)}px, ${lerp(from[1], rest[1], a)}px) rotate(${lerp(from[2], rest[2], a)}deg) scale(${lerp(1.05, 1, a)})`,
        filter: cov > 0 ? `brightness(${lerp(1, 0.5, cov)})` : undefined,
        zIndex: i,
      }}
    >
      {live ? children : null}
      {live ? (
        <>
          <div style={{position: 'absolute', left: 30, top: 28, display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(10,10,14,0.82)', borderRadius: 26, padding: '8px 32px 12px 24px'}}>
            <span style={{fontFamily: 'Menlo, monospace', fontSize: 30, color: C.lilac}}>{String(i + 1).padStart(2, '0')}</span>
            <span style={{fontFamily: F.display, fontSize: 78, lineHeight: 1.1, color: '#fff'}}>{word}</span>
          </div>
          {state ? <div style={{position: 'absolute', left: 30, bottom: 28, display: 'flex', alignItems: 'center', gap: 14, background: C.lilac, borderRadius: 22, padding: '10px 28px', fontFamily: F.body, fontWeight: 900, fontSize: 42, color: C.ink, whiteSpace: 'pre'}}>{state}</div> : null}
          {corner ? <div style={{position: 'absolute', right: 30, bottom: 28}}>{corner}</div> : null}
        </>
      ) : null}
      <div style={{position: 'absolute', inset: 0, borderRadius: radius, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.16)'}} />
    </div>
  );
};

/** 把按整屏尺寸（designW × designH）做的东西等比缩进一个 width 宽的框里 */
export const Mini: React.FC<{width: number; designW?: number; designH?: number; children: React.ReactNode}> = ({width, designW = 1440, designH = 810, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: designW, height: designH, transform: `scale(${width / designW})`, transformOrigin: 'left top'}}>{children}</div>
);

/** 一排词，讲到哪个哪个亮（下面一道紫线），讲过的半亮，没讲到的很淡 */
export const WordRail: React.FC<{words: string[]; at: number[]; top?: number; size?: number; gap?: number; tone?: Tone}> = ({words, at, top = 818, size = 58, gap = 96, tone = 'dark'}) => {
  const t = useSec();
  const cur = at.filter((x) => t >= x).length - 1;
  const base = tone === 'dark' ? C.white : C.ink;
  const hi = tone === 'dark' ? C.lilac : C.violet;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', gap}}>
      {words.map((w, i) => {
        const on = ramp(t, at[i], 0.25);
        return (
          <div key={w} style={{position: 'relative', fontFamily: F.display, fontSize: size, color: i === cur ? hi : base, opacity: lerp(0.22, i === cur ? 1 : 0.7, on)}}>
            {w}
            <div style={{position: 'absolute', left: 0, bottom: -6, height: 5, borderRadius: 3, width: `${(i === cur ? on : 0) * 100}%`, background: hi}} />
          </div>
        );
      })}
    </div>
  );
};

/**
 * 刹车时钟：给 CardWall 的 clock 用。前一段以 fast 倍速走，到 brakeAt 起用 dur 秒减速到 slow 倍速（快停下）。
 * u = 从开始算起过了几秒；返回墙「累计走过的秒数」。speedAt 返回当下的倍速，用来显示读数。
 */
export const brakeClock = (u: number, {fast = 64, slow = 0.12, brakeAt, dur = 0.08, base = 20}: {fast?: number; slow?: number; brakeAt: number; dur?: number; base?: number}) => {
  u = Math.max(0, u);
  if (u <= brakeAt) return base + fast * u;
  const b = Math.min(u - brakeAt, dur);
  return base + fast * brakeAt + fast * b - ((fast - slow) * b * b) / (2 * dur) + slow * Math.max(0, u - brakeAt - dur);
};
export const brakeSpeed = (u: number, {fast = 64, slow = 0.12, brakeAt, dur = 0.08}: {fast?: number; slow?: number; brakeAt: number; dur?: number}) => lerp(fast, slow, clamp01((u - brakeAt) / dur));

// =====================================================================
// 32. 换色扫过 RecolorWipe
// =====================================================================
/**
 * 盖在一块画面上，一道斜线扫过去，真的把配色换掉。可以连着换几次，后一次从前一次的颜色上扫过去。
 * mode：screen（滤色）把黑的地方染成这个颜色、白的不动 → 「黑白」变「紫白」；
 *       multiply（正片叠底）把白的地方染成这个颜色、黑的不动 → 「黑白」变「黑金」。
 * 放在要换色的那块画面同一个容器里（容器要 overflow: hidden）。
 */
export const RecolorWipe: React.FC<{
  stages: {at: number; color: string; mode: 'screen' | 'multiply' | 'color' | 'overlay'}[];
  dur?: number; // 一次扫多久
  slant?: number; // 斜线上下错开多少（百分比）
}> = ({stages, dur = 0.34, slant = 12}) => {
  const t = useSec();
  const x = (s: number) => lerp(-22, 122, ramp(t, s, dur, inOutCubic));
  return (
    <>
      {stages.map((s, i) => {
        const xi = x(s.at);
        const xn = i + 1 < stages.length ? x(stages[i + 1].at) : -30;
        if (xi <= -22) return null;
        return <AbsoluteFill key={i} style={{background: s.color, mixBlendMode: s.mode, clipPath: `polygon(${xn + slant}% 0, ${xi + slant}% 0, ${xi}% 100%, ${xn}% 100%)`}} />;
      })}
    </>
  );
};

// =====================================================================
// 33. 速度表 SpeedGauge + CostCard + LibraryBin
// =====================================================================
/** 速度表上某个值（0–1）对应的角度和点，给要在表盘旁边连线的地方用 */
export const gaugeAngle = (v: number, a0 = 150, sweep = 240) => a0 + sweep * clamp01(v);
export const gaugePoint = (cx: number, cy: number, angleDeg: number, r: number): [number, number] => [cx + r * Math.cos((angleDeg * Math.PI) / 180), cy + r * Math.sin((angleDeg * Math.PI) / 180)];

/**
 * 一块速度表：表盘、刻度、指针，下面一个读数。value 是指针位置（0–1，片子里自己按时间算，可以先挪一点再猛地拉满）。
 * lit 从 0 到 1 时表盘和指针变亮紫、带光，表示「到了」。读数一般写成和题目有关的数（每天能出几条）。
 * 用在「提效、变快、翻倍」。左右可以配 CostCard（没用的办法，打叉）和 LibraryBin（有用的办法，攒满后送光过来）。
 */
export const SpeedGauge: React.FC<{
  cx: number;
  cy: number;
  value: number;
  lit?: number;
  r?: number;
  thick?: number; // 弧线粗细
  a0?: number; // 起始角（度，0 = 正右，顺时针）
  sweep?: number; // 一共扫多少度
  ticks?: number; // 刻度数
  at?: number; // 整块浮上来的时刻
  label?: string; // 读数上面一行小字
  readout?: React.ReactNode; // 读数大字
  unit?: string;
  pop?: number; // 读数跳一下的时刻（一般 = 拉满那一刻）
  children?: React.ReactNode; // 画在同一层 svg 里的东西（连线等），坐标是画布坐标
}> = ({cx, cy, value, lit = 0, r = 270, thick = 28, a0 = 150, sweep = 240, ticks = 13, at = 0, label, readout, unit, pop, children}) => {
  const t = useSec();
  const {w, h} = useCanvas();
  const len = (r * sweep * Math.PI) / 180;
  const [sx, sy] = gaugePoint(cx, cy, a0, r);
  const [ex, ey] = gaugePoint(cx, cy, a0 + sweep, r);
  const d = `M ${sx} ${sy} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${ex} ${ey}`;
  const [nx, ny] = gaugePoint(cx, cy, gaugeAngle(value, a0, sweep), r - 74);
  const bump = pop === undefined ? 0 : Math.sin(Math.PI * clamp01((t - pop) / 0.45));
  return (
    <Rise at={at} dy={30} from={0.92} style={{position: 'absolute', left: 0, top: 0, width: w, height: h}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={d} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth={thick} strokeLinecap="round" />
        <path d={d} fill="none" stroke="rgba(201,184,246,0.5)" strokeWidth={thick} strokeLinecap="round" strokeDasharray={`${len * clamp01(value)} ${len * 2}`} />
        <path d={d} fill="none" stroke={C.lilac} strokeWidth={thick} strokeLinecap="round" strokeDasharray={`${len * clamp01(value)} ${len * 2}`} style={{opacity: lit, filter: 'drop-shadow(0 0 18px rgba(201,184,246,0.7))'}} />
        {Array.from({length: ticks}).map((_, i) => {
          const a = a0 + (sweep * i) / (ticks - 1);
          const major = i % 3 === 0;
          const [x1, y1] = gaugePoint(cx, cy, a, r - 46);
          const [x2, y2] = gaugePoint(cx, cy, a, r - (major ? 80 : 62));
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={`rgba(255,255,255,${major ? 0.55 : 0.28})`} strokeWidth={major ? 5 : 3} strokeLinecap="round" />;
        })}
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={lit > 0.5 ? C.lilac : '#fff'} strokeWidth={10} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={22} fill="#fff" />
        <circle cx={cx} cy={cy} r={9} fill={C.dark} />
        {children}
      </svg>
      {readout !== undefined ? (
        <div style={{position: 'absolute', left: cx - 220, top: cy + 62, width: 440, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          {label ? <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 34, color: 'rgba(255,255,255,0.6)'}}>{label}</div> : null}
          <div style={{display: 'flex', alignItems: 'baseline', gap: 12, transform: `scale(${1 + 0.08 * bump})`}}>
            <span style={{fontFamily: F.display, fontSize: 132, lineHeight: 1.05, color: lit > 0.5 ? C.lilac : C.white, fontVariantNumeric: 'tabular-nums'}}>{readout}</span>
            {unit ? <span style={{fontFamily: F.display, fontSize: 48, color: C.white}}>{unit}</span> : null}
          </div>
        </div>
      ) : null}
    </Rise>
  );
};

/**
 * 一张「花钱的办法」卡：从一侧滑进来，价格往上涨，到 xAt 盖一个红叉、整张变灰。
 * 用在「不是换更贵的 XX」「不是多买几个会员」这类被否定的办法。位置用 style 摆（position / left / top）。
 */
export const CostCard: React.FC<{
  title: string;
  from: number;
  to: number;
  at: number; // 滑进来
  countAt?: number; // 价格开始涨
  countDur?: number;
  xAt?: number; // 打叉
  prefix?: string;
  suffix?: string;
  note?: string; // 最下面一行小字
  width?: number;
  height?: number;
  slideFrom?: number; // 从左边多远滑进来（负数 = 从左边，正数 = 从右边）
  style?: React.CSSProperties;
}> = ({title, from, to, at, countAt, countDur = 0.5, xAt, prefix = '$', suffix = '/月', note, width = 306, height = 220, slideFrom = -420, style}) => {
  const t = useSec();
  if (t < at) return null;
  const a = spring(t - at, 12, 0.8);
  const v = Math.round(lerp(from, to, ramp(t, countAt ?? at + 0.3, countDur, outCubic)));
  const xA = xAt === undefined ? 0 : spring(t - xAt, 16, 0.5);
  const dim = xAt === undefined ? 0 : ramp(t, xAt + 0.15, 0.3);
  return (
    <div style={{position: 'absolute', width, height, ...style}}>
      <div style={{width, height, borderRadius: 26, padding: '24px 28px', boxSizing: 'border-box', ...surface('dark', false), opacity: clamp01(a * 2) * lerp(1, 0.42, dim), transform: `translateX(${(1 - a) * slideFrom}px)`, filter: dim > 0 ? `grayscale(${dim})` : undefined}}>
        <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 32, color: 'rgba(255,255,255,0.7)'}}>{title}</div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 14, whiteSpace: 'nowrap'}}>
          <span style={{fontFamily: F.display, fontSize: 80, lineHeight: 1, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>
            {prefix}
            {v}
          </span>
          <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 28, color: 'rgba(255,255,255,0.6)'}}>{suffix}</span>
        </div>
        {note ? <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 26, color: 'rgba(255,255,255,0.5)', marginTop: 12}}>{note}</div> : null}
      </div>
      {xAt !== undefined && t >= xAt ? (
        <div style={{position: 'absolute', right: -34, top: -40, width: 84, height: 84, borderRadius: 42, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(229,72,77,0.45)', transform: `scale(${xA}) rotate(${(1 - xA) * -40}deg)`}}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round">
            <path d="M6 6 L18 18 M18 6 L6 18" />
          </svg>
        </div>
      ) : null}
    </div>
  );
};

/**
 * 一个「库」盒子：图一张张从画面上方飞进格子里，右上角计数涨到 countTo。glow（0–1）让盒子亮一圈。
 * x / y 是盒子左上角在画布上的位置（飞进来的起点按它算，所以不用 style 摆）。
 */
export const LibraryBin: React.FC<{
  images: string[];
  x: number;
  y: number;
  at: number; // 盒子出现
  fillFrom: number; // 第一张飞进来
  fillTo: number; // 最后一张飞进来
  slots?: number; // 格子数（图不够会循环用）
  cols?: number;
  thumbW?: number;
  title?: string;
  countTo?: number; // 右上角数到多少（可以比格子多，表示「还有很多」）
  unit?: string;
  glow?: number;
  pick?: (i: number) => number; // 第 i 格用第几张图
}> = ({images, x, y, at, fillFrom, fillTo, slots = 12, cols = 3, thumbW = 96, title = '组件库', countTo, unit = '个', glow = 0, pick = (i) => i}) => {
  const t = useSec();
  const TH = (thumbW * 9) / 16;
  const G = 8;
  const pad = 13;
  const rows = Math.ceil(slots / cols);
  const boxW = pad * 2 + cols * thumbW + (cols - 1) * G;
  const boxH = 60 + rows * TH + (rows - 1) * G + 16;
  const step = (fillTo - fillFrom) / Math.max(1, slots - 1);
  const total = countTo ?? slots;
  const stored = Math.min(total, Math.max(0, Math.round((total * (t - fillFrom + step)) / (fillTo - fillFrom + step))));
  return (
    <>
      <Rise at={at} dy={30} style={{position: 'absolute', left: x, top: y}}>
        <div style={{width: boxW, height: boxH, borderRadius: 26, boxSizing: 'border-box', ...surface('dark', false), boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 ${40 * glow}px rgba(201,184,246,${0.5 * glow}), inset 0 0 0 ${glow > 0 ? 2 : 0}px rgba(201,184,246,${0.8 * glow})`}}>
          <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '14px 20px 0'}}>
            <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 32, color: '#fff'}}>{title}</span>
            <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 30, color: C.lilac, fontVariantNumeric: 'tabular-nums'}}>
              {stored} {unit}
            </span>
          </div>
        </div>
      </Rise>
      {Array.from({length: slots}).map((_, i) => {
        const ti = fillFrom + i * step;
        if (t < ti) return null;
        const p = spring(t - ti, 15, 0.8);
        const tx = x + pad + (i % cols) * (thumbW + G);
        const ty = y + 60 + Math.floor(i / cols) * (TH + G);
        const fx = tx + 160 + (i % cols) * 40;
        const fy = -140 - (i % 4) * 30;
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: 0, width: thumbW, height: TH, borderRadius: 8, overflow: 'hidden', boxShadow: '0 6px 16px rgba(0,0,0,0.5)', border: '2px solid rgba(255,255,255,0.18)', boxSizing: 'border-box', opacity: clamp01((t - ti) / 0.06), transform: `translate(${lerp(fx, tx, p)}px, ${lerp(fy, ty, p)}px) rotate(${(1 - p) * 24}deg) scale(${lerp(1.5, 1, p)})`}}>
            <Img src={images[pick(i) % images.length]} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
          </div>
        );
      })}
    </>
  );
};

// =====================================================================
// 34. 示意画面 MockFrame
// =====================================================================
/**
 * 自己画的视频画面示意，三种版式：0 大数字 + 曲线（深色金）、1 时间线（深色青）、2 白底步骤（米色橙）。
 * 提到「对标、别人的片子、某条视频」时用它代替真截图，画面里认不出原作者，也没有别人的字和 logo。
 * 铺满所在的容器。
 */
export const MockFrame: React.FC<{kind: 0 | 1 | 2; accent?: string}> = ({kind, accent}) => {
  const bar = (w: number, h: number, c: string) => <div style={{width: w, height: h, borderRadius: h / 2, background: c}} />;
  if (kind === 0) {
    const a = accent ?? '#E8C26A';
    return (
      <AbsoluteFill style={{background: 'linear-gradient(150deg, #2A2238, #15151B)', padding: '30px 34px', gap: 14}}>
        {bar(120, 12, 'rgba(255,255,255,0.25)')}
        <div style={{display: 'flex', alignItems: 'baseline', gap: 10}}>
          <span style={{fontFamily: F.display, fontSize: 92, lineHeight: 1, color: a}}>86</span>
          {bar(90, 18, 'rgba(255,255,255,0.7)')}
        </div>
        <svg width="320" height="70" viewBox="0 0 320 70" style={{position: 'absolute', right: 28, bottom: 30}}>
          <path d="M0 62 L60 50 L110 54 L170 30 L230 36 L320 6" fill="none" stroke={a} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </AbsoluteFill>
    );
  }
  if (kind === 1) {
    const a = accent ?? '#4FB6A5';
    return (
      <AbsoluteFill style={{background: '#101318', padding: '34px 30px', gap: 26}}>
        <div style={{fontFamily: F.display, fontSize: 70, lineHeight: 1, color: '#fff', textAlign: 'center'}}>09:30</div>
        <div style={{position: 'relative', height: 70}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 30, height: 4, background: 'rgba(255,255,255,0.18)'}} />
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{position: 'absolute', left: `${4 + i * 22}%`, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
              <div style={{width: 46, height: 22, borderRadius: 6, background: i === 2 ? a : 'rgba(255,255,255,0.16)'}} />
              <div style={{width: 12, height: 12, borderRadius: 6, background: i <= 2 ? a : 'rgba(255,255,255,0.3)'}} />
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  }
  const a = accent ?? '#D9663B';
  return (
    <AbsoluteFill style={{background: '#F6F3EE', padding: '28px 30px', flexDirection: 'row', gap: 22}}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 8}}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <div style={{width: 22, height: 22, borderRadius: 11, background: i === 1 ? a : 'rgba(20,20,23,0.15)'}} />
            {bar(70 + (i % 2) * 30, 12, 'rgba(20,20,23,0.22)')}
          </div>
        ))}
      </div>
      <div style={{flex: 1, borderRadius: 14, background: '#fff', boxShadow: '0 8px 20px rgba(0,0,0,0.12)', padding: 18, display: 'flex', flexDirection: 'column', gap: 12}}>
        {bar(110, 14, a)}
        {bar(150, 12, 'rgba(20,20,23,0.2)')}
        {bar(120, 12, 'rgba(20,20,23,0.2)')}
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 35. 光标 Cursor + 开场挑片 PickGrid
// =====================================================================
/** 鼠标箭头：at 时刻从 from 用 dur 秒移到 to（坐标是箭头尖） */
export const Cursor: React.FC<{from: [number, number]; to: [number, number]; at: number; dur?: number; size?: number; style?: React.CSSProperties}> = ({from, to, at, dur = 0.55, size = 56, style}) => {
  const t = useSec();
  if (t < at) return null;
  const p = ramp(t, at, dur, inOutCubic);
  return (
    <svg width={size} height={size * 1.18} viewBox="0 0 22 26" style={{position: 'absolute', left: lerp(from[0], to[0], p), top: lerp(from[1], to[1], p), zIndex: 50, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))', ...style}}>
      <path d="M2 2 L2 20 L7 15.5 L10.5 23.5 L13.8 22 L10.4 14.2 L17 14 Z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
};

/**
 * 一格格弹出一面成片缩略图（表示「出了很多条」），然后光标过去挑中一张：被挑的放大发光、其余变暗，旁边弹出标签。
 * 用在开场「十几条成片等我挑」、「从一堆里挑一个」这类句子。弹出节奏可以配一个跟着涨的大数字（count 函数给出第几秒弹出了几张）。
 */
export const PickGrid: React.FC<{
  images: string[];
  at: number; // 第一张弹出
  count?: number; // 一共几张
  stagger?: number; // 每隔多少秒弹一张
  cols?: number;
  cellW?: number;
  gap?: number;
  left?: number;
  top?: number;
  pick?: number; // 挑第几张（从 0 数）
  pickAt?: number; // 光标点下的时刻；不给 = 不挑
  cursorFrom?: [number, number];
  tag?: string; // 挑中后弹出的标签
  durOf?: (i: number) => string; // 每张右下角的时长
}> = ({images, at, count = 15, stagger = 0.07, cols = 5, cellW = 236, gap = 14, left = 102, top = 430, pick = 7, pickAt, cursorFrom = [1250, 960], tag = '等我挑', durOf = (i) => `0${1 + (i % 3)}:${String(12 + ((i * 7) % 47)).padStart(2, '0')}`}) => {
  const t = useSec();
  const ch = cellW * 0.5625;
  const px = left + (pick % cols) * (cellW + gap) + cellW * 0.6;
  const py = top + Math.floor(pick / cols) * (ch + gap) + 80;
  return (
    <>
      {Array.from({length: count}).map((_, i) => {
        const st = at + i * stagger;
        if (t < st) return null;
        const a = spring(t - st, 17, 0.62);
        const picked = pickAt !== undefined && i === pick ? spring(t - pickAt, 16, 0.55) : 0;
        const others = pickAt !== undefined && i !== pick ? ramp(t, pickAt, 0.3) : 0;
        return (
          <div key={i} style={{position: 'absolute', left: left + (i % cols) * (cellW + gap), top: top + Math.floor(i / cols) * (ch + gap), opacity: clamp01(a * 1.8) * lerp(1, 0.5, others), transform: `translateY(${(1 - a) * 50}px) scale(${lerp(0.7, 1, a)})`, zIndex: i === pick ? 2 : 1}}>
            <VideoThumb src={images[i % images.length]} width={cellW} pick={picked} dur={durOf(i)} />
          </div>
        );
      })}
      {pickAt !== undefined ? <Cursor from={cursorFrom} to={[px, py]} at={pickAt - 0.6} /> : null}
      {pickAt !== undefined ? (
        <Rise at={pickAt + 0.15} dy={10} style={{position: 'absolute', left: px + 40, top: py + 30, zIndex: 51}}>
          <Tag color={C.lilac} fg={C.ink} size={30}>
            {tag}
          </Tag>
        </Rise>
      ) : null}
    </>
  );
};

// =====================================================================
// 36. 编号胶囊 IdChip + 打分卡 AskScore
// =====================================================================
/** 一个胶囊：左边一句说明，右边一串等宽编号（片号、版本号、订单号）。用 Rise 包着摆位置 */
export const IdChip: React.FC<{label: string; code: string; tone?: Tone; size?: number}> = ({label, code, tone = 'dark', size = 46}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: size * 0.48, padding: `${size * 0.48}px ${size * 0.87}px`, borderRadius: size * 0.48, ...surface(tone, tone === 'light')}}>
    <span style={{fontFamily: F.body, fontWeight: 900, fontSize: size * 0.83, color: tone === 'dark' ? 'rgba(255,255,255,0.75)' : C.gray}}>{label}</span>
    <span style={{fontFamily: 'Menlo, monospace', fontSize: size, color: tone === 'dark' ? C.lilac : C.violet}}>{code}</span>
  </div>
);

/** 悬浮的打分卡「? 分 你来打」：at 时刻歪着弹出来，然后慢慢漂。结尾求评论打分用，配 CommentInput */
export const AskScore: React.FC<{at: number; mark?: string; unit?: string; note?: string; scale?: number; rotate?: number; tone?: Tone; style?: React.CSSProperties}> = ({at, mark = '?', unit = '分', note = '你来打', scale = 0.86, rotate = 4, tone = 'light', style}) => {
  const t = useSec();
  if (t < at) return null;
  const a = spring(t - at, 14, 0.6);
  const accent = tone === 'light' ? C.violet : C.lilac;
  return (
    <div style={{position: 'absolute', opacity: clamp01(a * 1.5), transform: `scale(${lerp(0.7, scale, a)}) rotate(${rotate}deg)`, transformOrigin: 'left top', ...style}}>
      <Float amp={5}>
        <div style={{borderRadius: 30, padding: '20px 40px 26px', ...surface(tone)}}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 10}}>
            <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 170, lineHeight: 1, color: accent}}>{mark}</span>
            <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 56, color: accent}}>{unit}</span>
          </div>
          <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 34, color: C.gray}}>{note}</div>
        </div>
      </Float>
    </div>
  );
};
