// 「紫白卡片风」高频组件。时间参数一律是秒，相对所在 Sequence。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharDrop, Float, Rise, Seg, TypeOn, useCanvas, clamp01, inOutCubic, lerp, outBack, outCubic, outExpo, ramp, spring, useSec} from './base';
import {C, F, SH, Tone, accent, ink, surface} from './theme';
import {Scramble} from './components4';

// =====================================================================
// 1. 大数字指标 BigStat
// =====================================================================
/** 小标签 + 超大数字 + 单位 + 一句说明，左侧可带竖条。dim=1 时整体变成未激活的浅灰 */
export const BigStat: React.FC<{
  label?: string;
  value: string;
  unit?: string;
  sub?: string;
  tone?: Tone;
  at?: number;
  dim?: number;
  size?: number;
  bar?: boolean;
  valueColor?: string;
  barColor?: string;
  style?: React.CSSProperties;
}> = ({label, value, unit, sub, tone = 'light', at = 0, dim = 0, size = 150, bar = true, valueColor, barColor, style}) => {
  const t = useSec();
  const a = ramp(t, at, 0.5);
  const pop = spring(t - at - 0.06, 15, 0.62);
  const sub2 = spring(t - at - 0.16);
  if (t < at) return null;
  const fg = ink(tone);
  return (
    <div style={{display: 'flex', gap: 28, opacity: ramp(t, at, 0.3) * lerp(1, 0.26, dim), ...style}}>
      {bar ? <div style={{width: 8, borderRadius: 4, background: dim > 0.5 ? 'transparent' : barColor ?? accent(tone), transform: `scaleY(${a})`, transformOrigin: 'top'}} /> : null}
      <div style={{display: 'flex', flexDirection: 'column', gap: size * 0.06}}>
        {label ? <div style={{fontFamily: F.body, fontWeight: 900, fontSize: size * 0.24, color: tone === 'dark' ? 'rgba(255,255,255,0.7)' : C.gray}}>{label}</div> : null}
        <div style={{display: 'flex', alignItems: 'flex-end', gap: size * 0.1, lineHeight: 1, whiteSpace: 'nowrap'}}>
          <span style={{fontFamily: F.display, fontSize: size, lineHeight: 0.92, color: valueColor ?? accent(tone), display: 'inline-block', transform: `translateY(${(1 - pop) * -size * 0.3}px) scale(${lerp(0.9, 1, pop)})`, transformOrigin: 'left bottom', whiteSpace: 'pre'}}>{value}</span>
          {unit ? <span style={{fontFamily: F.display, fontSize: size * 0.4, color: fg, paddingBottom: size * 0.07}}>{unit}</span> : null}
        </div>
        {sub ? <div style={{fontFamily: F.body, fontWeight: 900, fontSize: size * 0.25, color: fg, marginTop: size * 0.04, opacity: clamp01(sub2 * 1.4), transform: `translateY(${(1 - sub2) * 14}px)`}}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** 旧值划掉 → 箭头 → 新值 */
export const StatShift: React.FC<{fromLabel: string; from: string; fromUnit: string; toLabel: string; to: string; toUnit: string; at?: number; tone?: Tone; gap?: number; hold?: number}> = ({fromLabel, from, fromUnit, toLabel, to, toUnit, at = 0, tone = 'dark', gap = 90, hold = 0.7}) => {
  const t = useSec();
  // hold = 旧值单独停留多久再被划掉
  const strike = ramp(t, at + hold, 0.3, outExpo);
  const arrow = ramp(t, at + hold + 0.2, 0.35);
  const fg = ink(tone);
  return (
    <div style={{display: 'flex', alignItems: 'flex-end', gap, height: 250, whiteSpace: 'nowrap'}}>
      <Rise at={at}>
        <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 34, color: tone === 'dark' ? 'rgba(255,255,255,0.8)' : C.gray, marginBottom: 14}}>{fromLabel}</div>
        <div style={{position: 'relative', display: 'flex', alignItems: 'flex-end', gap: 12, opacity: 1 - strike * 0.55}}>
          <span style={{fontFamily: F.display, fontSize: 150, lineHeight: 0.92, color: tone === 'dark' ? `rgba(255,255,255,${1 - strike * 0.45})` : C.ink}}>{from}</span>
          <span style={{fontFamily: F.display, fontSize: 52, color: tone === 'dark' ? `rgba(255,255,255,${1 - strike * 0.45})` : C.ink, paddingBottom: 10}}>{fromUnit}</span>
          {strike > 0 ? <span style={{position: 'absolute', left: -10, top: '52%', height: 7, width: `calc(${strike * 100}% + ${strike * 20}px)`, background: C.red, borderRadius: 4}} /> : null}
        </div>
      </Rise>
      <div style={{fontFamily: F.body, fontSize: 80, color: fg, opacity: arrow, transform: `translateX(${(1 - arrow) * -30}px)`, paddingBottom: 28}}>→</div>
      <BigStat at={at + hold + 0.35} tone={tone} bar={false} label={toLabel} value={to} unit={toUnit} size={190} />
    </div>
  );
};

// =====================================================================
// 2. 章节卡 ChapterCard
// =====================================================================
const FlipTile: React.FC<{from: string; to: string; at: number}> = ({from, to, at}) => {
  const t = useSec();
  const p = ramp(t, at, 0.34, inOutCubic);
  const face = (_ch: string): React.CSSProperties => ({position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.body, fontWeight: 900, fontSize: 250, color: C.ink, lineHeight: 1});
  const half = (top: boolean): React.CSSProperties => ({position: 'absolute', left: 0, right: 0, top: top ? 0 : '50%', height: '50%', overflow: 'hidden', background: '#fff', borderRadius: top ? '26px 26px 0 0' : '0 0 26px 26px'});
  const inner = (top: boolean): React.CSSProperties => ({position: 'absolute', left: 0, right: 0, top: top ? 0 : '-100%', height: '200%'});
  const changed = from !== to;
  return (
    <div style={{position: 'relative', width: 210, height: 292, perspective: 900}}>
      {/* 下层：上半是新数字，下半是旧数字 */}
      <div style={half(true)}>
        <div style={inner(true)}>
          <div style={face(to)}>{changed ? to : from}</div>
        </div>
      </div>
      <div style={half(false)}>
        <div style={inner(false)}>
          <div style={face(from)}>{from}</div>
        </div>
      </div>
      {changed && p < 0.5 ? (
        <div style={{...half(true), transformOrigin: 'bottom', transform: `rotateX(${-p * 2 * 90}deg)`}}>
          <div style={inner(true)}>
            <div style={face(from)}>{from}</div>
          </div>
        </div>
      ) : null}
      {changed && p >= 0.5 ? (
        <div style={{...half(false), transformOrigin: 'top', transform: `rotateX(${(1 - (p - 0.5) * 2) * 90}deg)`}}>
          <div style={inner(false)}>
            <div style={face(to)}>{to}</div>
          </div>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: '50%', height: 4, marginTop: -2, background: C.dark}} />
    </div>
  );
};

/**
 * 章节卡，三种样子：
 *  number = 深色底，小序号 + 大字逐字落入（fx="scramble" 时改成乱码跳动后定格）
 *  flip   = 深色底，翻页牌从上一个序号翻到这个序号，下面一行「第一步 · 标题」
 *  pill   = 白底，黑色胶囊里放序号和标题
 * out 给了就在那一刻整张向上滑走，露出下面的画面
 */
export const ChapterCard: React.FC<{variant?: 'number' | 'flip' | 'pill'; index: number; lead?: string; title: string | Seg[]; at?: number; out?: number; fx?: 'drop' | 'scramble'}> = ({variant = 'number', index, lead, title, at = 0, out, fx = 'drop'}) => {
  const t = useSec();
  if (t < at) return null;
  const o = out === undefined ? 0 : ramp(t, out, 0.42, inOutCubic);
  if (o >= 1) return null;
  const no = String(index).padStart(2, '0');
  const prev = String(index - 1).padStart(2, '0');
  const a = ramp(t, at, 0.25);
  return (
    <AbsoluteFill style={{background: variant === 'pill' ? C.white : '#121215', transform: `translateY(${-o * 100}%)`, opacity: a, alignItems: 'center', justifyContent: 'center'}}>
      {variant === 'number' ? (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
          <div style={{fontFamily: 'Menlo, monospace', fontSize: 30, color: C.lilac, letterSpacing: 2}}>{no}</div>
          {fx === 'scramble' && typeof title === 'string' ? (
            <Scramble text={title} at={at + 0.08} style={{fontFamily: F.display, fontSize: 156, color: C.white}} />
          ) : (
            <CharDrop text={title} at={at + 0.12} style={{fontFamily: F.display, fontSize: 156, color: C.white}} />
          )}
        </div>
      ) : null}
      {variant === 'flip' ? (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 96, marginTop: -60}}>
          <div style={{display: 'flex', gap: 26}}>
            <FlipTile from={prev[0]} to={no[0]} at={at + 0.25} />
            <FlipTile from={prev[1]} to={no[1]} at={at + 0.25} />
          </div>
          <Rise at={at + 0.32} dy={24}>
            <div style={{fontFamily: F.display, fontSize: 104, color: C.white, whiteSpace: 'pre'}}>
              {lead ? <span style={{color: C.lilac}}>{lead}</span> : null}
              {lead ? <span style={{color: C.lilac, margin: '0 0.5em'}}>·</span> : null}
              {typeof title === 'string' ? title : title.map((s, i) => <span key={i} style={{color: s.color}}>{s.t}</span>)}
            </div>
          </Rise>
        </div>
      ) : null}
      {variant === 'pill' ? (
        <div style={{transform: `scale(${lerp(0.9, 1, ramp(t, at, 0.4, (p) => outBack(p, 1.4)))})`, background: C.ink, borderRadius: 70, padding: '26px 56px', display: 'flex', alignItems: 'center', gap: 30, boxShadow: SH.card}}>
          <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 60, color: C.lilac}}>{no}</span>
          <CharDrop text={title} at={at + 0.15} per={0.05} style={{fontFamily: F.display, fontSize: 76, color: C.white}} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. 步骤导航 StepNav
// =====================================================================
/** 顶部一排步骤胶囊，当前步是黑底白字，其余浅灰 */
export const StepPills: React.FC<{steps: string[]; active: number; at?: number; tone?: Tone}> = ({steps, active, at = 0, tone = 'light'}) => {
  const t = useSec();
  // 窄画布（4:3、竖屏）上整排缩小，保证一行放得下
  const {w} = useCanvas();
  const k = Math.min(1, w / 1920 + 0.06);
  return (
    <div style={{position: 'absolute', left: 60 * k, top: 40, display: 'flex', gap: 14 * k, alignItems: 'center', whiteSpace: 'nowrap'}}>
      {steps.map((s, i) => {
        const on = i === active;
        const a = ramp(t, at + i * 0.04, 0.3);
        return (
          <div
            key={i}
            style={{
              opacity: a,
              display: 'flex',
              gap: 12 * k,
              alignItems: 'baseline',
              padding: `${12 * k}px ${28 * k}px`,
              borderRadius: 40,
              background: on ? (tone === 'dark' ? C.white : C.ink) : 'transparent',
              color: on ? (tone === 'dark' ? C.ink : C.white) : tone === 'dark' ? 'rgba(255,255,255,0.35)' : C.grayDim,
              fontFamily: F.body,
              fontWeight: 900,
              fontSize: 30 * k,
            }}
          >
            <span style={{fontFamily: 'Menlo, monospace', fontSize: 18, fontWeight: 400, opacity: 0.7}}>{String(i + 1).padStart(2, '0')}</span>
            {s}
          </div>
        );
      })}
    </div>
  );
};

/** 左上角标：一段紫色短横表示当前步 + 其余圆点 + 「01 · 标题」 */
export const CornerMark: React.FC<{index: number; total: number; title: string; at?: number; tone?: Tone}> = ({index, total, title, at = 0, tone = 'light'}) => (
  <Rise at={at} dy={-12} style={{position: 'absolute', left: 76, top: 56, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap'}}>
    <div style={{display: 'flex', gap: 9, alignItems: 'center'}}>
      {Array.from({length: total}).map((_, i) => (
        <div key={i} style={{width: i === index - 1 ? 34 : 9, height: 9, borderRadius: 5, background: i === index - 1 ? accent(tone) : tone === 'dark' ? 'rgba(255,255,255,0.25)' : C.grayDim}} />
      ))}
    </div>
    <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 32, color: ink(tone), whiteSpace: 'nowrap'}}>
      {String(index).padStart(2, '0')} · {title}
    </div>
  </Rise>
);

// =====================================================================
// 4. 清单表 ListTable
// =====================================================================
export type Row = {title: string; desc?: string; thumb?: React.ReactNode};
/** 序号 + 步骤 + 缩略图 + 说明。activeAt[i] 是第 i 行被讲到的时刻：讲到的那行高亮，没讲到的是浅灰 */
export const ListTable: React.FC<{title?: string; note?: string; badge?: string; rows: Row[]; activeAt: number[]; at?: number; tone?: Tone; width?: number}> = ({title, note, badge, rows, activeAt, at = 0, tone = 'light', width = 1640}) => {
  const t = useSec();
  const cur = activeAt.reduce((acc, x, i) => (t >= x ? i : acc), -1);
  const fg = ink(tone);
  return (
    <Rise at={at} tilt={7} style={{width, borderRadius: 30, padding: '40px 44px', ...surface(tone)}}>
      {title ? (
        <div style={{display: 'flex', alignItems: 'baseline', gap: 22, marginBottom: 22}}>
          <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 40, color: fg}}>{title}</span>
          {note ? <span style={{fontFamily: F.body, fontWeight: 700, fontSize: 22, color: C.gray}}>{note}</span> : null}
          <span style={{flex: 1}} />
          {badge ? <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 26, color: tone === 'dark' ? C.ink : C.white, background: tone === 'dark' ? C.white : C.ink, borderRadius: 30, padding: '8px 24px'}}>{badge}</span> : null}
        </div>
      ) : null}
      {rows.map((r, i) => {
        const seen = ramp(t, activeAt[i] ?? 1e9, 0.3);
        const on = i === cur ? ramp(t, activeAt[i], 0.25) : 0;
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 30, height: 86, padding: '0 22px', borderRadius: 16, background: on ? (tone === 'dark' ? 'rgba(201,184,246,0.12)' : `rgba(124,84,230,${0.09 * on})`) : 'transparent', opacity: lerp(0.3, 1, seen)}}>
            <span style={{fontFamily: 'Menlo, monospace', fontSize: 20, color: accent(tone), width: 34}}>{String(i + 1).padStart(2, '0')}</span>
            <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 42, color: on ? accent(tone) : fg, width: 430, whiteSpace: 'pre'}}>{r.title}</span>
            <div style={{width: 110, height: 62, borderRadius: 10, overflow: 'hidden', background: tone === 'dark' ? C.darkCard2 : C.lightFill, opacity: seen}}>{r.thumb}</div>
            {r.desc ? <span style={{fontFamily: F.body, fontWeight: 700, fontSize: 28, color: tone === 'dark' ? 'rgba(255,255,255,0.7)' : '#55555C', opacity: seen, transform: `translateX(${(1 - seen) * 16}px)`}}>{r.desc}</span> : null}
          </div>
        );
      })}
    </Rise>
  );
};

