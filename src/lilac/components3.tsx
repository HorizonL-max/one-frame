// 「紫白卡片风」第三批组件：手机样机、打分卡、三栏选手对比、封面拼贴墙、编号角标。
// 时间参数一律是秒，相对所在 Sequence。
import React from 'react';
import {random} from 'remotion';
import {Float, Media, Rise, clamp01, lerp, outExpo, ramp, spring, useSec, useVary} from './base';
import {C, F, SH, Tone, surface} from './theme';

// =====================================================================
// 15. 手机样机 PhoneMock
// =====================================================================
/** 一台竖屏手机，屏幕内容自己放。tilt=true 时带一点 3D 侧倾（单独展示时用），onLight = 放在白底上 */
export const PhoneMock: React.FC<{width?: number; at?: number; tilt?: boolean; onLight?: boolean; float?: boolean; style?: React.CSSProperties; children?: React.ReactNode}> = ({width = 230, at = 0, tilt = false, onLight = true, float = true, style, children}) => {
  const t = useSec();
  const v = useVary('PhoneMock');
  const side = v.sign('side', 1); // 侧倾朝左还是朝右，属于风味
  const height = width * 1.92;
  const body = (
    <div
      style={{
        width,
        height,
        borderRadius: width * 0.16,
        padding: width * 0.035,
        background: 'linear-gradient(145deg, #3A3A43 0%, #17171B 35%, #0E0E11 100%)',
        boxShadow: `${onLight ? SH.darkOnLight : SH.dark}, inset 0 0 0 2px rgba(255,255,255,0.10), inset 0 2px 0 rgba(255,255,255,0.18)`,
        transform: tilt ? `perspective(1600px) rotateY(${side * (-16 + Math.sin(t * 0.6) * 2)}deg) rotateX(5deg) rotateZ(${side * 1.5}deg)` : undefined,
        position: 'relative',
      }}
    >
      <div style={{width: '100%', height: '100%', borderRadius: width * 0.13, overflow: 'hidden', background: '#0B0B0E', position: 'relative'}}>
        {children}
        <div style={{position: 'absolute', left: '50%', top: width * 0.035, width: width * 0.3, height: width * 0.085, marginLeft: -width * 0.15, borderRadius: width * 0.05, background: '#000'}} />
        {/* 屏幕上一道很淡的斜向反光 */}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 28%)', pointerEvents: 'none'}} />
      </div>
    </div>
  );
  return (
    <Rise at={at} dy={50} from={0.94} style={style}>
      {float ? <Float amp={4} rot={0.15}>{body}</Float> : body}
    </Rise>
  );
};

// =====================================================================
// 16. 打分卡 ScoreCard
// =====================================================================
/** 一张小白卡：大分数 + 单位 + 一行说明。分数会滚动到位 */
export const ScoreCard: React.FC<{value: number; unit?: string; sub?: string; color?: string; at?: number; style?: React.CSSProperties}> = ({value, unit = '分', sub, color = C.violet, at = 0, style}) => {
  const t = useSec();
  const a = spring(t - at, 16, 0.58);
  const n = Math.round(value * ramp(t, at + 0.05, 0.6, outExpo));
  if (t < at) return null;
  return (
    <div style={{display: 'inline-block', borderRadius: 18, padding: '14px 20px 16px', ...surface('light'), opacity: clamp01(a * 1.6), transform: `translateY(${(1 - a) * 20}px) scale(${lerp(0.8, 1, a)})`, transformOrigin: 'left bottom', ...style}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 6}}>
        <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 64, lineHeight: 1, color, fontVariantNumeric: 'tabular-nums'}}>{n}</span>
        <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 26, color}}>{unit}</span>
      </div>
      {sub ? <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 30, color: C.gray, marginTop: 4, whiteSpace: 'pre'}}>{sub}</div> : null}
    </div>
  );
};

