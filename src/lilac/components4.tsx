// 「紫白卡片风」第四批：通用零件。
// 结论胶囊、竖排打勾清单、划掉列表、编号大字列表、三栏能力卡、规则记录表、乱码定格标题、结尾品牌字。
// 时间参数一律是秒，相对所在 Sequence。
import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {CharDrop, Float, Rise, Seg, clamp01, lerp, outExpo, ramp, spring, useSec} from './base';
import {Img} from 'remotion';
import {C, F, Tone, accent, ink, surface} from './theme';

const Mark: React.FC<{ok: boolean; size: number; draw?: number; mono?: boolean; tone?: Tone}> = ({ok, size, draw = 1, mono, tone = 'light'}) => {
  const bg = mono ? ink(tone) : ok ? C.green : C.red;
  const fg = mono && tone === 'dark' ? C.ink : '#fff';
  return (
    <span style={{width: size, height: size, borderRadius: size / 2, background: bg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24">
        {ok ? (
          <path d="M4 12.5 L10 18.5 L20 6" fill="none" stroke={fg} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30" strokeDashoffset={30 * (1 - draw)} />
        ) : (
          <path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke={fg} strokeWidth="3.6" strokeLinecap="round" strokeDasharray="40" strokeDashoffset={40 * (1 - draw)} />
        )}
      </svg>
    </span>
  );
};

// =====================================================================
// 20. 结论胶囊 VerdictPill
// =====================================================================
/** 白色胶囊：绿勾或红叉 + 一句结论。讲完一个点后盖章用 */
export const VerdictPill: React.FC<{ok?: boolean; text: string; at?: number; out?: number; size?: number; style?: React.CSSProperties}> = ({ok = true, text, at = 0, out, size = 36, style}) => {
  const t = useSec();
  const a = spring(t - at, 16, 0.58);
  return (
    <Rise at={at} out={out} dy={0} from={1} style={{display: 'inline-block', ...style}}>
      <div style={{display: 'inline-flex', alignItems: 'center', gap: size * 0.38, padding: `${size * 0.36}px ${size * 0.8}px ${size * 0.36}px ${size * 0.44}px`, borderRadius: size * 1.2, ...surface('light'), transform: `scale(${lerp(0.82, 1, a)})`, transformOrigin: 'left center'}}>
        <Mark ok={ok} size={size * 1.05} draw={ramp(t, at + 0.12, 0.3)} />
        <span style={{fontFamily: F.body, fontWeight: 900, fontSize: size, color: C.ink, whiteSpace: 'pre'}}>{text}</span>
      </div>
    </Rise>
  );
};

// =====================================================================
// 21. 竖排打勾清单 CheckList
// =====================================================================
/**
 * 一列条目，按时刻逐个打勾。itemAt[i] 不给或没到 = 还没勾（灰圆点 + 灰字）。
 * variant: panel = 白卡小清单（带标题，彩色勾）；big = 没有卡片的大字清单（黑勾）
 */
export const CheckList: React.FC<{title?: string; items: string[]; itemAt: (number | undefined)[]; variant?: 'panel' | 'big'; tone?: Tone; at?: number; style?: React.CSSProperties}> = ({title, items, itemAt, variant = 'panel', tone = 'light', at = 0, style}) => {
  const t = useSec();
  const big = variant === 'big';
  const fs = big ? 64 : 34;
  const rows = items.map((s, i) => {
    const st = itemAt[i];
    const on = st === undefined ? 0 : ramp(t, st, 0.25);
    const pop = st === undefined ? 0 : spring(t - st, 18, 0.5);
    return (
      <div key={i} style={{display: 'flex', alignItems: 'center', gap: fs * 0.5, opacity: lerp(big ? 0.22 : 0.4, 1, on)}}>
        {on > 0 ? (
          <span style={{display: 'inline-flex', transform: `scale(${lerp(0.4, 1, pop)})`}}>
            <Mark ok size={fs * (big ? 0.78 : 0.86)} draw={ramp(t, (st ?? 0) + 0.08, 0.25)} mono={big} tone={tone} />
          </span>
        ) : (
          <span style={{width: fs * (big ? 0.78 : 0.86), height: fs * (big ? 0.78 : 0.86), display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>
            <span style={{width: fs * 0.3, height: fs * 0.3, borderRadius: fs, background: tone === 'dark' ? 'rgba(255,255,255,0.5)' : C.grayDim}} />
          </span>
        )}
        <span style={{fontFamily: big ? F.display : F.body, fontWeight: 900, fontSize: fs, color: ink(tone), whiteSpace: 'pre'}}>{s}</span>
      </div>
    );
  });
  if (big) {
    return (
      <Rise at={at} dy={20} style={{display: 'flex', flexDirection: 'column', gap: 30, ...style}}>
        {rows}
      </Rise>
    );
  }
  return (
    <Rise at={at} dy={30} tilt={6} style={style}>
      <Float amp={3}>
        <div style={{display: 'inline-flex', flexDirection: 'column', gap: 22, padding: '30px 40px 34px', borderRadius: 26, ...surface(tone)}}>
          {title ? <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 24, color: C.gray}}>{title}</div> : null}
          {rows}
        </div>
      </Float>
    </Rise>
  );
};

// =====================================================================
// 22. 划掉列表 StrikeList
// =====================================================================
/** 一排「不用做的事」：先全是暗的，念到哪个哪个亮起并被红线划掉，底下垫出一块深色 */
export const StrikeList: React.FC<{items: string[]; itemAt: number[]; at?: number; tone?: Tone; size?: number; vertical?: boolean; style?: React.CSSProperties}> = ({items, itemAt, at = 0, tone = 'dark', size = 46, vertical, style}) => {
  const t = useSec();
  return (
    <Rise at={at} dy={16} style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: size * 0.7, ...style}}>
      {items.map((s, i) => {
        const on = ramp(t, itemAt[i] ?? 1e9, 0.25);
        const cut = ramp(t, (itemAt[i] ?? 1e9) + 0.18, 0.3, outExpo);
        return (
          <div key={i} style={{position: 'relative', padding: `${size * 0.42}px ${size * 0.7}px`, borderRadius: size * 0.4, background: tone === 'dark' ? `rgba(255,255,255,${0.07 * on})` : `rgba(20,20,23,${0.05 * on})`, border: `1px solid rgba(255,255,255,${tone === 'dark' ? 0.1 * on : 0})`}}>
            <span style={{fontFamily: F.display, fontSize: size, color: ink(tone), opacity: lerp(0.3, 1, on) * (1 - cut * 0.35), whiteSpace: 'pre', position: 'relative'}}>
              {s}
              <span style={{position: 'absolute', left: '-3%', top: '52%', height: Math.max(4, size * 0.1), marginTop: -size * 0.05, width: `${cut * 106}%`, background: C.red, borderRadius: 3}} />
            </span>
          </div>
        );
      })}
    </Rise>
  );
};