// =====================================================================
// 5. 对比双栏 CompareDual
// =====================================================================
/** 小胶囊标签 */
export const Tag: React.FC<{children: React.ReactNode; color?: string; fg?: string; size?: number}> = ({children, color = C.ink, fg = C.white, size = 24}) => (
  <span style={{display: 'inline-block', fontFamily: F.body, fontWeight: 900, fontSize: size, color: fg, background: color, borderRadius: size, padding: `${size * 0.25}px ${size * 0.75}px`, whiteSpace: 'pre'}}>{children}</span>
);

/** 以前/现在两张卡并排，各带一个胶囊标签；下面一排关键词按时刻逐个点亮 */
export const CompareDual: React.FC<{
  left: {tag: string; node: React.ReactNode};
  right: {tag: string; node: React.ReactNode};
  keywords?: string[];
  keywordAt?: number[];
  at?: number;
  rightAt?: number; // 右卡入场的时刻，不给 = 左卡之后 0.18 秒。想让两张卡各跟各的那句话，就单独给
  ghost?: string; // 右卡还没来的时候，在它的位置先画一个虚线空位，里面写这几个字；不给 = 不画
  cardW?: number; // 单张卡的宽高。默认是 16:9 画布的尺寸，4:3 画布用 610 × 500 左右
  cardH?: number;
  gap?: number; // 两张卡的间距
  tagSize?: number;
  tone?: Tone;
}> = ({left, right, keywords = [], keywordAt = [], at = 0, rightAt: rightAtP, ghost, cardW = 870, cardH = 490, gap = 60, tagSize = 24, tone = 'light'}) => {
  const t = useSec();
  const rightAt = rightAtP ?? at + 0.18;
  const card: React.CSSProperties = {width: cardW, height: cardH, borderRadius: 24, overflow: 'hidden', ...surface(tone)};
  const ghostOn = ghost ? ramp(t, at + 0.25, 0.3) * (1 - ramp(t, rightAt - 0.05, 0.2)) : 0;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56}}>
      <div style={{display: 'flex', gap}}>
        {/* keep：两张卡先后入场，各自的位置从一开始就占好，后来的不会把先来的挤走 */}
        <Rise at={at} keep>
          <div style={{marginBottom: 18}}>
            <Tag size={tagSize}>{left.tag}</Tag>
          </div>
          <Float phase={0}>
            <div style={card}>{left.node}</div>
          </Float>
        </Rise>
        <div style={{position: 'relative'}}>
          {ghostOn > 0 ? (
            <div style={{position: 'absolute', left: 0, bottom: 0, width: cardW, height: cardH, boxSizing: 'border-box', borderRadius: 24, border: `3px dashed ${tone === 'dark' ? 'rgba(255,255,255,0.22)' : 'rgba(20,20,23,0.18)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.body, fontWeight: 900, fontSize: tagSize * 1.5, color: tone === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(20,20,23,0.26)', opacity: ghostOn}}>{ghost}</div>
          ) : null}
          <Rise at={rightAt} keep>
            <div style={{marginBottom: 18}}>
              <Tag size={tagSize} color={accent(tone)} fg={tone === 'dark' ? C.ink : C.white}>
                {right.tag}
              </Tag>
            </div>
            <Float phase={2.2}>
              <div style={card}>{right.node}</div>
            </Float>
          </Rise>
        </div>
      </div>
      <div style={{display: keywords.length ? 'flex' : 'none', gap: 64}}>
        {keywords.map((k, i) => {
          const on = ramp(t, keywordAt[i] ?? 1e9, 0.22);
          return (
            <div key={i} style={{position: 'relative', fontFamily: F.display, fontSize: 76, color: ink(tone), opacity: lerp(0.14, 1, on), transform: `translateY(${(1 - on) * 6}px)`}}>
              {k}
              <div style={{position: 'absolute', left: 0, bottom: -10, height: 6, borderRadius: 3, width: `${on * 100}%`, background: ink(tone)}} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// =====================================================================
// 6. 窗口样机 WindowMock
// =====================================================================
/** 带三个圆点的窗口：标题在左，状态标签在右，内容自己放 */
export const WindowMock: React.FC<{title?: string; tag?: string; tone?: Tone; at?: number; width?: number; height?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({title, tag, tone = 'dark', at = 0, width = 1134, height = 730, style, children}) => {
  const dark = tone === 'dark';
  return (
    <Rise at={at} dy={56} from={0.95} tilt={9} style={{width, height, ...style}}>
      <Float amp={4} rot={0.15} style={{width: '100%', height: '100%'}}>
        {/* 卡片下面一团很淡的紫色环境光 */}
        <div style={{position: 'absolute', left: '8%', right: '8%', bottom: -30, height: 120, borderRadius: '50%', background: 'rgba(124,84,230,0.22)', filter: 'blur(60px)'}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: 30, overflow: 'hidden', display: 'flex', flexDirection: 'column', ...surface(tone, true)}}>
          <div style={{height: 58, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 12, padding: '0 28px', background: dark ? 'rgba(255,255,255,0.035)' : 'rgba(20,20,40,0.03)', borderBottom: `1px solid ${dark ? C.darkLine : C.lightLine}`}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{width: 13, height: 13, borderRadius: 7, background: i === 0 ? C.lilac : dark ? 'rgba(255,255,255,0.22)' : 'rgba(20,20,23,0.16)'}} />
            ))}
            <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 26, color: ink(tone), marginLeft: 16}}>{title}</span>
            <span style={{flex: 1}} />
            {tag ? <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 24, color: accent(tone)}}>{tag}</span> : null}
          </div>
          <div style={{flex: 1, position: 'relative'}}>{children}</div>
        </div>
      </Float>
    </Rise>
  );
};
/** 窗口里的输入框：标签 + 右侧小注 + 打字内容。end 是打完的时刻 */
export const TypeBox: React.FC<{label: string; note?: string; text: string; at: number; end: number; style?: React.CSSProperties}> = ({label, note, text, at, end, style}) => {
  const t = useSec();
  const glow = ramp(t, end, 0.3);
  return (
    <div style={{borderRadius: 18, border: `2px solid rgba(255,255,255,${lerp(0.2, 0.75, glow)})`, background: 'linear-gradient(180deg, rgba(255,255,255,0.055), rgba(255,255,255,0.02))', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 10px 30px rgba(0,0,0,0.25)${glow > 0 ? `, 0 0 ${glow * 40}px rgba(201,184,246,${glow * 0.25})` : ''}`, padding: '30px 36px', ...style}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.body, fontWeight: 900, fontSize: 26, marginBottom: 18}}>
        <span style={{color: C.lilac}}>{label}</span>
        <span style={{color: 'rgba(255,255,255,0.45)'}}>{note}</span>
      </div>
      <TypeOn text={text} at={at} per={(end - at) / Array.from(text).length} caret caretColor={C.lilac} style={{fontFamily: F.body, fontWeight: 900, fontSize: 34, lineHeight: 1.62, color: C.white}} />
    </div>
  );
};