/** 绿色圆形对勾 */
export const PassBadge: React.FC<{at: number; size?: number; style?: React.CSSProperties}> = ({at, size = 52, style}) => {
  const t = useSec();
  const a = spring(t - at, 18, 0.5);
  if (t < at) return null;
  return (
    <div style={{width: size, height: size, borderRadius: size / 2, background: C.green, border: '4px solid #fff', boxShadow: '0 6px 16px rgba(20,120,80,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${a})`, ...style}}>
      <svg width={size * 0.5} height={size * 0.4} viewBox="0 0 30 24">
        <path d="M3 12 L11 20 L27 3" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// =====================================================================
// 17. 三栏选手对比 TrioCompare
// =====================================================================
export type Contestant = {
  tag: string; // 一开始显示的名字，比如「选手 A」
  reveal?: string; // 揭晓后的真名
  wide?: React.ReactNode; // 横屏画面
  phone?: React.ReactNode; // 竖屏画面
  score?: number;
  scoreColor?: string;
  scoreSub?: string;
};
/**
 * 三个选手并排：上面一张横屏画面，下面一台手机，左上角一个名字胶囊。
 * revealAt[i] = 第 i 栏揭晓真名的时刻；scoreAt[i] = 出分的时刻；passAt = 全部打勾的时刻。
 * 盲测阶段名字是黑底白字，揭晓后翻成白底黑字。
 */
export const TrioCompare: React.FC<{items: Contestant[]; at?: number; revealAt?: number[]; scoreAt?: number[]; passAt?: number; note?: {text: string; at: number}}> = ({items, at = 0, revealAt = [], scoreAt = [], passAt, note}) => {
  const t = useSec();
  const W = 540;
  const GAP = 80;
  return (
    <div style={{position: 'relative', width: items.length * W + (items.length - 1) * GAP, height: 860}}>
      {items.map((it, i) => {
        const rv = revealAt[i];
        const shown = rv !== undefined && t >= rv;
        const flip = rv === undefined ? 1 : spring(t - rv, 18, 0.55);
        const left = i * (W + GAP);
        return (
          <div key={i} style={{position: 'absolute', left, top: 0, width: W}}>
            <Rise at={at + i * 0.12} dy={40} tilt={7}>
              <Float amp={3} phase={i * 1.7} rot={0.1}>
                <div style={{position: 'relative', height: 304, borderRadius: 20, overflow: 'hidden', ...surface('dark', true)}}>{it.wide ?? <Media label="横屏画面" hue={240 + i * 40} />}</div>
              </Float>
            </Rise>
            <div style={{position: 'absolute', left: (W - 220) / 2, top: 336}}>
              <PhoneMock at={at + 0.2 + i * 0.12} width={220} float={false}>
                {it.phone ?? <Media label="竖屏" hue={200 + i * 30} />}
              </PhoneMock>
            </div>
            {/* 名字胶囊，压在横屏画面左上角 */}
            <Rise at={at + 0.1 + i * 0.12} dy={-14} style={{position: 'absolute', left: 14, top: -26}}>
              <div
                style={{
                  display: 'inline-block',
                  padding: '8px 26px',
                  borderRadius: 30,
                  fontFamily: F.body,
                  fontWeight: 900,
                  fontSize: 38,
                  whiteSpace: 'pre',
                  background: shown ? '#fff' : C.ink,
                  color: shown ? C.ink : '#fff',
                  boxShadow: '0 8px 22px rgba(20,16,50,0.22)',
                  transform: `scale(${shown ? lerp(0.82, 1, flip) : 1})`,
                  transformOrigin: 'left center',
                }}
              >
                {shown ? it.reveal : it.tag}
              </div>
            </Rise>
            {it.score !== undefined && scoreAt[i] !== undefined ? <ScoreCard at={scoreAt[i]} value={it.score} color={it.scoreColor} sub={it.scoreSub} style={{position: 'absolute', left: (W - 220) / 2 - 150, top: 620}} /> : null}
            {passAt !== undefined ? (
              <>
                <PassBadge at={passAt + i * 0.08} style={{position: 'absolute', left: W - 34, top: -18}} />
                <PassBadge at={passAt + 0.12 + i * 0.08} size={46} style={{position: 'absolute', left: (W - 220) / 2 + 190, top: 322}} />
              </>
            ) : null}
          </div>
        );
      })}
      {note && t >= note.at ? (
        <Rise at={note.at} dy={16} style={{position: 'absolute', left: 0, right: 0, top: 792, display: 'flex', justifyContent: 'center'}}>
          <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 30, color: '#fff', background: C.ink, borderRadius: 30, padding: '10px 34px'}}>{note.text}</span>
        </Rise>
      ) : null}
    </div>
  );
};

// =====================================================================
// 18. 封面拼贴墙 CoverWall
// =====================================================================
/** 一摞封面缩略图依次弹出，排成几列（表示「出了很多期」）。order 没指定时由片子种子决定弹出顺序 */
export const CoverWall: React.FC<{images?: string[]; count?: number; cols?: number; cellW?: number; at?: number; stagger?: number; order?: 'row' | 'col' | 'scatter'; tone?: Tone; style?: React.CSSProperties}> = ({images, count = 10, cols = 2, cellW = 300, at = 0, stagger = 0.11, order: orderP, style}) => {
  const t = useSec();
  const v = useVary('CoverWall');
  const order = orderP ?? v.pick('order', ['row', 'col', 'scatter'] as const, 'row');
  const rows = Math.ceil(count / cols);
  const cellH = (cellW * 9) / 16;
  const rank = (i: number) => {
    if (order === 'col') return (i % cols) * rows + Math.floor(i / cols);
    if (order === 'scatter') return Math.floor(random(`cover${i}`) * count);
    return i;
  };
  return (
    <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${cellW}px)`, gap: 12, ...style}}>
      {Array.from({length: count}).map((_, i) => {
        const st = at + rank(i) * stagger;
        const a = spring(t - st, 17, 0.6);
        const tiltZ = (random(`tz${i}`) - 0.5) * 3;
        return (
          <div key={i} style={{width: cellW, height: cellH, borderRadius: 10, overflow: 'hidden', border: '3px solid rgba(255,255,255,0.92)', boxShadow: '0 12px 28px rgba(0,0,0,0.45)', opacity: t < st ? 0 : clamp01(a * 1.8), transform: `translateY(${(1 - a) * 26}px) scale(${lerp(0.8, 1, a)}) rotate(${(1 - a) * tiltZ * 3}deg)`}}>
            {images && images.length ? <Media src={images[i % images.length]} /> : <Media label={`封面 ${i + 1}`} hue={(i * 47) % 360} style={{fontSize: 20}} />}
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================
// 19. 编号角标 NumBadge
// =====================================================================
/** 左上角黑色胶囊：白圆圈里的编号 + 小标题（测评、分段类片子用） */
export const NumBadge: React.FC<{index: number; title: string; at?: number; style?: React.CSSProperties}> = ({index, title, at = 0, style}) => (
  <Rise at={at} dy={-16} style={{position: 'absolute', left: 70, top: 46, ...style}}>
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 20, background: C.ink, borderRadius: 50, padding: '12px 36px 12px 14px', boxShadow: '0 10px 26px rgba(20,16,50,0.28)'}}>
      <span style={{width: 56, height: 56, borderRadius: 28, background: '#fff', color: C.ink, fontFamily: F.body, fontWeight: 900, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{index}</span>
      <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 40, color: '#fff', whiteSpace: 'pre'}}>{title}</span>
    </div>
  </Rise>
);