// =====================================================================
// 23. 编号大字列表 NumberedLines
// =====================================================================
/** 小编号 + 大字，一行一行逐字落下（适合「三类人」「三个原因」这种并列的点） */
export const NumberedLines: React.FC<{items: (string | Seg[])[]; itemAt: number[]; tone?: Tone; size?: number; activeOnly?: boolean; style?: React.CSSProperties}> = ({items, itemAt, tone = 'dark', size = 80, activeOnly, style}) => {
  const t = useSec();
  const cur = itemAt.reduce((acc, x, i) => (t >= x ? i : acc), -1);
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: size * 0.32, ...style}}>
      {items.map((it, i) => {
        if (t < (itemAt[i] ?? 1e9)) return <div key={i} style={{height: size * 1.2}} />;
        const dim = activeOnly && i !== cur ? ramp(t, itemAt[cur], 0.3) : 0;
        return (
          <div key={i} style={{display: 'flex', alignItems: 'baseline', gap: size * 0.3, height: size * 1.2, opacity: lerp(1, 0.32, dim)}}>
            <span style={{fontFamily: 'Menlo, monospace', fontSize: size * 0.34, color: accent(tone), opacity: ramp(t, itemAt[i], 0.3)}}>{String(i + 1).padStart(2, '0')}</span>
            <CharDrop text={it} at={itemAt[i] + 0.05} per={0.045} style={{fontFamily: F.display, fontSize: size, lineHeight: 1.1, color: ink(tone)}} />
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================
// 24. 三栏能力卡 FeatureTrio
// =====================================================================
/** 几张并排的小卡（上面一行标题，卡里放画面或示意），依次出现；底部可带一条白色汇总条 */
export const FeatureTrio: React.FC<{items: {title: string; node?: React.ReactNode}[]; itemAt: number[]; summary?: {label: string; lead?: string; value: string; at: number}; tone?: Tone; width?: number; cardH?: number}> = ({items, itemAt, summary, tone = 'dark', width = 1500, cardH = 270}) => {
  const t = useSec();
  const gap = 34;
  const w = (width - gap * (items.length - 1)) / items.length;
  return (
    <div style={{width}}>
      <div style={{display: 'flex', gap}}>
        {items.map((it, i) => (
          <Rise key={i} at={itemAt[i] ?? 1e9} dy={36} tilt={7} style={{width: w}}>
            <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 36, color: ink(tone), marginBottom: 18, whiteSpace: 'pre'}}>{it.title}</div>
            <Float amp={3} phase={i * 1.9} rot={0.1}>
              <div style={{height: cardH, borderRadius: 22, overflow: 'hidden', ...surface('dark', tone === 'light')}}>{it.node}</div>
            </Float>
          </Rise>
        ))}
      </div>
      {summary ? (
        <Rise at={summary.at} dy={24} style={{marginTop: 40, display: 'flex', justifyContent: 'center'}}>
          <div style={{width: width * 0.62, height: 96, borderRadius: 20, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 20, ...surface('light', tone === 'light'), transform: `scale(${lerp(0.94, 1, spring(t - summary.at, 15, 0.6))})`}}>
            <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 32, color: C.ink}}>{summary.label}</span>
            <span style={{flex: 1}} />
            {summary.lead ? <span style={{fontFamily: F.body, fontWeight: 700, fontSize: 26, color: C.gray}}>{summary.lead}</span> : null}
            <span style={{fontFamily: F.display, fontSize: 56, color: C.violet, whiteSpace: 'pre'}}>{summary.value}</span>
          </div>
        </Rise>
      ) : null}
    </div>
  );
};

