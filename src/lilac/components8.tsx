// 第八批：从 F002《Remotion 对 HyperFrames》收进来的示意动画。都是「不靠文字、把一句话画出来」的小部件，
// 一般放在人像旁边的那一栏，或者作为一张立体镜头卡（components7）里的主体。
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, random, useVideoConfig} from 'remotion';
import {Rise, clamp01, inOutCubic, lerp, outCubic, ramp, spring, useSec} from './base';
import {Screen3D} from './components7';
import {C, F, SH, surface} from './theme';

const mono = 'Menlo, "SF Mono", monospace';

// =====================================================================
// 41. 名字卡 NameCard
// =====================================================================
/** 一张只写名字的卡面：左下角一道短横 + 大名字 + 一行小字。铺满所在的容器，外面自己包圆角和阴影。介绍「两个选手」时用 */
export const NameCard: React.FC<{name: string; sub: string; bg: string; fg?: string; ac: string; size?: number}> = ({name, sub, bg, fg = '#fff', ac, size = 88}) => (
  <AbsoluteFill style={{background: bg, alignItems: 'flex-start', justifyContent: 'flex-end', padding: 46}}>
    <div style={{width: 84, height: 12, borderRadius: 6, background: ac, marginBottom: 26}} />
    <div style={{fontFamily: F.display, fontSize: size, lineHeight: 1.05, color: fg}}>{name}</div>
    <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 36, color: fg, opacity: 0.66, marginTop: 14}}>{sub}</div>
  </AbsoluteFill>
);

// =====================================================================
// 42. 小时间线 MiniTimeline
// =====================================================================
/** 小时间线：几条轨道上的片段一块块落位，播放头扫过去 */
export const MiniTimeline: React.FC<{at: number; w: number; h: number; dark?: boolean; sweep?: number}> = ({at, w, h, dark = false, sweep = 3}) => {
  const t = useSec();
  const rows = [
    [0.26, 0.2, 0.34, 0.14],
    [0.14, 0.4, 0.2, 0.2],
    [0.44, 0.18, 0.3],
  ];
  const head = ((Math.max(0, t - at - 0.6) % sweep) / sweep) * 0.94;
  const soft = dark ? 'rgba(255,255,255,' : 'rgba(20,20,23,';
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: 24, padding: 24, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14, ...surface(dark ? 'dark' : 'light', true)}}>
      {rows.map((r, j) => (
        <div key={j} style={{display: 'flex', gap: 8, flex: 1, maxHeight: 64}}>
          {r.map((x, i) => {
            const st = at + 0.2 + (j * 4 + i) * 0.11;
            const a = spring(t - st, 14, 0.62);
            const k = (i + j * 2) % 4;
            return <div key={i} style={{flex: x, borderRadius: 12, opacity: t < st ? 0 : 1, transform: `translateY(${(1 - a) * -46}px) scale(${lerp(0.7, 1, a)})`, background: k === 0 ? C.violet : k === 1 ? C.lilac : `${soft}${k === 2 ? 0.2 : 0.1})`}} />;
          })}
        </div>
      ))}
      <div style={{position: 'absolute', top: 12, bottom: 12, left: 24 + head * (w - 48), width: 3, borderRadius: 2, background: dark ? '#fff' : C.ink, opacity: t > at + 0.6 ? 1 : 0}} />
    </div>
  );
};

