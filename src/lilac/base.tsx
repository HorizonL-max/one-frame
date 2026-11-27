// 风格地基：时间工具、字体加载、两套底、字幕条、逐字落入、入场/模糊退场、素材位、卡片墙。
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, Tone} from './theme';

// 时间工具、画布、种子随机是各套风格共用的，在 src/core/base.tsx；这里原样转出，lilac 里的引用不用改。
export * from '../core/base';
import {clamp01, inOutCubic, lerp, outBack, outCubic, outExpo, outQuint, ramp, spring, useCanvas, useSec, useVary} from '../core/base';

// ---------- 字体 ----------
// 模块加载时就把字体装好：每个渲染页面只装一次，任何组件单独用都不会漏。
const fontHandle = delayRender('lilac-fonts');
const addFont = (name: string, file: string, weight?: string) =>
  new FontFace(name, `url(${staticFile('fonts/' + file)})`, weight ? {weight} : undefined).load().then((f) => (document.fonts as unknown as {add: (x: FontFace) => void}).add(f));
// 思源黑体也从文件加载（可变字重 100–900），不靠本机装没装：别的电脑上没装时会悄悄回退成系统黑体
Promise.all([addFont('LilacDisplay', 'HuxiaoboNanshenti-Regular.woff2'), addFont('LilacSub', 'HYQiHeiX4-55W.otf'), addFont('Noto Sans SC', 'NotoSansSC.ttf', '100 900')])
  .then(() => document.fonts.ready)
  .then(() => continueRender(fontHandle))
  .catch(() => continueRender(fontHandle));

