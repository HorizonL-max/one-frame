// 「紫白卡片风」第二批组件：总账表、进度条对比、环形时钟、时间线节点轨、波形卡、标签块阵列。
// 时间参数一律是秒，相对所在 Sequence。
import React from 'react';
import {random} from 'remotion';
import {CharDrop, Float, Rise, Seg, clamp01, inOutCubic, lerp, outCubic, outExpo, ramp, spring, useSec, useVary} from './base';
import {C, F, Tone, accent, ink, surface} from './theme';

const segNodes = (x: string | Seg[]) => (typeof x === 'string' ? x : x.map((s, i) => <span key={i} style={{color: s.color}}>{s.t}</span>));

/** 数字从 from 滚到 to */
export const CountUp: React.FC<{from?: number; to: number; at: number; dur?: number; digits?: number; style?: React.CSSProperties}> = ({from = 0, to, at, dur = 0.8, digits = 0, style}) => {
  const t = useSec();
  const v = lerp(from, to, ramp(t, at, dur, outExpo));
  return <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>{v.toFixed(digits)}</span>;
};

// =====================================================================
// 9. 总账表 Ledger
// =====================================================================
export type LedgerRow = {name: string; left: string; leftBar: number; right: string; rightBar: number};
/**
 * 多行两两对账（比如每一步「人花多久 / AI 花多久」），右侧一张白卡给合计、一张深卡给另一个合计。
 * rowAt[i] = 第 i 行被念到的时刻：念到才点亮，同时右侧合计跟着累加。sums[i] = 念完第 i 行后的合计值。
 */
export const Ledger: React.FC<{
  title: string;
  rows: LedgerRow[];
  rowAt: number[];
  total: {label: string; sums: number[]; unit: string};
  side?: {label: string; value: string; unit: string; note?: string; at: number};
  at?: number;
}> = ({title, rows, rowAt, total, side, at = 0}) => {
  const t = useSec();
  const cur = rowAt.reduce((acc, x, i) => (t >= x ? i : acc), -1);
  const prevSum = cur <= 0 ? 0 : total.sums[cur - 1];
  const sum = cur < 0 ? 0 : lerp(prevSum, total.sums[cur], ramp(t, rowAt[cur], 0.45, outExpo));
  const done = cur === rows.length - 1 ? ramp(t, rowAt[cur] + 0.2, 0.4) : 0;
  const bar = (v: number, on: number, white: boolean) => (
    <div style={{width: 136, height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.10)', overflow: 'hidden'}}>
      <div style={{width: `${v * on * 100}%`, height: '100%', borderRadius: 6, background: white ? C.white : 'rgba(255,255,255,0.55)'}} />
    </div>
  );
  return (
    <div style={{width: 1760}}>
      <CharDrop text={title} at={at} per={0.05} style={{fontFamily: F.display, fontSize: 76, color: C.white}} />
      <div style={{display: 'flex', gap: 36, marginTop: 34}}>
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 20}}>
          {rows.map((r, i) => {
            const on = ramp(t, rowAt[i] ?? 1e9, 0.4);
            return (
              <Rise key={i} at={at + 0.15 + i * 0.07} dy={26} style={{height: 108, borderRadius: 24, display: 'flex', alignItems: 'center', padding: '0 34px', gap: 20, ...surface('dark', false), boxShadow: '0 12px 30px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08)'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 20, flex: 1, opacity: lerp(0.3, 1, on)}}>
                  <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 30, color: C.lilac, width: 44}}>{String(i + 1).padStart(2, '0')}</span>
                  <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 32, color: C.white, width: 330, whiteSpace: 'pre'}}>{r.name}</span>
                  <span style={{fontFamily: F.display, fontSize: 38, color: r.leftBar > 0 ? C.lilac : 'rgba(255,255,255,0.4)', width: 200, whiteSpace: 'pre'}}>{r.left}</span>
                  {bar(r.leftBar, on, true)}
                  <span style={{flex: 1}} />
                  <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 30, color: 'rgba(255,255,255,0.85)', whiteSpace: 'pre'}}>{r.right}</span>
                  {bar(r.rightBar, on, false)}
                </div>
              </Rise>
            );
          })}
        </div>
        <div style={{width: 590, display: 'flex', flexDirection: 'column', gap: 28}}>
          <Rise at={at + 0.3} tilt={8}>
            <Float amp={4}>
              <div style={{borderRadius: 30, padding: '40px 46px', ...surface('light', false), transform: `scale(${1 + Math.sin(done * Math.PI) * 0.04})`}}>
                <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 32, color: C.gray}}>{total.label}</div>
                <div style={{display: 'flex', alignItems: 'flex-end', gap: 18, marginTop: 14}}>
                  <span style={{fontFamily: F.display, fontSize: 190, lineHeight: 0.92, color: C.violet, fontVariantNumeric: 'tabular-nums'}}>{Math.round(sum)}</span>
                  <span style={{fontFamily: F.display, fontSize: 66, color: C.ink, paddingBottom: 12}}>{total.unit}</span>
                </div>
              </div>
            </Float>
          </Rise>
          {side ? (
            <Rise at={side.at} tilt={8}>
              <div style={{borderRadius: 30, padding: '34px 46px', ...surface('dark', false)}}>
                <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 30, color: 'rgba(255,255,255,0.7)'}}>{side.label}</div>
                <div style={{display: 'flex', alignItems: 'flex-end', gap: 14, marginTop: 10}}>
                  <span style={{fontFamily: F.display, fontSize: 92, lineHeight: 0.95, color: C.white, whiteSpace: 'nowrap'}}>{side.value}</span>
                  <span style={{fontFamily: F.display, fontSize: 38, color: 'rgba(255,255,255,0.75)', paddingBottom: 6, whiteSpace: 'nowrap'}}>{side.unit}</span>
                </div>
                {side.note ? <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 30, color: C.lilac, marginTop: 10}}>{side.note}</div> : null}
              </div>
            </Rise>
          ) : null}
        </div>
      </div>
    </div>
  );
};