/** 一排打勾项，按时刻逐个出现 */
export const CheckRow: React.FC<{items: string[]; itemAt: number[]; tone?: Tone; style?: React.CSSProperties}> = ({items, itemAt, tone = 'dark', style}) => {
  const t = useSec();
  return (
    <div style={{display: 'flex', gap: 44, alignItems: 'center', fontFamily: F.body, fontWeight: 900, fontSize: 32, color: ink(tone), ...style}}>
      {items.map((s, i) => {
        const a = ramp(t, itemAt[i] ?? 1e9, 0.3);
        return (
          <span key={i} style={{opacity: a, transform: `translateY(${(1 - a) * 10}px)`, display: 'inline-flex', alignItems: 'center', gap: 12}}>
            {s}
            <svg width="30" height="24" viewBox="0 0 30 24">
              <path d="M3 12 L11 20 L27 3" fill="none" stroke={ink(tone)} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40" strokeDashoffset={40 * (1 - ramp(t, (itemAt[i] ?? 1e9) + 0.1, 0.3))} />
            </svg>
          </span>
        );
      })}
    </div>
  );
};

// =====================================================================
// 7. 模糊金句 BlurQuote
// =====================================================================
/** 包住当前画面：到 at 时画面原地模糊变淡，金句逐字落在正中；out 时金句也模糊退场 */
export const BlurQuote: React.FC<{text: string | Seg[]; at: number; out?: number; tone?: Tone; size?: number; children?: React.ReactNode}> = ({text, at, out, tone = 'light', size = 120, children}) => {
  const t = useSec();
  const p = ramp(t, at, 0.35, inOutCubic);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: p > 0 ? `blur(${p * 20}px)` : undefined, opacity: lerp(1, tone === 'dark' ? 0.4 : 0.5, p), transform: `scale(${1 + p * 0.03})`}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <Rise at={at} out={out} dy={0} dur={0.01}>
          <CharDrop text={text} at={at + 0.05} per={0.08} style={{fontFamily: F.display, fontSize: size, color: ink(tone)}} />
        </Rise>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 8. 评论区引导 CommentCTA