// =====================================================================
// 25. 规则记录表 RuleLog
// =====================================================================
/** 深色卡里一条条带日期的记录逐条增加（最新一条高亮），旁边一个跟着涨的计数 */
export const RuleLog: React.FC<{file?: string; rows: {date: string; text: string}[]; rowAt: number[]; count?: {label: string; from?: number; to: number; unit: string}; at?: number; width?: number}> = ({file, rows, rowAt, count, at = 0, width = 900}) => {
  const t = useSec();
  const cur = rowAt.reduce((acc, x, i) => (t >= x ? i : acc), -1);
  const prog = rows.length ? clamp01((cur + 1) / rows.length) : 1;
  return (
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 70}}>
      {count ? (
        <Rise at={at + 0.2} dy={20} style={{paddingBottom: 30}}>
          <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 30, color: 'rgba(255,255,255,0.7)'}}>{count.label}</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 10}}>
            <span style={{fontFamily: F.display, fontSize: 150, lineHeight: 1, color: C.lilac, fontVariantNumeric: 'tabular-nums'}}>{Math.round(lerp(count.from ?? 0, count.to, prog))}</span>
            <span style={{fontFamily: F.display, fontSize: 50, color: C.white}}>{count.unit}</span>
          </div>
        </Rise>
      ) : null}
      <Rise at={at} dy={46} tilt={7} style={{width}}>
        <Float amp={3}>
          <div style={{borderRadius: 24, overflow: 'hidden', minHeight: 560, ...surface('dark', false)}}>
            {file ? <div style={{padding: '22px 34px', fontFamily: 'Menlo, monospace', fontSize: 22, color: 'rgba(255,255,255,0.5)', borderBottom: `1px solid ${C.darkLine}`}}>{file}</div> : null}
            <div style={{padding: '14px 14px 20px'}}>
              {rows.map((r, i) => {
                if (t < (rowAt[i] ?? 1e9)) return null;
                const a = spring(t - rowAt[i], 16, 0.7);
                return (
                  <div key={i} style={{display: 'flex', alignItems: 'baseline', gap: 26, padding: '15px 20px', borderRadius: 12, background: i === cur ? `rgba(201,184,246,${0.13 * clamp01(a)})` : 'transparent', opacity: clamp01(a * 1.6), transform: `translateY(${(1 - a) * 16}px)`}}>
                    <span style={{fontFamily: 'Menlo, monospace', fontSize: 22, color: 'rgba(255,255,255,0.45)', width: 70}}>{r.date}</span>
                    <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 30, color: C.white}}>{r.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Float>
      </Rise>
    </div>
  );
};

// =====================================================================
// 26. 乱码定格标题 Scramble
// =====================================================================
const POOL = '流辑动水剪布自画字面白稿帧轨卡镜片声色光码屏点线块格层';
/** 文字先是一串跳动的乱字（灰色），从左到右逐个定格成正确的字（变成正色） */
export const Scramble: React.FC<{text: string; at?: number; dur?: number; style?: React.CSSProperties; dimColor?: string}> = ({text, at = 0, dur = 0.7, style, dimColor = 'rgba(255,255,255,0.4)'}) => {
  const t = useSec();
  const f = useCurrentFrame();
  const chars = Array.from(text);
  if (t < at) return null;
  return (
    <span style={{display: 'inline-block', whiteSpace: 'pre', ...style}}>
      {chars.map((ch, i) => {
        const lock = at + 0.12 + (i / Math.max(1, chars.length - 1)) * dur;
        const done = t >= lock;
        const pick = ch === ' ' ? ' ' : Array.from(POOL)[Math.floor(random(`sc${i}-${Math.floor(f / 2)}`) * POOL.length)];
        const pop = spring(t - lock, 20, 0.55);
        return (
          <span key={i} style={{display: 'inline-block', color: done ? undefined : dimColor, transform: done ? `scale(${lerp(1.12, 1, pop)})` : undefined, opacity: ramp(t, at + i * 0.02, 0.1)}}>
            {done ? ch : pick}
          </span>
        );
      })}
    </span>
  );
};

// =====================================================================
// 27. 结尾品牌字 EndBrand
// =====================================================================
/** 片尾一行大字（中间可以有一段变色），下面可带一行小字 */
export const EndBrand: React.FC<{text: string | Seg[]; sub?: string; at?: number; tone?: Tone; size?: number}> = ({text, sub, at = 0, tone = 'light', size = 120}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: size * 0.3}}>
    <CharDrop text={text} at={at} per={0.05} style={{fontFamily: F.display, fontSize: size, color: ink(tone)}} />
    {sub ? (
      <Rise at={at + 0.7} dy={14}>
        <span style={{fontFamily: F.body, fontWeight: 900, fontSize: size * 0.3, color: tone === 'dark' ? 'rgba(255,255,255,0.7)' : C.gray}}>{sub}</span>
      </Rise>
    ) : null}
  </div>
);