// =====================================================================
// 10. 进度条对比 BarCompare
// =====================================================================
/** 上面一条又长又红的旧做法，下面一张白卡里一条很短的新做法。ratio 是条的长度占比 */
export const BarCompare: React.FC<{
  old: {label: string; value: string; ratio?: number};
  now: {label: string; value: string; ratio: number; note?: string};
  at?: number;
  nowAt: number;
  width?: number;
}> = ({old, now, at = 0, nowAt, width = 1720}) => {
  const t = useSec();
  const g1 = ramp(t, at + 0.25, 1.1, outExpo) * (old.ratio ?? 1);
  const g2 = ramp(t, nowAt + 0.3, 0.7, outExpo) * now.ratio;
  return (
    <div style={{width, display: 'flex', flexDirection: 'column', gap: 34}}>
      <Rise at={at} style={{borderRadius: 28, padding: '34px 44px 40px', ...surface('dark', false)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 22}}>
          <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 38, color: C.white}}>{old.label}</span>
          <span style={{fontFamily: F.display, fontSize: 84, lineHeight: 1, color: C.red}}>{old.value}</span>
        </div>
        <div style={{height: 34, borderRadius: 17, background: 'rgba(255,255,255,0.08)'}}>
          <div style={{width: `${g1 * 100}%`, height: '100%', borderRadius: 17, background: `linear-gradient(90deg, #C93B40, ${C.red})`, boxShadow: '0 0 30px rgba(229,72,77,0.45)'}} />
        </div>
      </Rise>
      <Rise at={nowAt} tilt={8}>
        <Float amp={4}>
          <div style={{borderRadius: 28, padding: '34px 44px 36px', ...surface('light', false)}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 18}}>
              <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 38, color: C.ink}}>{now.label}</span>
              <span style={{fontFamily: F.display, fontSize: 84, lineHeight: 1, color: C.violet}}>{now.value}</span>
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{flex: 1, height: 22, borderRadius: 11, background: C.lightFill}}>
                <div style={{width: `${Math.max(g2 * 100, g2 > 0 ? 1.6 : 0)}%`, height: '100%', borderRadius: 11, background: C.ink}} />
              </div>
            </div>
            {now.note ? <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 28, color: '#55555C', marginTop: 16}}>{now.note}</div> : null}
          </div>
        </Float>
      </Rise>
    </div>
  );
};

// =====================================================================
// 11. 环形时钟 RingClock
// =====================================================================
/**
 * 一圈表盘，中间一个大数（比如 24 小时），顶上一小块标出「我只占这么一点」。
 * fillAt 之后外圈按 segments 段依次点亮（表示「做完一期接下一期」）。
 */