// =====================================================================
/** 白色圆角条：「感兴趣的评论区扣」+ 大号关键词 */
export const CommentPill: React.FC<{lead?: string; word: string; at?: number; out?: number; style?: React.CSSProperties}> = ({lead = '感兴趣的评论区扣', word, at = 0, out, style}) => {
  const t = useSec();
  const s = spring(t - at, 15, 0.6);
  return (
    <Rise at={at} out={out} dy={0} from={1} style={{display: 'inline-block', ...style}}>
      <div style={{transform: `scale(${lerp(0.86, 1, s)})`, transformOrigin: 'left center', display: 'inline-flex', alignItems: 'center', gap: 26, background: C.white, borderRadius: 30, padding: '0 40px', height: 124, border: '1px solid rgba(255,255,255,0.6)', boxShadow: `${SH.dark}, inset 0 1px 0 #fff`}}>
        <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 34, color: '#55555C', whiteSpace: 'pre'}}>{lead}</span>
        <CharDrop text={word} at={at + 0.25} per={0.06} style={{fontFamily: F.display, fontSize: 88, color: C.violet, lineHeight: 1}} />
      </div>
    </Rise>
  );
};

/** 评论输入框：打出关键词，光标移过去点「发送」，按钮变紫 */
export const CommentInput: React.FC<{word: string; at?: number; placeholder?: string}> = ({word, at = 0, placeholder = '评论区'}) => {
  const t = useSec();
  const typeEnd = at + 0.3 + Array.from(word).length * 0.09;
  const move = ramp(t, typeEnd, 0.5, inOutCubic);
  const click = clamp01((t - typeEnd - 0.5) / 0.14);
  const pressed = click > 0 && click < 1 ? 0.94 : 1;
  const sent = t >= typeEnd + 0.56;
  return (
    <Rise at={at} dy={30} style={{position: 'relative', width: 560}}>
      <div style={{height: 100, borderRadius: 50, ...surface('light'), display: 'flex', alignItems: 'center', padding: '0 14px 0 40px', gap: 18}}>
        <span style={{fontFamily: F.body, fontWeight: 700, fontSize: 22, color: C.gray}}>{placeholder}</span>
        <TypeOn text={word} at={at + 0.3} per={0.09} style={{fontFamily: F.body, fontWeight: 900, fontSize: 44, color: C.ink}} />
        <span style={{flex: 1}} />
        <div style={{height: 68, padding: '0 34px', borderRadius: 34, background: sent ? C.violet : C.ink, color: C.white, fontFamily: F.body, fontWeight: 900, fontSize: 26, display: 'flex', alignItems: 'center', transform: `scale(${pressed})`}}>发送</div>
      </div>
      <svg width="44" height="52" viewBox="0 0 22 26" style={{position: 'absolute', left: lerp(620, 462, move), top: lerp(170, 52, move), opacity: ramp(t, typeEnd - 0.1, 0.2), filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.3))'}}>
        <path d="M2 2 L2 20 L7 15.5 L10.5 23.5 L13.8 22 L10.4 14.2 L17 14 Z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </Rise>
  );
};

