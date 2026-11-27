// 片子骨架（各套风格共用）：逐句时间表、词级锚点、镜头、背景音乐、音效、首帧封面。
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Cue, Shot, clamp01, lerp, ramp, useSec} from './base';
import {Clip as WbClip, useWbGate, useWbWarp} from '../wb';

// =====================================================================
// 逐句时间表 makeTiming
// =====================================================================
/**
 * 把「每句属于第几个镜头、字幕写什么、几秒开口」变成做片要用的几样东西。
 * lines 由 scripts/timing_from_ts.py 从逐句对齐结果生成，重录或改剪后重新生成就行，画面全部跟着对齐。
 *
 *   L(shot, i)  第 shot 个镜头第 i 句开口的时刻
 *   S(shot)     镜头开始：比第一句开口早 lead 秒切进来（第 1 个镜头从 0 开始）
 *   E(shot)     镜头结束：下一个镜头开始的时刻；最后一个镜头到片尾
 *   CUES        字幕，每句显示到下一句开口，最后一句显示到 lastEnd 之后 tail 秒
 */
export type Line = [shot: number, text: string, start: number];
export const makeTiming = (lines: Line[], opts: {total: number; lastEnd: number; lead?: number; tail?: number}) => {
  const {total, lastEnd, lead = 0.12, tail = 0.25} = opts;
  const start = lines.map((l) => l[2]);
  const first = lines[0][0];
  const L = (shot: number, i = 0) => {
    const idx = lines.findIndex(([s]) => s === shot);
    if (idx < 0) throw new Error(`没有第 ${shot} 个镜头`);
    return start[idx + i];
  };
  const S = (shot: number) => (shot === first ? 0 : L(shot) - lead);
  const E = (shot: number) => {
    const next = lines.findIndex(([s]) => s > shot);
    return next < 0 ? total : start[next] - lead;
  };
  const CUES: Cue[] = lines.map(([, text], i) => ({from: start[i], to: i + 1 < start.length ? start[i + 1] : lastEnd + tail, text}));
  return {LINES: lines, START: start, TOTAL: total, LAST_END: lastEnd, L, S, E, CUES};
};

// =====================================================================
// 镜头 SceneAt
// =====================================================================
/**
 * 一个镜头：from 时刻淡入，盖在上一个镜头上面；到 to 之后再留 tail 秒（让下一个镜头淡入盖住它），然后卸载。
 * 每个镜头自成一层（isolation），里面的 zIndex 不会跑到别的镜头上面去。
 * 镜头名 id 会传给种子随机，同一条片子里不同镜头的同一个组件，快慢、方向各不一样。
 *
 * 剪辑工作台：每个镜头同时是工作台里的一张卡（id 就是镜头名），能在时间线上整块挪、拉入出点、关掉。
 * 改动记在 src/wb.json；wb.json 为空时（或不是工作台当前片子时，见 src/wbfilm.tsx）和没接工作台时完全一样。
 */
type SceneProps = {
  from: number;
  to: number;
  id: string;
  fade?: number; // 淡入用几秒，0 = 硬切
  tail?: number; // 结束后多留几秒
  children: React.ReactNode;
};
export const SceneBody: React.FC<SceneProps> = ({from, to, id, fade = 0.28, tail = 0.4, children}) => {
  const t = useSec();
  if (t < from || t >= to + tail) return null;
  return (
    <AbsoluteFill style={{opacity: fade > 0 ? ramp(t, from, fade) : 1, isolation: 'isolate'}}>
      <Shot id={id}>{children}</Shot>
    </AbsoluteFill>
  );
};
/** 入出点换成工作台改过的（没改过就是原样） */
const SceneGate: React.FC<SceneProps> = ({from, to, ...rest}) => {
  const [a, b] = useWbGate(from, to);
  return <SceneBody from={a} to={b} {...rest} />;
};
export const SceneAt: React.FC<SceneProps> = (p) => (
  <WbClip id={p.id}>
    <SceneGate {...p} />
  </WbClip>
);

// =====================================================================
// 背景音乐 Bgm
// =====================================================================
/**
 * 垫在人声下面的背景音乐：开头淡入，最后一句说完稍微抬起来收尾，片尾淡出。
 * 音量是线性倍数（0.5 ≈ -6 dB）。先把音乐文件本身的响度量好：人声约 -16 LUFS 时，
 * 音乐在人声底下落在 -30 LUFS 左右（低 14–15 dB）比较合适；用户嫌小就再抬 3 dB。
 * 选曲：口播片用鼓点稀的（scripts/drums.py 量，每秒打击点 2 个以下），鼓点密的盖人声、听着累。
 */