export const RingClock: React.FC<{
  center: string;
  unit: string;
  mark?: {lead: string; value: string; unit: string};
  caption?: string;
  at?: number;
  markAt?: number;
  fillAt?: number;
  fillDur?: number;
  segments?: number;
  size?: number;
}> = ({center, unit, mark, caption, at = 0, markAt = 0.6, fillAt, fillDur = 2.4, segments = 8, size = 560}) => {
  const t = useSec();
  const v = useVary('RingClock');
  const spin = v.range('spin', -8, 8, 0); // 刻度的初始偏角，属于风味
  const R = size / 2;
  const r = R - 34;
  const a = spring(t - at, 10, 0.75);
  const m = spring(t - markAt, 14, 0.65);
  const fill = fillAt === undefined ? 0 : ramp(t, fillAt, fillDur, inOutCubic);
  const C0 = 2 * Math.PI * r;
  const gap = 10;
  const segLen = C0 / segments - gap;
  if (t < at) return null;
  return (
    <div style={{position: 'relative', width: size, height: size + 150}}>
      <svg width={size} height={size} style={{position: 'absolute', left: 0, top: 110, overflow: 'visible', opacity: clamp01(a * 1.5), transform: `scale(${lerp(0.88, 1, a)}) rotate(${(1 - a) * -40}deg)`}}>
        <circle cx={R} cy={R} r={r} fill="rgba(20,20,24,0.55)" stroke="rgba(255,255,255,0.14)" strokeWidth={30} />
        {Array.from({length: 24}).map((_, i) => {
          const ang = ((i * 15 + spin) * Math.PI) / 180;
          const big = i % 6 === 0;
          const r1 = r - 34;
          const r2 = r1 - (big ? 34 : 16);
          return <line key={i} x1={R + Math.sin(ang) * r1} y1={R - Math.cos(ang) * r1} x2={R + Math.sin(ang) * r2} y2={R - Math.cos(ang) * r2} stroke={big ? C.white : 'rgba(255,255,255,0.5)'} strokeWidth={big ? 5 : 3} strokeLinecap="round" />;
        })}
        {/* 外圈分段点亮 */}
        {Array.from({length: segments}).map((_, i) => {
          const on = clamp01(fill * segments - i);
          return <circle key={i} cx={R} cy={R} r={r} fill="none" stroke={C.white} strokeWidth={30} strokeDasharray={`${segLen * on} ${C0}`} strokeDashoffset={-(i * (segLen + gap)) - gap / 2} transform={`rotate(-86 ${R} ${R})`} opacity={on > 0 ? 1 : 0} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 0, top: 110, width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: clamp01(a * 1.5)}}>
        <span style={{fontFamily: F.display, fontSize: size * 0.2, color: C.white, lineHeight: 1}}>{center}</span>
        <span style={{fontFamily: F.display, fontSize: size * 0.1, color: C.white, paddingTop: size * 0.06}}>{unit}</span>
      </div>
      {mark && t >= markAt ? (
        <>
          <div style={{position: 'absolute', left: R - 16, top: 110 + (R - r) - 22, width: 32, height: 46, borderRadius: 6, background: C.lilac, transform: `scaleY(${m})`, transformOrigin: 'bottom', boxShadow: '0 0 24px rgba(201,184,246,0.6)'}} />
          <svg width={160} height={60} style={{position: 'absolute', left: R + 8, top: 62, overflow: 'visible', opacity: clamp01(m)}}>
            <path d="M0 44 L26 14 L86 14" fill="none" stroke={C.lilac} strokeWidth={3} strokeDasharray={120} strokeDashoffset={120 * (1 - clamp01(m))} />
          </svg>
          <div style={{position: 'absolute', left: R + 108, top: 18, display: 'flex', alignItems: 'baseline', gap: 14, opacity: clamp01(m * 1.4), transform: `translateX(${(1 - m) * -18}px)`, whiteSpace: 'pre'}}>
            <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 38, color: C.lilac}}>{mark.lead}</span>
            <span style={{fontFamily: F.display, fontSize: 96, lineHeight: 1, color: C.lilac}}>{mark.value}</span>
            <span style={{fontFamily: F.display, fontSize: 44, color: C.lilac}}>{mark.unit}</span>
          </div>
        </>
      ) : null}
      {caption ? (
        <Rise at={fillAt ?? markAt + 0.4} dy={16} style={{position: 'absolute', left: -100, right: -100, top: size + 124, textAlign: 'center', fontFamily: F.body, fontWeight: 900, fontSize: 44, color: C.white}}>
          {caption}
        </Rise>
      ) : null}
    </div>
  );
};