// =====================================================================
// 附带：数据浮卡、带左竖条的一句话
// =====================================================================
/** 后台数据浮卡：标题 + 几个指标 + 一条走势线 */
export const StatCard: React.FC<{title: string; note?: string; items: {k: string; v: string; hot?: boolean}[]; at?: number; out?: number; style?: React.CSSProperties}> = ({title, note, items, at = 0, out, style}) => {
  const t = useSec();
  const draw = ramp(t, at + 0.25, 1.1, outCubic);
  const pts = [0, 0.12, 0.2, 0.1, 0.16, 0.08, 0.12, 0.18, 0.22, 0.34, 0.3, 0.62, 0.48, 0.9, 0.7, 0.55];
  const W = 590;
  const H = 230;
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${(i / (pts.length - 1)) * W},${H - 20 - v * (H - 50)}`).join(' ');
  const s = spring(t - at, 12, 0.7);
  return (
    <Rise at={at} out={out} dy={0} from={1} style={style}>
      <div style={{width: 670, borderRadius: 30, background: 'linear-gradient(180deg, #FFFFFF, #F6F6FA)', border: '1px solid rgba(255,255,255,0.7)', boxShadow: `${SH.dark}, inset 0 1px 0 #fff`, padding: '34px 40px', transform: `perspective(1800px) rotateY(${-7 + Math.sin(t * 0.7) * 1.2}deg) rotateX(${3 + Math.cos(t * 0.6) * 0.8}deg) rotateZ(1.4deg) translateY(${Math.sin(t * 0.9) * 5}px) scale(${lerp(0.8, 1, s)})`}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 26}}>
          <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 36, color: C.ink}}>{title}</span>
          {note ? <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 26, color: C.violet}}>{note}</span> : null}
        </div>
        <div style={{display: 'flex', gap: 18}}>
          {items.map((it, i) => (
            <div key={i} style={{flex: 1, background: C.lightFill, borderRadius: 16, padding: '18px 20px'}}>
              <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 24, color: C.gray, marginBottom: 8}}>{it.k}</div>
              <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 40, color: it.hot ? C.violet : C.ink, whiteSpace: 'pre'}}>{it.v}</div>
            </div>
          ))}
        </div>
        <svg width={W} height={H} style={{marginTop: 22, display: 'block'}}>
          <path d={`${d} L${W},${H} L0,${H} Z`} fill="rgba(20,20,23,0.08)" opacity={draw} />
          <path d={d} fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        </svg>
      </div>
    </Rise>
  );
};

/** 左侧一根细竖条 + 两行字 */
export const BarNote: React.FC<{line1: string; line2?: string; at?: number; out?: number; tone?: Tone; style?: React.CSSProperties}> = ({line1, line2, at = 0, out, tone = 'dark', style}) => (
  <Rise at={at} out={out} style={{display: 'flex', gap: 22, ...style}}>
    <div style={{width: 5, borderRadius: 3, background: accent(tone)}} />
    <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
      <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 38, color: ink(tone)}}>{line1}</span>
      {line2 ? <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 30, color: accent(tone)}}>{line2}</span> : null}
    </div>
  </Rise>
);