export const Bgm: React.FC<{
  src: string;
  under?: number; // 人声底下的音量
  tail?: number; // 收尾时抬到多少
  tailAt?: number; // 从第几秒开始抬（一般是最后一句说完）；不给 = 不抬
  tailDur?: number;
  fadeIn?: number;
  fadeOut?: number;
  startFrom?: number; // 从曲子第几秒开始用
}> = ({src, under = 0.5, tail, tailAt, tailDur = 0.35, fadeIn = 0.4, fadeOut = 0.7, startFrom = 0}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const total = durationInFrames / fps;
  // 工作台删段后配乐不跟着跳（连续放），tailAt 是原时间线上的秒数，要换算成删段后的时间
  const warp = useWbWarp();
  const tAt = tailAt === undefined ? undefined : warp.toNew(tailAt);
  return (
    <Audio
      src={src}
      trimBefore={startFrom > 0 ? Math.round(startFrom * fps) : undefined}
      volume={(f) => {
        const sec = f / fps;
        const up = tAt === undefined || tail === undefined ? 0 : ramp(sec, tAt, tailDur);
        const vin = fadeIn > 0 ? clamp01(sec / fadeIn) : 1;
        const vout = fadeOut > 0 ? 1 - clamp01((sec - (total - fadeOut)) / fadeOut) : 1;
        return lerp(under, tail ?? under, up) * vin * vout;
      }}
    />
  );
};

// =====================================================================
// 首帧封面 CoverFrame
// =====================================================================
/**
 * 把封面图盖在片子最开头的几帧（默认 1 帧），平台自动取首帧当封面时就是这张。不挪动片子的时间轴，声音不受影响。
 * 放在片子最外层的最后面（盖在字幕上面）。封面和画面比例不一样时按 cover 裁。
 */
export const CoverFrame: React.FC<{src: string; frames?: number}> = ({src, frames = 1}) => (
  <Sequence durationInFrames={frames} layout="none">
    <AbsoluteFill style={{zIndex: 100}}>
      <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
    </AbsoluteFill>
  </Sequence>
);

// =====================================================================
// 词级锚点 makeWords
// =====================================================================
/**
 * 逐句时间表只能卡到「第几句开口」；要卡到一句话中间的某个词（结论标签落在「直接发」这三个字上），用词级锚点。
 * 数据就是逐句对齐结果 timestamps.json（scripts/timestamps_cpu.py 出的，每句带 words）：
 *
 *   import ts from './timestamps.json';
 *   export const {W, WE} = makeWords(ts);
 *   W('直接发', 8)    8 秒附近（之后）第一次说到「直接发」的开口时刻
 *   WE('感觉', 2)     这个词最后一个字说完的时刻
 *
 * from 写个大概秒数就行（同一个词全片出现多次时用它区分）；找不到、或离 from 超过 far 秒会直接报错，不会悄悄卡错地方。
 * 英文词按字母展开，所以 W('Remotion', 15) 也能查。重录改剪后换一份 timestamps.json，所有锚点跟着走。
 */
export type WordTs = {sentences: {text: string; start: number; end: number; words: {text: string; start: number; end: number}[]}[]};
export const makeWords = (ts: WordTs, opts: {far?: number; back?: number} = {}) => {
  const {far = 6, back = 0.3} = opts;
  const all = ts.sentences.flatMap((s) => s.words.flatMap((w) => [...w.text].map((ch) => ({ch, t: w.start, e: w.end}))));
  const txt = all.map((c) => c.ch).join('');
  const find = (word: string, from: number) => {
    let i = txt.indexOf(word);
    while (i >= 0 && all[i].t < from - back) i = txt.indexOf(word, i + 1);
    if (i < 0) throw new Error(`词锚找不到：${from} 秒之后没有「${word}」`);
    if (all[i].t - from > far) throw new Error(`词锚太远：「${word}」在 ${all[i].t} 秒，离 ${from} 秒超过 ${far} 秒`);
    return i;
  };
  const W = (word: string, from = 0) => all[find(word, from)].t;
  const WE = (word: string, from = 0) => all[find(word, from) + [...word].length - 1].e;
  /** 一句一条字幕：句间停顿短于 join 秒就接到下一句开口，否则说完后再留 hold 秒 */
  const cues = (total: number, join = 0.6, hold = 0.35): Cue[] =>
    ts.sentences.map((s, i) => {
      const nx = ts.sentences[i + 1];
      return {from: s.start, to: nx && nx.start - s.end < join ? nx.start : Math.min(s.end + hold, nx ? nx.start : total), text: s.text};
    });
  return {W, WE, cues};
};

// =====================================================================
// 音效 Sfx
// =====================================================================
/**
 * 一串音效，按秒落在动作上。文件在 public/sfx/（17 条 Freesound CC0 拟音，清单见 public/sfx/来源.md）。
 * 密度参考：20 秒 6–8 处；电平 0.33 以下；换章、数字跳动不配声。
 *   t 动作发生的秒 · f 文件名（不带扩展名）· v 音量 · clip 最多放多长（秒，尾巴 fade 秒淡出）
 */
export type SfxCue = {t: number; f: string; v?: number; clip?: number};
export const Sfx: React.FC<{cues: SfxCue[]; dir?: string; ext?: string; gain?: number; fade?: number}> = ({cues, dir = 'sfx', ext = 'wav', gain = 1, fade = 0.17}) => {
  const {fps} = useVideoConfig();
  return (
    <>
      {cues.map((c, i) => {
        const len = Math.max(1, Math.round((c.clip ?? 1.2) * fps));
        const fd = Math.max(1, Math.round(fade * fps));
        return (
          <Sequence key={i} from={Math.round(c.t * fps)} durationInFrames={len} layout="none">
            <Audio src={staticFile(`${dir}/${c.f}.${ext}`)} volume={(f) => (c.v ?? 0.26) * gain * clamp01((len - f) / fd)} />
          </Sequence>
        );
      })}
    </>
  );
};