// =====================================================================
// 12. 时间线节点轨 TimelineRail
// =====================================================================
export type RailNode = {label: string; time: string; clock?: string; thumb?: React.ReactNode};
/**
 * 一条横轨，节点按时刻依次点亮：缩略图弹出、紫线推进、顶上的大时钟跳到该节点的时间。
 * 全部点亮后可出一个括号总结（summary）。
 */
export const TimelineRail: React.FC<{nodes: RailNode[]; nodeAt: number[]; summary?: {note?: string; text: string | Seg[]; at: number}; at?: number; clockOut?: number; startClock?: string; width?: number; tone?: Tone}> = ({nodes, nodeAt, summary, at = 0, clockOut, startClock, width = 1640, tone = 'dark'}) => {
  const t = useSec();
  const n = nodes.length;
  const step = width / n;
  const x = (i: number) => step * 0.5 + i * step;
  const cur = nodeAt.reduce((acc, v, i) => (t >= v ? i : acc), -1);
  const head = cur < 0 ? 0 : cur === 0 ? x(0) : lerp(x(cur - 1), x(cur), ramp(t, nodeAt[cur], 0.45, outCubic));
  const fg = ink(tone);
  const ac = accent(tone);
  const clock = cur < 0 ? startClock ?? nodes[0].clock ?? nodes[0].time : nodes[cur].clock ?? nodes[cur].time;
  const tick = cur < 0 ? 1 : spring(t - nodeAt[cur], 20, 0.55);
  return (
    <Rise at={at} dy={20} style={{width, position: 'relative', height: 760}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', fontFamily: F.display, fontSize: 190, lineHeight: 1, color: fg, fontVariantNumeric: 'tabular-nums', opacity: clockOut === undefined ? 1 : 1 - ramp(t, clockOut, 0.3), transform: `translateY(${(1 - tick) * -16}px) scale(${lerp(0.96, 1, tick)})`}}>{clock}</div>
      {/* 轨道 */}
      <div style={{position: 'absolute', left: x(0), width: x(n - 1) - x(0) + step * 0.4, top: 528, height: 4, borderRadius: 2, background: tone === 'dark' ? 'rgba(255,255,255,0.14)' : C.grayDim}} />
      <div style={{position: 'absolute', left: x(0), width: Math.max(0, head - x(0)), top: 527, height: 6, borderRadius: 3, background: ac, boxShadow: `0 0 18px ${ac}`}} />
      {nodes.map((nd, i) => {
        const on = spring(t - (nodeAt[i] ?? 1e9), 15, 0.62);
        const lit = t >= (nodeAt[i] ?? 1e9);
        return (
          <React.Fragment key={i}>
            {lit ? (
              <div style={{position: 'absolute', left: x(i) - 130, top: 270, width: 260, opacity: clamp01(on * 1.6), transform: `translateY(${(1 - on) * 30}px) scale(${lerp(0.86, 1, on)})`, transformOrigin: 'center bottom'}}>
                <div style={{height: 146, borderRadius: 16, overflow: 'hidden', ...surface(tone === 'dark' ? 'light' : 'dark', tone !== 'dark')}}>{nd.thumb}</div>
                <div style={{textAlign: 'center', fontFamily: F.body, fontWeight: 900, fontSize: 36, color: fg, marginTop: 16}}>{nd.label}</div>
              </div>
            ) : null}
            <div style={{position: 'absolute', left: x(i) - 15, top: 515, width: 30, height: 30, borderRadius: 15, background: lit ? ac : tone === 'dark' ? '#3A3A42' : C.grayDim, transform: `scale(${lit ? lerp(0.5, 1, on) : 0.45})`, boxShadow: lit ? `0 0 0 6px ${tone === 'dark' ? 'rgba(201,184,246,0.18)' : 'rgba(124,84,230,0.14)'}` : undefined}} />
            <div style={{position: 'absolute', left: x(i) - 130, width: 260, top: 566, textAlign: 'center', fontFamily: 'Menlo, monospace', fontSize: 28, color: tone === 'dark' ? 'rgba(255,255,255,0.6)' : C.gray, opacity: lit ? clamp01(on * 1.5) : 0}}>{nd.time}</div>
          </React.Fragment>
        );
      })}
      {summary && t >= summary.at ? (
        <>
          <div style={{position: 'absolute', left: x(0), width: (x(n - 1) - x(0)) * ramp(t, summary.at, 0.5, outExpo), top: 628, height: 18, borderLeft: `4px solid ${ac}`, borderRight: `4px solid ${ac}`, borderBottom: `4px solid ${ac}`}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 672, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26}}>
            {summary.note ? <span style={{fontFamily: 'Menlo, monospace', fontSize: 32, color: tone === 'dark' ? 'rgba(255,255,255,0.6)' : C.gray, opacity: ramp(t, summary.at + 0.2, 0.3)}}>{summary.note}</span> : null}
            <CharDrop text={summary.text} at={summary.at + 0.25} per={0.06} style={{fontFamily: F.display, fontSize: 84, color: fg}} />
          </div>
        </>
      ) : null}
    </Rise>
  );
};