// ---------- 素材位 ----------
/** 图片/视频素材位；没给 src 时画一个占位 */
export const Media: React.FC<{src?: string; video?: boolean; label?: string; style?: React.CSSProperties; hue?: number}> = ({src, video, label, style, hue = 258}) => {
  const base: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', display: 'block'};
  if (src) return video ? <OffthreadVideo src={src} muted style={{...base, ...style}} /> : <Img src={src} style={{...base, ...style}} />;
  return (
    <div
      style={{
        ...base,
        background: `linear-gradient(135deg, hsl(${hue} 28% 24%), hsl(${hue + 40} 22% 12%))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'rgba(255,255,255,0.35)',
        fontFamily: F.body,
        fontWeight: 700,
        fontSize: 24,
        ...style,
      }}
    >
      {label ?? '素材位'}
    </div>
  );
};

// ---------- 入场 / 退场 ----------
/** 弹簧上浮入场（位移 + 轻微放大 + 可选前倾）；给了 out 就在那一刻原地模糊淡出（这套风格的主转场） */
export const Rise: React.FC<{
  at?: number;
  out?: number;
  dy?: number;
  dur?: number;
  outDur?: number;
  from?: number;
  tilt?: number;
  keep?: boolean; // 入场前先把位置占着（看不见）。并排的几块先后入场时要开，不然后来的会把先来的挤走，看着像闪了一下
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({at = 0, out, dy = 40, dur = 0.32, outDur = 0.4, from = 0.965, tilt = 0, keep, style, children}) => {
  const t = useSec();
  const a = spring(t - at);
  const fade = ramp(t, at, dur, outCubic);
  const o = out === undefined ? 0 : ramp(t, out, outDur, inOutCubic);
  if (t < at && keep) return <div style={{...style, visibility: 'hidden'}}>{children}</div>;
  if (t < at || o >= 1) return null;
  return (
    <div
      style={{
        opacity: fade * (1 - o),
        transform: `${tilt ? `perspective(1800px) rotateX(${(1 - a) * tilt}deg) ` : ''}translateY(${(1 - a) * dy - o * 14}px) scale(${lerp(from, 1, a) + o * 0.015})`,
        filter: o > 0 ? `blur(${o * 18}px)` : fade < 1 ? `blur(${(1 - fade) * 6}px)` : undefined,
        willChange: 'transform',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** 挪位：到 at 时，这一块用弹簧从原位移动/缩放到新位置（比如大图缩到角落给别的内容让位）。可以连着写几步 */
export const Move: React.FC<{steps: {at: number; x?: number; y?: number; scale?: number; opacity?: number}[]; origin?: string; style?: React.CSSProperties; children: React.ReactNode}> = ({steps, origin = 'left top', style, children}) => {
  const t = useSec();
  let x = 0, y = 0, sc = 1, op = 1;
  for (const st of steps) {
    const p = spring(t - st.at, 11, 0.86);
    x = lerp(x, st.x ?? x, p);
    y = lerp(y, st.y ?? y, p);
    sc = lerp(sc, st.scale ?? sc, p);
    op = lerp(op, st.opacity ?? op, clamp01((t - st.at) / 0.35));
  }
  return <div style={{transform: `translate(${x}px, ${y}px) scale(${sc})`, transformOrigin: origin, opacity: op, ...style}}>{children}</div>;
};

/** 悬浮：很慢的上下漂动加一点点转动，让卡片不是钉死在底上 */
export const Float: React.FC<{amp?: number; phase?: number; rot?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({amp, phase, rot = 0.25, style, children}) => {
  const t = useSec();
  const v = useVary('Float');
  const A = amp ?? v.range('amp', 3.5, 6.5, 5);
  const P = phase ?? v.range('phase', 0, 6.28, 0);
  return <div style={{transform: `translateY(${Math.sin(t * 0.85 + P) * A}px) rotate(${Math.sin(t * 0.6 + P + 1) * rot}deg)`, ...style}}>{children}</div>;
};

// ---------- 文字 ----------
export type Seg = {t: string; color?: string};
const toSegs = (x: string | Seg[]): Seg[] => (typeof x === 'string' ? [{t: x}] : x);

/** 逐字落入：每个字从右上方落到位。per = 每字间隔（秒） */
export const CharDrop: React.FC<{text: string | Seg[]; at?: number; per?: number; style?: React.CSSProperties}> = ({text, at = 0, per = 0.09, style}) => {
  const t = useSec();
  let i = 0;
  return (
    <span style={{display: 'inline-block', whiteSpace: 'pre', ...style}}>
      {toSegs(text).map((s, si) => (
        <span key={si} style={{color: s.color}}>
          {Array.from(s.t).map((ch) => {
            const k = i++;
            const st = at + k * per;
            const e = spring(t - st, 17, 0.72);
            const f = clamp01((t - st) / 0.16);
            return (
              <span key={k} style={{display: 'inline-block', opacity: f, filter: f < 1 ? `blur(${(1 - f) * 5}px)` : undefined, transform: `translate(${(1 - e) * 0.12}em, ${-(1 - e) * 0.5}em)`}}>
                {ch === ' ' ? ' ' : ch}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
};

/** 逐字显现（不位移），用于小标题、打字 */
export const TypeOn: React.FC<{text: string | Seg[]; at?: number; per?: number; caret?: boolean; caretColor?: string; style?: React.CSSProperties}> = ({text, at = 0, per = 0.06, caret, caretColor, style}) => {
  const t = useSec();
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor((t - at) / per) + 1);
  const total = toSegs(text).reduce((a, s) => a + Array.from(s.t).length, 0);
  let i = 0;
  return (
    <span style={style}>
      {toSegs(text).map((s, si) => {
        const chars = Array.from(s.t);
        const shown = chars.filter(() => i++ < n).join('');
        return (
          <span key={si} style={{color: s.color}}>
            {shown}
          </span>
        );
      })}
      {caret && t >= at ? (
        <span style={{display: 'inline-block', width: '0.14em', height: '1em', marginLeft: '0.08em', verticalAlign: '-0.12em', background: caretColor ?? 'currentColor', opacity: n >= total && Math.floor(f / 15) % 2 ? 0 : 1}} />
      ) : null}
    </span>
  );
};

/** 划掉：红线从左划到右，文字变灰 */
export const Strike: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const t = useSec();
  const p = ramp(t, at, 0.28, outExpo);
  return (
    <span style={{position: 'relative', display: 'inline-block', ...style}}>
      <span style={{opacity: 1 - p * 0.68}}>{children}</span>
      <span style={{position: 'absolute', left: '-2%', top: '50%', height: 6, marginTop: -3, width: `${p * 104}%`, background: C.red, borderRadius: 3}} />
    </span>
  );
};

// ---------- 字幕条 ----------
import type {Cue} from '../core/base';
/** 底部黑色胶囊单行字幕，硬切换，不做动画 */
export const Subtitle: React.FC<{cues: Cue[]}> = ({cues}) => {
  const t = useSec();
  const cue = cues.find((c) => t >= c.from && t < c.to);
  if (!cue) return null;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 26}}>
      <div style={{background: '#000', borderRadius: 16, padding: '0 26px', height: 100, display: 'flex', alignItems: 'center', boxShadow: '0 8px 30px rgba(0,0,0,0.25)'}}>
        <span style={{fontFamily: F.sub, color: '#fff', fontSize: 50, letterSpacing: 1, transform: 'skewX(-7deg)', whiteSpace: 'pre'}}>{cue.text}</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 卡片墙 ----------
const MiniCard: React.FC<{seed: number}> = ({seed}) => {
  const dark = random(`d${seed}`) > 0.45;
  const kind = Math.floor(random(`k${seed}`) * 5);
  const fg = dark ? '#fff' : C.ink;
  const ac = dark ? C.lilac : C.violet;
  const soft = dark ? 'rgba(255,255,255,0.14)' : 'rgba(20,20,23,0.10)';
  const bar = (w: number, h = 12, c = soft, k = 0) => <div key={k} style={{width: `${w}%`, height: h, borderRadius: h / 2, background: c}} />;
  return (
    <div style={{width: 440, height: 248, borderRadius: 24, background: dark ? '#1C1C22' : '#F4F4F7', padding: 30, display: 'flex', flexDirection: 'column', gap: 16, boxShadow: '0 20px 50px rgba(0,0,0,0.35)', overflow: 'hidden'}}>
      {kind === 0 && (
        <>
          {bar(40, 12)}
          <div style={{fontFamily: F.display, fontSize: 92, lineHeight: 1, color: ac}}>{Math.floor(random(`n${seed}`) * 90 + 10)}</div>
          {bar(64, 12)}
        </>
      )}
      {kind === 1 && (
        <>
          {bar(52, 18, fg)}
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 14, flex: 1}}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{flex: 1, height: `${25 + random(`b${seed}${i}`) * 70}%`, borderRadius: 8, background: i === 4 ? ac : soft}} />
            ))}
          </div>
        </>
      )}
      {kind === 2 && (
        <>
          {bar(46, 18, fg)}
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{display: 'flex', gap: 12, alignItems: 'center'}}>
              <div style={{width: 20, height: 20, borderRadius: 10, background: i === 1 ? ac : soft}} />
              {bar(40 + random(`l${seed}${i}`) * 40, 12)}
            </div>
          ))}
        </>
      )}
      {kind === 3 && (
        <>
          <div style={{display: 'flex', gap: 14, flex: 1}}>
            <div style={{flex: 1, borderRadius: 14, background: soft}} />
            <div style={{flex: 1, borderRadius: 14, background: ac, opacity: 0.85}} />
          </div>
          {bar(70, 12)}
        </>
      )}
      {kind === 4 && (
        <>
          {bar(34, 12, ac)}
          {bar(86, 26, fg)}
          {bar(60, 26, fg)}
          {bar(48, 12)}
        </>
      )}
    </div>
  );
};

/** 每一排的速度（像素/秒），正负交替 = 相邻两排反向走，快慢也不一样 */
const ROW_SPEED = [34, -22, 46, -30, 26, -40, 30, -18];

/** 斜铺的作品卡片墙：每一排各走各的方向和速度，循环滚动（放在片子任何位置、放多久都不会漂空）。给 images 就用真实截图，否则画示意小卡 */
export const CardWall: React.FC<{
  images?: string[]; // 真实作品截图，不给就画示意小卡
  at?: number; // 这面墙从片子第几秒开始出现（整体纵向漂移从这一刻算起）
  dim?: number; // 压暗程度 0–1
  blur?: number; // 虚化（像素），当背景垫底时用
  speed?: number; // 整体快慢倍数，0 = 静止
  rowSpeeds?: number[]; // 每一排的速度（像素/秒），正负决定方向；不够长会循环使用
  angle?: number; // 整面墙在画面里的旋转角度
  tilt?: number; // 向后躺倒的角度，0 = 正对镜头
  drift?: number; // 整面墙的整体纵向漂移（像素/秒）
  zoom?: number; // 卡片大小
  rows?: number;
  clock?: number; // 自己给「走到第几秒」，不给就跟片子时间走。想让滚动忽快忽慢、中途掉头，就把累计走过的时间算好传进来
  offsetY?: number; // 整面墙沿自己的纵向额外挪多少像素（做「从上往下滑」用）
  streak?: number; // 横向拖影（像素），滚得极快时加一点，0 = 不加
}> = ({images, at = 0, dim = 0.42, blur = 0, speed: speedP, rowSpeeds: rowSpeedsP, angle: angleP, tilt = 46, drift: driftP, zoom = 1.28, rows = 8, clock, offsetY = 0, streak = 0}) => {
  const film = useSec();
  const now = clock ?? film;
  const t = Math.max(0, now - at);
  const streakId = `cw-streak-${React.useId().replace(/:/g, '')}`;
  // 没明确指定的，由片子种子在安全范围内决定
  const v = useVary('CardWall');
  const speed = speedP ?? v.range('speed', 0.75, 1.45, 1);
  const angle = angleP ?? v.pick('angle', [-17, -24, 17, 12], -17);
  const drift = driftP ?? 6 * v.sign('drift');
  const shift = Math.floor(v.range('shift', 0, ROW_SPEED.length, 0));
  const flip = v.sign('flip');
  const rowSpeeds = rowSpeedsP ?? ROW_SPEED.map((_, i) => ROW_SPEED[(i + shift) % ROW_SPEED.length] * flip);
  const cols = 12;
  const W = 480;
  const P = cols * W; // 一排的循环周期
  const mod = (x: number) => ((x % P) + P) % P;
  const card = (i: number, key: string) =>
    images && images.length ? (
      <div key={key} style={{width: 440, height: 248, flexShrink: 0, borderRadius: 24, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.35)'}}>
        <Img src={images[i % images.length]} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
    ) : (
      <div key={key} style={{flexShrink: 0}}>
        <MiniCard seed={i} />
      </div>
    );
  return (
    <AbsoluteFill style={{background: C.dark, overflow: 'hidden'}}>
      {streak > 0 ? (
        <svg width="0" height="0" style={{position: 'absolute'}}>
          <filter id={streakId} x="-5%" y="-20%" width="110%" height="140%">
            <feGaussianBlur stdDeviation={`${streak} 0`} />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill style={{filter: blur ? `blur(${blur}px)` : undefined}}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: P,
            height: rows * 288,
            marginLeft: -P / 2,
            marginTop: (-rows * 288) / 2,
            transform: `perspective(2600px) rotateX(${tilt}deg) rotateZ(${angle}deg) translateY(${Math.min(t, 40) * drift * speed + offsetY}px) scale(${zoom})`,
            display: 'flex',
            flexDirection: 'column',
            gap: 40,
          }}
        >
          {Array.from({length: rows}).map((_, r) => (
            // 每排画两遍首尾相接，位移取模，实现无缝循环
            <div key={r} style={{display: 'flex', gap: 40, width: P * 2, transform: `translateX(${-P + mod((r % 2 ? 150 : -90) + now * rowSpeeds[r % rowSpeeds.length] * speed)}px)`, filter: streak > 0 ? `url(#${streakId})` : undefined}}>
              {[0, 1].map((rep) => Array.from({length: cols}).map((__, c) => card(r * cols + c, `${rep}-${c}`)))}
            </div>
          ))}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(18,18,22,${dim})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

// ---------- 视频背景 ----------
/**
 * 垫在深色底后面的视频背景（交给 Stage 的 backdrop，由 Stage 负责虚化和压暗）。
 * at = 这段视频从片子的第几秒开始播；素材要比镜头长。lift 用来把偏暗的素材提亮一些，虚化后才看得出东西。
 *
 * 什么时候用（风格规则，不是每个深色底都垫视频）：
 *   · 用：画面上只有一句话或一个大数字的「观点镜头」，比如开场结果、前后对比、一节的总结。
 *   · 不用：信息密集的镜头（时间线、表格、窗口、清单），视频背景会和内容抢。
 *   · 不连用：相邻两个镜头不都垫视频；全片垫视频的深色镜头控制在三分之一左右。
 *   · 内容要和这句话有关，但只当气氛，虚化到认不出细节。
 */
export const VideoBackdrop: React.FC<{
  src: string;
  at?: number; // 这段视频从片子的第几秒开始播
  lift?: number; // 提亮
  rate?: number; // 播放速度，画面太静的素材可以加速
  push?: number; // 每秒推近多少（0.02 = 每秒放大 2%），0 = 不推
  pan?: number; // 每秒横向漂移多少像素，正数向左走；不指定时方向由片子种子决定
}> = ({src, at = 0, lift = 1.5, rate = 1, push = 0.022, pan}) => {
  const {fps} = useVideoConfig();
  const t = Math.max(0, useSec() - at);
  const v = useVary('VideoBackdrop');
  const P = pan ?? 16 * v.sign('pan', 1);
  return (
    <Sequence from={Math.round(at * fps)} layout="none">
      <AbsoluteFill style={{transform: `scale(${1.12 + t * push}) translateX(${-t * P}px)`}}>
        <OffthreadVideo src={src} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(${lift}) saturate(1.5)`}} />
      </AbsoluteFill>
    </Sequence>
  );
};

/** 片中某一刻才开始播的视频片段（at = 从片子第几秒开始播）。用在卡片、播放器里 */
export const Clip: React.FC<{src: string; at?: number; rate?: number; style?: React.CSSProperties}> = ({src, at = 0, rate = 1, style}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence from={Math.round(at * fps)} layout="none">
      <OffthreadVideo src={src} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style}} />
    </Sequence>
  );
};

// ---------- 两套底 ----------
/** 画面底。light = 纯白；dark = 近黑，可垫 backdrop（虚化实拍或卡片墙） */
export const Stage: React.FC<{tone: Tone; backdrop?: React.ReactNode; backdropBlur?: number; backdropDim?: number; children?: React.ReactNode}> = ({tone, backdrop, backdropBlur = 36, backdropDim = 0.72, children}) => {
  const t = useSec();
  return (
    <AbsoluteFill style={{background: tone === 'dark' ? C.dark : 'radial-gradient(120% 95% at 50% 0%, #FFFFFF 0%, #F7F7FB 55%, #ECECF4 100%)', overflow: 'hidden'}}>
      {backdrop ? (
        <>
          <AbsoluteFill style={{filter: `blur(${backdropBlur}px)`, transform: `scale(${1.12 + t * 0.004})`}}>{backdrop}</AbsoluteFill>
          <AbsoluteFill style={{background: `rgba(18,18,22,${backdropDim})`}} />
        </>
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

/** 右上角品牌位（放你自己的 logo 图或文字） */
export const Brand: React.FC<{src?: string; text?: string; tone?: Tone}> = ({src, text, tone = 'dark'}) => (
  <div style={{position: 'absolute', right: 36, top: 34, height: 64, display: 'flex', alignItems: 'center'}}>
    {src ? (
      <Img src={src} style={{height: 64}} />
    ) : text ? (
      <span style={{fontFamily: F.display, fontSize: 40, color: tone === 'dark' ? C.white : C.ink}}>{text}</span>
    ) : null}
  </div>
);