// =====================================================================
// 43. 弹簧曲线 SpringPlot
// =====================================================================
/** 弹簧曲线：一条曲线画出来，一个点沿着它走（循环） */
export const SpringPlot: React.FC<{w: number; h: number; at: number; period?: number; color?: string; grid?: string}> = ({w, h, at, period = 1.9, color = C.lilac, grid = 'rgba(255,255,255,0.14)'}) => {
  const t = useSec();
  const u = t < at ? 0 : ((t - at) % period) / period;
  const f = (x: number) => spring(x * 1.25, 13, 0.32);
  const X = (x: number) => 14 + x * (w - 28);
  const Y = (v: number) => h - 16 - v * (h - 32) * 0.66;
  const N = 60;
  const upto = Math.min(1, u * 1.25);
  let d = '';
  for (let i = 0; i <= N; i++) {
    const x = (i / N) * upto;
    d += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)} `;
  }
  return (
    <svg width={w} height={h} style={{display: 'block'}}>
      <line x1={14} y1={Y(1)} x2={w - 14} y2={Y(1)} stroke={grid} strokeWidth={2} strokeDasharray="8 8" />
      <line x1={14} y1={Y(0)} x2={w - 14} y2={Y(0)} stroke={grid} strokeWidth={2} />
      <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={X(upto)} cy={Y(f(upto))} r={11} fill="#fff" stroke={color} strokeWidth={5} />
    </svg>
  );
};

// =====================================================================
// 44. 标签风暴 ChipStorm
// =====================================================================
/**
 * 一堆名字标签打乱顺序一个个冒出来，铺满一面；到 spinAt 整面转起来、发虚（「眼花缭乱」「太多了」）。
 * 前 hot 个是高亮色（后面要讲的主角）。铺满所在的容器。
 */
export const ChipStorm: React.FC<{
  items: string[];
  at: number; // 第一个冒出来的时刻
  spinAt?: number; // 整面开始转、发虚的时刻；不给 = 不转
  hot?: number; // 前几个高亮
  cols?: number; // 每排几个
  per?: number; // 每隔多少秒冒一个
  size?: number; // 字号
  spin?: number; // 转到多少度
  spinDur?: number;
  zoom?: number; // 转的时候放大多少
}> = ({items, at, spinAt, hot = 0, cols = 4, per = 0.15, size = 42, spin = 26, spinDur = 1.6, zoom = 0.22}) => {
  const t = useSec();
  const order = items.map((_, i) => i).sort((a, b) => random(`o${a}`) - random(`o${b}`));
  const b = spinAt === undefined ? 0 : ramp(t, spinAt, 0.4);
  const sp = spinAt === undefined ? 0 : clamp01((t - spinAt) / spinDur);
  const rows = Math.ceil(items.length / cols);
  return (
    <AbsoluteFill style={{filter: b + sp > 0 ? `blur(${b * 5 + sp * 3}px)` : undefined, transform: `rotate(${sp * sp * spin}deg) scale(${1 + sp * zoom})`}}>
      <div style={{position: 'absolute', left: 50, right: 50, top: 70, bottom: 180, display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
        {Array.from({length: rows}).map((_, row) => (
          <div key={row} style={{display: 'flex', justifyContent: 'space-around', alignItems: 'center', paddingLeft: row % 2 ? 60 : 0, paddingRight: row % 2 ? 0 : 60}}>
            {items.slice(row * cols, row * cols + cols).map((name, k) => {
              const i = row * cols + k;
              const st = at + order.indexOf(i) * per;
              const a = spring(t - st, 14, 0.62);
              const rot = (random(`r${i}`) - 0.5) * 12;
              const on = i < hot;
              const dy = (random(`y${i}`) - 0.5) * 60 + Math.sin(t * 1.3 + i) * 6;
              return (
                <div key={name} style={{opacity: t < st ? 0 : clamp01(a * 2), transform: `translateY(${dy}px) rotate(${rot}deg) scale(${lerp(0.5, 1, a)})`, padding: '16px 30px', borderRadius: 26, fontFamily: F.body, fontWeight: 900, fontSize: size, whiteSpace: 'nowrap', color: on ? C.ink : '#fff', background: on ? C.lilac : 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.14)', boxShadow: SH.dark}}>
                  {name}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 45. 天平 Balance
// =====================================================================
/**
 * 一架天平，两头各挂一张卡，晃来晃去慢慢稳住但分不出高下（「到底谁更好」）。
 * 按 width × 560 的框做，位置用 style 摆。tilt 给了就最后偏向一边（正 = 右边沉）。
 */
export const Balance: React.FC<{
  at: number;
  left: React.ReactNode; // 左右两头挂的东西，铺满一张 cardW × cardH 的卡
  right: React.ReactNode;
  width?: number; // 整架宽
  beam?: number; // 横梁长
  cardW?: number;
  cardH?: number;
  swing?: number; // 一开始晃多大（度）
  tilt?: number; // 最后停在偏多少度，0 = 平
  tone?: 'light' | 'dark';
  style?: React.CSSProperties;
}> = ({at, left, right, width = 560, beam = 440, cardW = 220, cardH = 150, swing = 11, tilt = 0, tone = 'light', style}) => {
  const t = useSec();
  const u = Math.max(0, t - at);
  const ang = swing * Math.sin(u * 2.6) * Math.exp(-u * 0.25) + 3 * Math.sin(u * 1.1) + tilt * clamp01(u / 2);
  const grow = spring(u, 12, 0.7);
  const ink = tone === 'dark' ? '#fff' : C.ink;
  const cx = width / 2;
  const TOP = 60;
  const pan = (i: number, node: React.ReactNode) => {
    const sx = (i ? 1 : -1) * (beam / 2);
    const rad = (ang * Math.PI) / 180;
    const a = spring(t - (at + 0.35 + i * 0.3), 13, 0.6);
    return (
      <div key={i} style={{position: 'absolute', left: cx + sx * Math.cos(rad) - cardW / 2, top: TOP + sx * Math.sin(rad), width: cardW, opacity: a > 0 ? 1 : 0}}>
        <div style={{margin: '0 auto', width: 4, height: 60, background: ink, opacity: 0.5}} />
        <div style={{position: 'relative', height: cardH, borderRadius: 22, overflow: 'hidden', boxShadow: tone === 'dark' ? SH.dark : SH.card, transform: `scale(${lerp(0.4, 1, a)})`, transformOrigin: 'center top'}}>{node}</div>
      </div>
    );
  };
  return (
    <div style={{position: 'relative', width, height: 560, opacity: grow > 0 ? 1 : 0, ...style}}>
      <div style={{position: 'absolute', left: cx - 7, top: TOP, width: 14, height: 330 * grow, borderRadius: 7, background: ink}} />
      <div style={{position: 'absolute', left: cx - 110, top: TOP + 322, width: 220, height: 16, borderRadius: 8, background: ink, transform: `scaleX(${grow})`}} />
      <div style={{position: 'absolute', left: cx - beam / 2, top: TOP - 7, width: beam, height: 14, borderRadius: 7, background: ink, transform: `rotate(${ang}deg) scaleX(${grow})`}} />
      <div style={{position: 'absolute', left: cx - 20, top: TOP - 20, width: 40, height: 40, borderRadius: 20, background: tone === 'dark' ? C.lilac : C.violet}} />
      {pan(0, left)}
      {pan(1, right)}
    </div>
  );
};

// =====================================================================
// 46. 弯路和直路 RoutePair
// =====================================================================
/**
 * 起点到终点两条路：一条绕来绕去的灰色虚线先画出来，一条笔直的紫线随后射过去，最后一个光点沿直线冲到终点。
 * 「最直接、不绕弯、最快」这类话用。画在整屏坐标上（x0 → x1，高度 y）。
 */
export const RoutePair: React.FC<{
  at: number; // 弯路开始画
  straightAt?: number; // 直路射出去；不给 = at + 0.6
  runAt?: number; // 光点开跑；不给 = at + 2.1
  x0?: number;
  x1?: number;
  y?: number;
  amp?: number; // 弯路上下绕多远
  tone?: 'light' | 'dark';
}> = ({at, straightAt = at + 0.6, runAt = at + 2.1, x0 = 150, x1 = 1290, y = 690, amp = 1, tone = 'light'}) => {
  const t = useSec();
  const {width, height} = useVideoConfig();
  const wind = ramp(t, at, 1.0, (p) => p);
  const straight = ramp(t, straightAt, 0.45, outCubic);
  const run = ramp(t, runAt, 0.55, inOutCubic);
  const X = (k: number) => lerp(x0, x1, k);
  const Y = (d: number) => y + d * amp;
  const d = `M${x0} ${y} C ${X(0.13)} ${Y(-210)}, ${X(0.2)} ${Y(190)}, ${X(0.32)} ${Y(-40)} S ${X(0.48)} ${Y(-220)}, ${X(0.57)} ${Y(60)} S ${X(0.78)} ${Y(170)}, ${X(0.85)} ${Y(-90)} S ${X(0.95)} ${Y(-120)}, ${x1} ${y}`;
  const ink = tone === 'dark' ? '#fff' : C.ink;
  const ac = tone === 'dark' ? C.lilac : C.violet;
  return (
    <svg width={width} height={height} style={{position: 'absolute', left: 0, top: 0}}>
      <path d={d} fill="none" stroke={tone === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(20,20,23,0.2)'} strokeWidth={8} strokeLinecap="round" pathLength={100} style={{strokeDasharray: `${wind * 100} 100`}} />
      <line x1={x0} y1={y} x2={lerp(x0, x1, straight)} y2={y} stroke={ac} strokeWidth={14} strokeLinecap="round" opacity={straight > 0 ? 1 : 0} />
      <circle cx={x0} cy={y} r={20} fill={ink} opacity={t > at ? 1 : 0} />
      <circle cx={x1} cy={y} r={26} fill={tone === 'dark' ? C.dark : '#fff'} stroke={ac} strokeWidth={10} opacity={straight > 0.9 ? 1 : 0} />
      <circle cx={lerp(x0, x1, run)} cy={y} r={30} fill={ac} opacity={run > 0 && run < 1 ? 1 : 0} style={{filter: 'drop-shadow(0 0 16px rgba(124,84,230,0.8))'}} />
    </svg>
  );
};

// =====================================================================
// 47. 堆方块 TilePile + 开关行 ToggleRow
// =====================================================================
/**
 * 小方块从下往上一排排堆起来，右上角的数字跟着涨，到头加一个「+」（「它自带五十多个」「攒了一大堆」）。
 * dim 0–1：压暗发虚，给叠在上面的东西让位。按 width × height 的框做。
 */
export const TilePile: React.FC<{
  at: number;
  count?: number;
  cols?: number;
  per?: number; // 每隔多少秒落一块
  width?: number;
  height?: number;
  tileH?: number;
  gap?: number;
  dim?: number;
  plus?: boolean; // 数到头加不加「+」
  showCount?: boolean;
  tone?: 'light' | 'dark';
  style?: React.CSSProperties;
}> = ({at, count = 50, cols = 5, per = 0.05, width = 560, height = 720, tileH = 62, gap = 8, dim = 0, plus = true, showCount = true, tone = 'light', style}) => {
  const t = useSec();
  const n = Math.min(count, Math.max(0, Math.floor((t - at) / per)));
  const tw = (width - gap * (cols - 1)) / cols;
  const base = tone === 'dark' ? 'rgba(255,255,255,0.16)' : C.ink;
  return (
    <div style={{position: 'relative', width, height, opacity: lerp(1, 0.22, dim), filter: dim > 0 ? `blur(${dim * 4}px)` : undefined, ...style}}>
      {Array.from({length: count}).map((_, k) => {
        const st = at + k * per;
        const a = spring(t - st, 16, 0.6);
        return <div key={k} style={{position: 'absolute', left: (k % cols) * (tw + gap), top: height - tileH - Math.floor(k / cols) * (tileH + gap), width: tw, height: tileH, borderRadius: 10, opacity: t < st ? 0 : 1, transform: `translateY(${(1 - a) * -200}px)`, background: k % 7 === 3 ? C.violet : k % 7 === 5 ? C.lilac : base, boxShadow: '0 6px 14px rgba(22,16,56,0.2)'}} />;
      })}
      {showCount ? (
        <div style={{position: 'absolute', right: 0, top: -6, fontFamily: F.display, fontSize: 92, color: tone === 'dark' ? C.lilac : C.violet, fontVariantNumeric: 'tabular-nums', opacity: n > 0 ? 1 : 0}}>
          {n}
          {plus && n >= count ? '+' : ''}
        </div>
      ) : null}
    </div>
  );
};
/** 一行名字 + 一个开关。on 0–1 可以每帧给（拨过去的过程）。两行摆在一起：一个关、一个开 =「我选这个不选那个」 */
export const ToggleRow: React.FC<{name: string; on: number; at?: number; width?: number; style?: React.CSSProperties}> = ({name, on, at = 0, width = 560, style}) => (
  <Rise at={at} dy={24} keep style={{width, height: 110, borderRadius: 55, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px 0 40px', boxSizing: 'border-box', ...surface('light', true), ...style}}>
    <span style={{fontFamily: F.display, fontSize: 50, color: on > 0.5 ? C.ink : C.grayDim}}>{name}</span>
    <div style={{width: 130, height: 72, borderRadius: 36, background: on > 0.5 ? C.violet : '#D9D9E0', position: 'relative'}}>
      <div style={{position: 'absolute', top: 7, left: 7 + clamp01(on) * 58, width: 58, height: 58, borderRadius: 29, background: '#fff', boxShadow: '0 4px 10px rgba(0,0,0,0.25)'}} />
    </div>
  </Rise>
);

// =====================================================================
// 48. 盲测对比 BlindDuel
// =====================================================================
export type DuelItem = {src: string; poster?: string; end?: string; name: string; color?: string; fg?: string};
/**
 * 两条片子并排盲测：两块朝里转的立体屏只标 A / B，开播前是虚化的定格加问号；一起从头播，右上角倒计时；
 * 到 revealAt 两块屏转正、弹出名字、底下出一行「A = … B = …」。之后可以带着名字静音重放（replayAt），给口播接着讲。
 * 画在整屏上（不要再套立体镜头卡），底下垫 Space3D。片子按 4:3 放；别的比例改 ratio。
 * poster = 开播前垫的定格（会虚化）；end = 片子的最后一帧，播完后垫着，不会黑一下。
 */
export const BlindDuel: React.FC<{
  items: [DuelItem, DuelItem];
  at: number; // 两块屏飞进来
  playAt: number; // 一起开播
  dur: number; // 片子多长（秒）
  revealAt: number; // 揭晓名字
  replayAt?: number; // 带着名字静音重放的时刻；不给 = 不重放
  out?: number; // 整个镜头淡出的时刻
  volume?: number; // 盲测时每条片子原声的音量，0 = 静音
  title?: React.ReactNode; // 左上角的标题
  ask?: string; // 播的时候底下那句话
  width?: number; // 每块屏的宽
  ratio?: number; // 屏的宽 / 高
  top?: number;
  angle?: number; // 两块屏各朝里转多少度
  children?: React.ReactNode; // 叠在底部的别的东西（按时间自己出现）
}> = ({items, at, playAt, dur, revealAt, replayAt, out, volume = 0, title, ask = '仔细看，哪边更丝滑？', width = 630, ratio = 4 / 3, top = 200, angle = 17, children}) => {
  const t = useSec();
  const {fps, width: CW} = useVideoConfig();
  const H = width / ratio;
  const playing = ramp(t, playAt - 0.35, 0.35);
  const prog = clamp01((t - playAt) / dur);
  const left = Math.max(0, Math.ceil(revealAt - t));
  const rv = spring(t - revealAt, 12, 0.62);
  const shown = t >= revealAt;
  const gone = out === undefined ? 0 : ramp(t, out, 0.4, inOutCubic);
  const gap = CW - 2 * width - 140;
  const video: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block'};
  return (
    <AbsoluteFill style={{opacity: 1 - gone}}>
      <div style={{position: 'absolute', left: 50, right: 50, top: 60, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <Rise at={at} dy={16}>
          <span style={{fontFamily: F.display, fontSize: 64, color: '#fff'}}>{title}</span>
        </Rise>
        <span style={{fontFamily: mono, fontSize: 36, color: C.lilac, opacity: t >= playAt && t < revealAt ? 1 : 0}}>{`${left} 秒后揭晓`}</span>
      </div>
      {items.map((c, i) => {
        const color = c.color ?? (i ? C.violet : '#fff');
        const fg = c.fg ?? (i ? '#fff' : C.ink);
        return (
          <Screen3D key={i} left={i ? 70 + width + gap : 70} top={top} width={width} height={H} at={at + i * 0.2} fromX={i ? 700 : -700} ry={(i ? -angle : angle) * (1 - rv) + Math.sin(t * 0.5 + i) * 1.2} rx={4} z={rv * 60} border={shown ? color : 'rgba(255,255,255,0.16)'}>
            {c.poster ? <Img src={c.poster} style={{...video, filter: 'blur(26px) saturate(0.6)', transform: 'scale(1.2)', opacity: 0.6 * (1 - playing)}} /> : null}
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 240, color: 'rgba(255,255,255,0.85)', opacity: 1 - playing}}>?</div>
            {c.end && t >= playAt + dur - 0.5 ? <Img src={c.end} style={video} /> : null}
            {t >= playAt - 0.05 ? (
              <Sequence from={Math.round(playAt * fps)} durationInFrames={Math.round(dur * fps) - 1} layout="none">
                <OffthreadVideo src={c.src} muted={volume <= 0} volume={volume} style={video} />
              </Sequence>
            ) : null}
            {replayAt !== undefined && t >= replayAt ? (
              <Sequence from={Math.round(replayAt * fps)} layout="none">
                <OffthreadVideo src={c.src} muted style={video} />
              </Sequence>
            ) : null}
            <div style={{position: 'absolute', left: 20, top: 18, display: 'flex', alignItems: 'center', gap: 12}}>
              <div style={{width: 68, height: 68, borderRadius: 34, background: '#fff', color: C.ink, fontFamily: F.display, fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(0,0,0,0.45)'}}>{'AB'[i]}</div>
              {shown ? <div style={{transform: `scale(${rv})`, transformOrigin: 'left center', fontFamily: F.display, fontSize: 48, color: fg, background: color, borderRadius: 36, padding: '8px 30px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)'}}>{c.name}</div> : null}
            </div>
          </Screen3D>
        );
      })}
      <div style={{position: 'absolute', left: 60, right: 60, top: top + H + 50, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.14)', opacity: playing}}>
        <div style={{width: `${prog * 100}%`, height: '100%', borderRadius: 5, background: C.lilac}} />
      </div>
      <AbsoluteFill style={{alignItems: 'center', top: top + H + 90, bottom: 'auto', height: 120}}>
        <Rise at={playAt - 0.2} out={revealAt - 0.1} dy={20}>
          <span style={{fontFamily: F.display, fontSize: 64, color: C.lilac}}>{ask}</span>
        </Rise>
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', top: top + H + 90, bottom: 'auto', height: 120}}>
        <Rise at={revealAt} out={replayAt === undefined ? undefined : replayAt + 1.9} dy={20}>
          <span style={{fontFamily: F.display, fontSize: 64, color: '#fff'}}>
            A = {items[0].name}　　B = <span style={{color: C.lilac}}>{items[1].name}</span>
          </span>
        </Rise>
      </AbsoluteFill>
      {children}
    </AbsoluteFill>
  );
};