// =====================================================================
// 13. 波形卡 WaveCard
// =====================================================================
/** 深色窗口里一条紫色声波，播放头从左扫到右；下面一排字幕小块按时刻逐个点亮 */
export const WaveCard: React.FC<{file?: string; tags?: string[]; chips?: {time: string; text: string}[]; chipAt?: number[]; at?: number; playAt?: number; playDur?: number; width?: number; seed?: string}> = ({file, tags = [], chips = [], chipAt = [], at = 0, playAt, playDur = 5, width = 1620, seed = 'wave'}) => {
  const t = useSec();
  const N = 240;
  const inner = width - 84;
  const play = ramp(t, playAt ?? at + 0.6, playDur, (p) => p);
  const grow = ramp(t, at + 0.2, 0.9, outExpo);
  // 模拟口播波形：一段一段的句子，中间有气口
  const h = (i: number) => {
    const phrase = Math.sin((i / N) * Math.PI * 9 + random(seed) * 6);
    const env = Math.pow(Math.abs(phrase), 1.25) * (0.6 + 0.4 * random(`${seed}e${Math.floor(i / 9)}`));
    return Math.max(0.03, Math.min(1, env * (0.55 + 0.6 * random(`${seed}${i}`)) * 1.15));
  };
  return (
    <Rise at={at} dy={50} from={0.95} tilt={8} style={{width}}>
      <Float amp={4} rot={0.12}>
        <div style={{borderRadius: 28, overflow: 'hidden', ...surface('dark', true)}}>
          <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 10, padding: '0 26px', background: 'rgba(255,255,255,0.035)', borderBottom: `1px solid ${C.darkLine}`}}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
              <div key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />
            ))}
            <span style={{fontFamily: 'Menlo, monospace', fontSize: 22, color: 'rgba(255,255,255,0.6)', marginLeft: 16}}>{file}</span>
          </div>
          <div style={{padding: '30px 42px 40px'}}>
            <div style={{display: 'flex', gap: 16, marginBottom: 26}}>
              {tags.map((g, i) => (
                <Rise key={i} at={at + 0.3 + i * 0.12} dy={10}>
                  <span style={{display: 'inline-block', fontFamily: F.body, fontWeight: 900, fontSize: 24, padding: '7px 18px', borderRadius: 20, color: i === 0 ? C.white : 'rgba(255,255,255,0.85)', background: i === 0 ? C.violet : 'rgba(255,255,255,0.08)'}}>{g}</span>
                </Rise>
              ))}
            </div>
            <div style={{position: 'relative', height: 190, display: 'flex', alignItems: 'center', gap: 2}}>
              {Array.from({length: N}).map((_, i) => {
                const passed = i / N <= play;
                const local = clamp01(grow * 1.6 - (i / N) * 0.6);
                return <div key={i} style={{flex: 1, height: `${h(i) * 100 * local}%`, borderRadius: 3, background: passed ? '#9B7BFF' : '#6A4BD6', opacity: passed ? 1 : 0.75}} />;
              })}
              <div style={{position: 'absolute', left: play * inner, top: -6, bottom: -6, width: 3, borderRadius: 2, background: C.white, boxShadow: '0 0 14px rgba(255,255,255,0.7)', opacity: play > 0 && play < 1 ? 1 : 0}} />
            </div>
            {chips.length ? (
              <div style={{display: 'flex', gap: 14, marginTop: 30}}>
                {chips.map((c, i) => {
                  const on = ramp(t, chipAt[i] ?? 1e9, 0.3);
                  return (
                    <div key={i} style={{flex: 1, borderRadius: 12, padding: '14px 18px', minHeight: 96, background: `rgba(255,255,255,${lerp(0.04, 0.1, on)})`, border: `1px solid rgba(201,184,246,${on * 0.5})`, opacity: lerp(0.4, 1, on)}}>
                      <div style={{fontFamily: 'Menlo, monospace', fontSize: 18, color: 'rgba(255,255,255,0.5)'}}>{c.time}</div>
                      <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 25, color: C.white, marginTop: 6, lineHeight: 1.25}}>{c.text}</div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      </Float>
    </Rise>
  );
};

// =====================================================================
// 14. 标签块阵列 ChipArray
// =====================================================================
/** 一排半透明玻璃块，按时刻一个个弹出来（适合罗列痛点、条件、类别） */
export const ChipArray: React.FC<{items: string[]; itemAt: number[]; tone?: Tone; size?: number; style?: React.CSSProperties}> = ({items, itemAt, tone = 'dark', size = 56, style}) => {
  const t = useSec();
  return (
    <div style={{display: 'flex', gap: 22, ...style}}>
      {items.map((s, i) => {
        const a = spring(t - (itemAt[i] ?? 1e9), 15, 0.6);
        if (t < (itemAt[i] ?? 1e9)) return <div key={i} style={{width: 0}} />;
        return (
          <div
            key={i}
            style={{
              opacity: clamp01(a * 1.6),
              transform: `translateY(${(1 - a) * 34}px) scale(${lerp(0.9, 1, a)}) translateY(${Math.sin(t * 0.9 + i * 1.3) * 3}px)`,
              padding: `${size * 0.9}px ${size * 0.42}px`,
              borderRadius: 22,
              background: tone === 'dark' ? 'linear-gradient(180deg, rgba(255,255,255,0.13), rgba(255,255,255,0.06))' : 'linear-gradient(180deg, #FFFFFF, #FAFAFD)',
              border: `1px solid ${tone === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(30,22,70,0.07)'}`,
              boxShadow: tone === 'dark' ? '0 24px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18)' : surface('light').boxShadow,
              fontFamily: F.display,
              fontSize: size,
              color: ink(tone),
              whiteSpace: 'pre',
            }}
          >
            {s}
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================
// 14b. 关键词三连 KeyStats
// =====================================================================
/** 几个大关键词并排，先全是暗的，念到哪个哪个点亮，并在下面带出一条小标签和一个数字 */
export const KeyStats: React.FC<{items: {word: string; label?: string; value?: string; unit?: string}[]; itemAt: number[]; at?: number; tone?: Tone; size?: number; width?: number}> = ({items, itemAt, at = 0, tone = 'dark', size = 164, width = 1700}) => {
  const t = useSec();
  const fg = ink(tone);
  return (
    <Rise at={at} dy={0} style={{width, display: 'flex', justifyContent: 'space-between'}}>
      {items.map((it, i) => {
        const on = ramp(t, itemAt[i] ?? 1e9, 0.3);
        const sp = spring(t - (itemAt[i] ?? 1e9), 14, 0.7);
        return (
          <div key={i} style={{width: width / items.length, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{fontFamily: F.display, fontSize: size, lineHeight: 1.1, color: fg, opacity: lerp(0.22, 1, on), filter: on < 1 ? `blur(${(1 - on) * 5}px)` : undefined, transform: `scale(${lerp(0.96, 1, sp)})`}}>{it.word}</div>
            <div style={{width: size * 2, height: 4, borderRadius: 2, marginTop: 24, background: fg, opacity: 0.5, transform: `scaleX(${on})`}} />
            {it.label ? <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 34, color: tone === 'dark' ? 'rgba(255,255,255,0.8)' : C.gray, marginTop: 34, opacity: on, transform: `translateY(${(1 - sp) * 14}px)`}}>{it.label}</div> : null}
            {it.value ? (
              <div style={{display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 14, opacity: clamp01(sp * 1.5), transform: `translateY(${(1 - sp) * 22}px)`}}>
                <span style={{fontFamily: F.display, fontSize: size * 0.68, lineHeight: 1, color: accent(tone)}}>{it.value}</span>
                {it.unit ? <span style={{fontFamily: F.display, fontSize: size * 0.3, color: fg}}>{it.unit}</span> : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </Rise>
  );
};

export {segNodes};