// =====================================================================
// 28. 镜头小格 ShotStrip
// =====================================================================
/** 一排小格子依次弹出，表示「把一条片子拆成一个个镜头」。给 images 就放缩略图，否则是色块 */
export const ShotStrip: React.FC<{count?: number; images?: string[]; at?: number; stagger?: number; cellW?: number; gap?: number; tone?: Tone}> = ({count = 6, images, at = 0, stagger = 0.07, cellW = 58, gap = 8, tone = 'dark'}) => {
  const t = useSec();
  return (
    <div style={{display: 'flex', gap}}>
      {Array.from({length: count}).map((_, i) => {
        const a = spring(t - at - i * stagger, 18, 0.6);
        return (
          <div key={i} style={{width: cellW, height: cellW * 0.62, borderRadius: 7, overflow: 'hidden', background: i % 3 === 1 ? accent(tone) : tone === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(20,20,23,0.12)', opacity: clamp01(a * 2), transform: `translateY(${(1 - a) * -18}px) scale(${lerp(0.6, 1, a)})`}}>
            {images && images.length ? <Img src={images[i % images.length]} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : null}
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================
// 29. 播放器卡 PlayerCard
// =====================================================================
/** 一张带标签和进度条的视频卡。两张上下或左右摆在一起，就是「和原片逐帧对比」 */
export const PlayerCard: React.FC<{label: string; labelColor?: string; width?: number; at?: number; playAt?: number; playDur?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({label, labelColor = C.ink, width = 700, at = 0, playAt, playDur = 6, children, style}) => {
  const t = useSec();
  const p = ramp(t, playAt ?? at + 0.4, playDur, (x) => x);
  return (
    <Rise at={at} dy={40} tilt={7} style={{width, ...style}}>
      <div style={{position: 'relative', borderRadius: 20, overflow: 'hidden', ...surface('dark', true)}}>
        <div style={{height: (width * 9) / 16}}>{children}</div>
        <div style={{position: 'absolute', left: 16, top: 14, fontFamily: F.body, fontWeight: 900, fontSize: 24, color: '#fff', background: labelColor, borderRadius: 20, padding: '5px 18px'}}>{label}</div>
        <div style={{height: 8, background: 'rgba(255,255,255,0.12)'}}>
          <div style={{width: `${p * 100}%`, height: '100%', background: C.lilac}} />
        </div>
        <div style={{position: 'absolute', top: 0, bottom: 8, left: `${p * 100}%`, width: 2, background: 'rgba(255,255,255,0.75)', opacity: p > 0 && p < 1 ? 1 : 0}} />
      </div>
    </Rise>
  );
};

// =====================================================================
// 30. 对应列表 MatchList
// =====================================================================
/** 左边一句话，箭头，右边对应的画面：一行行出现。hitAt 给了就在那一刻给每行打一个「卡点」标记 */
export const MatchList: React.FC<{rows: {text: string; name: string; thumb?: React.ReactNode}[]; rowAt: number[]; hitAt?: number; width?: number; tone?: Tone}> = ({rows, rowAt, hitAt, width = 1240, tone = 'dark'}) => {
  const t = useSec();
  return (
    <div style={{width, display: 'flex', flexDirection: 'column', gap: 26}}>
      {rows.map((r, i) => {
        const st = rowAt[i] ?? 1e9;
        if (t < st) return <div key={i} style={{height: 170}} />;
        const arrow = ramp(t, st + 0.25, 0.3);
        const right = spring(t - st - 0.4, 15, 0.65);
        const hit = hitAt === undefined ? 0 : spring(t - hitAt - i * 0.12, 18, 0.5);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', height: 170, gap: 26}}>
            <Rise at={st} dy={20} style={{flex: 1}}>
              <div style={{borderRadius: 18, padding: '26px 30px', background: tone === 'dark' ? 'rgba(255,255,255,0.07)' : C.lightFill, border: `1px solid ${tone === 'dark' ? 'rgba(255,255,255,0.1)' : 'transparent'}`, fontFamily: F.body, fontWeight: 900, fontSize: 34, color: ink(tone)}}>{r.text}</div>
            </Rise>
            <svg width="90" height="24" viewBox="0 0 90 24" style={{opacity: arrow, flexShrink: 0}}>
              <path d="M2 12 H80 M68 3 L82 12 L68 21" fill="none" stroke={accent(tone)} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="120" strokeDashoffset={120 * (1 - arrow)} />
            </svg>
            <div style={{position: 'relative', width: 300, flexShrink: 0, opacity: clamp01(right * 1.6), transform: `translateX(${(1 - right) * 30}px) scale(${lerp(0.92, 1, right)})`}}>
              <div style={{height: 130, borderRadius: 14, overflow: 'hidden', ...surface('light', tone === 'light')}}>{r.thumb}</div>
              <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 24, color: accent(tone), marginTop: 8}}>{r.name}</div>
              {hitAt !== undefined && t >= hitAt + i * 0.12 ? (
                <div style={{position: 'absolute', right: -18, top: -16, fontFamily: F.body, fontWeight: 900, fontSize: 22, color: C.ink, background: C.lilac, borderRadius: 16, padding: '4px 14px', transform: `scale(${hit})`}}>卡点 ✓</div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================
// 31. 成片缩略卡 VideoThumb
// =====================================================================
/** 一张「成片」小卡：缩略图 + 播放角标 + 时长。pick=1 时带紫色选中框（被挑中） */
export const VideoThumb: React.FC<{src?: string; width?: number; dur?: string; label?: string; pick?: number; hue?: number}> = ({src, width = 360, dur = '01:27', label, pick = 0, hue = 260}) => (
  <div style={{position: 'relative', width, height: (width * 9) / 16, borderRadius: width * 0.045, overflow: 'hidden', boxShadow: `0 ${width * 0.04}px ${width * 0.12}px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.12)${pick > 0 ? `, 0 0 0 ${pick * 6}px ${C.lilac}, 0 0 ${pick * 50}px rgba(201,184,246,0.55)` : ''}`, transform: `scale(${1 + pick * 0.07})`}}>
    {src ? <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <div style={{width: '100%', height: '100%', background: `linear-gradient(135deg, hsl(${hue} 30% 26%), hsl(${hue + 40} 24% 12%))`}} />}
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
    <div style={{position: 'absolute', left: width * 0.04, bottom: width * 0.035, width: width * 0.1, height: width * 0.1, borderRadius: width, background: 'rgba(255,255,255,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: 0, height: 0, borderLeft: `${width * 0.035}px solid ${C.ink}`, borderTop: `${width * 0.022}px solid transparent`, borderBottom: `${width * 0.022}px solid transparent`, marginLeft: width * 0.008}} />
    </div>
    <div style={{position: 'absolute', right: width * 0.04, bottom: width * 0.04, fontFamily: 'Menlo, monospace', fontSize: width * 0.05, color: '#fff', background: 'rgba(0,0,0,0.55)', borderRadius: width * 0.02, padding: `${width * 0.006}px ${width * 0.02}px`}}>{dur}</div>
    {label ? <div style={{position: 'absolute', left: width * 0.04, top: width * 0.035, fontFamily: F.body, fontWeight: 900, fontSize: width * 0.055, color: '#fff', background: 'rgba(0,0,0,0.55)', borderRadius: width * 0.03, padding: `${width * 0.006}px ${width * 0.03}px`}}>{label}</div> : null}
  </div>
);

// =====================================================================
// 32. 代码搭画面 CodeBuild
// =====================================================================
const bez = (u: number, p0: number, p1: number, p2: number, p3: number) => {
  const v = 1 - u;
  return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3;
};

/**
 * 左边一个代码窗口，右边一块画面：代码每亮起一行，就有一道光从这一行冲进右边画面，
 * 打在 targets[i] 的位置炸开，pieces[i] 从光里出来（pieces 自己用绝对定位摆在画面里）。
 * lineAt[i] = 第 i 行亮起的时刻。beam={false} 可以关掉光效。
 */
export const CodeBuild: React.FC<{
  title?: string;
  tag?: string;
  lines: string[];
  lineAt: number[];
  pieces: React.ReactNode[];
  targets?: {x: number; y: number}[]; // 每道光打在右边画面里的哪个位置（画面左上角为原点）
  at?: number;
  codeW?: number;
  viewW?: number;
  height?: number;
  fontSize?: number;
  viewTone?: Tone;
  beam?: boolean;
  fly?: number; // 光飞过去用多久（秒）
}> = ({title, tag, lines, lineAt, pieces, targets, at = 0, codeW = 600, viewW = 600, height = 560, fontSize = 25, viewTone = 'light', beam = true, fly = 0.34}) => {
  const t = useSec();
  const GAP = 34;
  const HEAD = 54;
  const ROW = Math.round(fontSize * 1.3) + 18;
  const RGAP = 6;
  const total = lines.length * ROW + (lines.length - 1) * RGAP;
  const top0 = HEAD + (height - HEAD - total) / 2;
  const lineY = (i: number) => top0 + i * (ROW + RGAP) + ROW / 2;
  const cur = lineAt.reduce((acc, x, i) => (t >= x ? i : acc), -1);
  const delay = beam ? fly : 0.1;
  // 右边画面在被击中时的整体亮一下
  const hitGlow = lineAt.reduce((acc, x) => Math.max(acc, t >= x + fly ? 1 - clamp01((t - x - fly) / 0.45) : 0), 0);
  const shake = beam ? hitGlow * hitGlow : 0;
  const shx = Math.sin(t * 95) * 7 * shake;
  const shy = Math.cos(t * 83) * 5 * shake;
  return (
    <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: GAP, width: codeW + GAP + viewW, height}}>
      <Rise at={at} dy={46} tilt={7} style={{width: codeW}}>
        <div style={{height, borderRadius: 26, overflow: 'hidden', position: 'relative', ...surface('dark', true)}}>
          <div style={{height: HEAD, display: 'flex', alignItems: 'center', gap: 10, padding: '0 24px', background: 'rgba(255,255,255,0.035)', borderBottom: `1px solid ${C.darkLine}`}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{width: 12, height: 12, borderRadius: 6, background: i === 0 ? C.lilac : 'rgba(255,255,255,0.22)'}} />
            ))}
            <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 22, color: '#fff', marginLeft: 12}}>{title}</span>
            <span style={{flex: 1}} />
            {tag ? <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 20, color: C.lilac}}>{tag}</span> : null}
          </div>
          {lines.map((ln, i) => {
            const st = lineAt[i] ?? 1e9;
            const on = ramp(t, st, 0.18);
            const isCur = i === cur;
            const sweep = clamp01((t - st) / 0.22); // 一道亮光从左扫到右
            return (
              <div key={i} style={{position: 'absolute', left: 14, right: 14, top: lineY(i) - ROW / 2, height: ROW, display: 'flex', alignItems: 'center', gap: 14, padding: '0 14px', borderRadius: 10, overflow: 'hidden', background: isCur ? `rgba(201,184,246,${0.18 * on})` : 'transparent', boxShadow: isCur ? `inset 4px 0 0 ${C.lilac}, 0 0 ${26 * on}px rgba(201,184,246,${0.35 * on})` : undefined}}>
                <span style={{fontFamily: 'Menlo, monospace', fontSize: fontSize * 0.7, color: 'rgba(255,255,255,0.28)', width: 26, textAlign: 'right'}}>{i + 1}</span>
                <span style={{fontFamily: 'Menlo, monospace', fontSize, color: isCur ? '#fff' : '#D9D4EC', opacity: lerp(0.28, 1, on), whiteSpace: 'pre'}}>{ln}</span>
                {beam && sweep > 0 && sweep < 1 ? <div style={{position: 'absolute', top: 0, bottom: 0, width: '45%', left: `${-45 + sweep * 145}%`, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.55), rgba(255,255,255,0))'}} /> : null}
              </div>
            );
          })}
        </div>
      </Rise>
      <Rise at={at + 0.15} dy={46} tilt={7} style={{width: viewW}}>
        <div style={{position: 'relative', height, borderRadius: 26, overflow: 'hidden', ...surface(viewTone, true), transform: `translate(${shx}px, ${shy}px) scale(${1 + shake * 0.018})`, boxShadow: `${surface(viewTone, true).boxShadow}, 0 0 0 ${hitGlow * 5}px rgba(201,184,246,${hitGlow * 0.9}), 0 0 ${hitGlow * 120}px rgba(160,120,255,${hitGlow * 0.75})`}}>
          {pieces.map((pc, i) => {
            const st = (lineAt[i] ?? 1e9) + delay;
            if (t < st) return null;
            const q = clamp01((t - st) / 0.4);
            return (
              <Rise key={i} at={st} dy={beam ? 0 : 26} from={beam ? 0.82 : 0.92} dur={0.14} style={{position: 'absolute', inset: 0, filter: q < 1 ? `brightness(${1 + (1 - q) * 1.5}) saturate(${1 + (1 - q) * 0.6})` : undefined}}>
                {pc}
              </Rise>
            );
          })}
          {beam && hitGlow > 0 ? <div style={{position: 'absolute', inset: 0, background: '#E9E0FF', opacity: Math.pow(hitGlow, 3) * 0.55, pointerEvents: 'none'}} /> : null}
        </div>
      </Rise>
      {/* 光效层：盖在两块面板上面 */}
      {beam ? (
        <svg width={codeW + GAP + viewW} height={height} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none', mixBlendMode: 'screen'}}>
          <defs>
            <filter id="cb-blur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
            <radialGradient id="cb-flash">
              <stop offset="0%" stopColor="#fff" stopOpacity="1" />
              <stop offset="35%" stopColor="#D9CCFF" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
            </radialGradient>
          </defs>
          {lineAt.map((st, i) => {
            const tg = targets?.[i] ?? {x: viewW / 2, y: height / 2};
            const x0 = codeW - 18;
            const y0 = lineY(i);
            const x3 = codeW + GAP + tg.x;
            const y3 = tg.y;
            const x1 = x0 + (x3 - x0) * 0.55;
            const x2 = x3 - (x3 - x0) * 0.45;
            const d = `M${x0},${y0} C${x1},${y0} ${x2},${y3} ${x3},${y3}`;
            const p = clamp01((t - st) / fly);
            const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // 先蓄力再冲
            const TAIL = 0.75;
            const headU = clamp01(e * (1 + TAIL));
            const fade = t < st ? 0 : 1 - clamp01((t - st - fly) / 0.12);
            const after = t < st + fly * 0.5 ? 0 : 1 - clamp01((t - st - fly) / 0.4); // 飞过之后留一道渐隐的余光
            const charge = clamp01((t - st) / (fly * 0.45)); // 出发点先亮一下
            const hx = bez(Math.min(1, headU), x0, x1, x2, x3);
            const hy = bez(Math.min(1, headU), y0, y0, y3, y3);
            const k = clamp01((t - st - fly * 0.94) / 0.55); // 击中后的爆开
            const out: React.ReactNode[] = [];
            if (t >= st && fade > 0) {
              const dash = {pathLength: 1, strokeDasharray: `${TAIL} 2`, strokeDashoffset: TAIL - e * (1 + TAIL), fill: 'none', strokeLinecap: 'round' as const};
              out.push(
                <g key={`b${i}`} opacity={fade}>
                  <circle cx={x0} cy={y0} r={20 + charge * 46} fill="url(#cb-flash)" opacity={(1 - charge) * 0.9 + 0.1} />
                  <path d={d} {...dash} stroke="#7C3AED" strokeWidth={64} filter="url(#cb-blur)" />
                  <path d={d} {...dash} stroke="#A78BFA" strokeWidth={30} filter="url(#cb-blur)" />
                  <path d={d} {...dash} stroke={C.lilac} strokeWidth={15} />
                  <path d={d} {...dash} stroke="#fff" strokeWidth={6.5} />
                  {headU < 1 ? <circle cx={hx} cy={hy} r={64} fill="url(#cb-flash)" /> : null}
                  {headU < 1 ? <circle cx={hx} cy={hy} r={11} fill="#fff" /> : null}
                </g>,
              );
            }
            if (after > 0 && t >= st) {
              out.push(<path key={`a${i}`} d={d} fill="none" stroke="#A78BFA" strokeWidth={10} strokeLinecap="round" filter="url(#cb-blur)" opacity={after * 0.7} />);
              out.push(<path key={`a2${i}`} d={d} fill="none" stroke={C.lilac} strokeWidth={2.5} strokeLinecap="round" opacity={after * 0.6} />);
            }
            if (k > 0 && k < 1) {
              const ko = 1 - Math.pow(1 - k, 3);
              out.push(
                <g key={`x${i}`}>
                  <circle cx={x3} cy={y3} r={70 + ko * 300} fill="url(#cb-flash)" opacity={Math.pow(1 - k, 1.5)} />
                  <circle cx={x3} cy={y3} r={40 + ko * 90} fill="#fff" opacity={Math.pow(1 - k, 4) * 0.9} filter="url(#cb-blur)" />
                  <circle cx={x3} cy={y3} r={14 + ko * 170} fill="none" stroke="#fff" strokeWidth={lerp(16, 1, k)} opacity={1 - k} />
                  <circle cx={x3} cy={y3} r={10 + ko * 270} fill="none" stroke={C.lilac} strokeWidth={lerp(9, 1, k)} opacity={(1 - k) * 0.8} />
                  {Array.from({length: 18}).map((_, j) => {
                    const ang = (j / 18) * Math.PI * 2 + random(`sp${i}-${j}`) * 0.5;
                    const far = 110 + random(`sf${i}-${j}`) * 260;
                    const r1 = 20 + ko * far;
                    const r2 = r1 + lerp(70, 6, k);
                    return <line key={j} x1={x3 + Math.cos(ang) * r1} y1={y3 + Math.sin(ang) * r1} x2={x3 + Math.cos(ang) * r2} y2={y3 + Math.sin(ang) * r2} stroke={j % 3 ? C.lilac : '#fff'} strokeWidth={lerp(7, 1.5, k)} strokeLinecap="round" opacity={1 - k} />;
                  })}
                </g>,
              );
            }
            return out;
          })}
        </svg>
      ) : null}
    </div>
  );
};
