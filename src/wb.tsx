/**
 * 剪辑工作台运行时（工作台 runtime/wb.tsx；npm run init 会复制一份到你工程的 src/wb.tsx，别改副本，要改就改工作台里的再重新 init）
 *
 * 作用：让成片渲染和工作台预览吃同一份「改动表」wb.json。
 *  - <Layer id>     图层开关：只在工作台预览里生效（hidden 由工作台传入），渲染时永远全显示
 *  - <Clip id>      一张卡 / 一个场景：wb.json 里可以整体挪（shift）、改入出点（win）、关掉（off）
 *  - WbSequence     <Sequence> 的直接替换：带 id，能在工作台里拖、改入出点、关掉
 *  - useWbGate      自己写的场景门控（按秒控制出现 / 消失的组件）里调用：把 IN/OUT 换成工作台改过的入出点，并把原始入出点报给工作台
 *  - useWbPoints    音效、转场、震屏这类「时间点」列表：按 wb.json 改时间或关掉；落在删掉的段里的自动去掉
 *  - <Cuts>         删段（cuts）：整片按「原时间线」渲染，跳过删掉的段；free 里的层（配乐）不跟着跳，在新时间线上连续放
 *  - useWbWarp      不跟着跳的层里用：把原时间换算成新时间（配乐的呼吸段压低位置）
 *  - xf             工作台画面上拖过的位置 / 大小（键 clip:<卡> 或 layer:<层>）：整张卡 / 整层平移 + 等比缩放
 * Layer / Clip 外面各包一层 data-wb 标记（display:contents，不占位、不影响布局），工作台靠它在画面上点选。
 * wb.json 没有改动时（{}），渲染结果和没接工作台时完全一样。
 */
import React, {createContext, useContext} from 'react';
import {Sequence, getInputProps, useVideoConfig} from 'remotion';
import FILE from './wb.json';

export type ClipOv = {shift?: number; win?: [number, number]; orig?: [number, number]; off?: boolean};
/** o = 原始秒（工作台用来判断代码有没有改过，渲染不看） */
export type PointOv = {t?: number; off?: boolean; o?: number};
/** cuts：删掉的段 [起, 止]，原时间线（秒，按帧取整），从小到大、不重叠 */
/** 画面上的位置 / 大小：x、y 平移（成片像素），s 等比缩放，ox、oy 缩放中心（成片像素，存改动时内容外框的中心） */
export type Xf = {x?: number; y?: number; s?: number; ox?: number; oy?: number};
export type WbData = {v?: number; clips?: Record<string, ClipOv>; points?: Record<string, Record<string, PointOv>>; cuts?: [number, number][]; xf?: Record<string, Xf>};

export type Warp = {removed: number; toNew: (t: number) => number; toOld: (t: number) => number; inCut: (t: number) => boolean};
const ID: Warp = {removed: 0, toNew: (t) => t, toOld: (t) => t, inCut: () => false};

type Ctx = {data: WbData; hidden: string[]; report?: (id: string, a: number, b: number) => void; only?: string[]; warp?: Warp};
export const WB_FILE = FILE as unknown as WbData;
const WbCtx = createContext<Ctx>({data: WB_FILE, hidden: []});

export const WbProvider: React.FC<Ctx & {children: React.ReactNode}> = ({children, ...v}) => <WbCtx.Provider value={v}>{children}</WbCtx.Provider>;

export const xfStyle = (xf?: Xf): React.CSSProperties | null => {
  if (!xf) return null;
  const x = xf.x ?? 0, y = xf.y ?? 0, s = xf.s ?? 1;
  if (Math.abs(x) < 0.01 && Math.abs(y) < 0.01 && Math.abs(s - 1) < 1e-4) return null;
  return {position: 'absolute', inset: 0, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: `${xf.ox ?? 0}px ${xf.oy ?? 0}px`};
};
/** 画面标记：没改位置时 display:contents（不生成盒子），改了就包一层整屏 absolute 做 transform */
const Mark: React.FC<{k: string; children?: React.ReactNode}> = ({k, children}) => {
  const {data} = useContext(WbCtx);
  const st = xfStyle(data.xf?.[k]);
  return (
    <div data-wb={k} style={st ?? {display: 'contents'}}>
      {children}
    </div>
  );
};

/** 图层：工作台里点了「眼睛」就不画（渲染时 hidden 恒为空） */
/** 渲染时 inputProps.wbOnly = ['host'] 只渲这些层（工作台人脸检测用）；Player 里取不到就当没有 */
let INPUT_ONLY: string[] | undefined | null = null;
const inputOnly = () => {
  if (INPUT_ONLY === null) {
    try {
      const p = getInputProps() as {wbOnly?: unknown};
      INPUT_ONLY = Array.isArray(p?.wbOnly) ? (p.wbOnly as string[]) : undefined;
    } catch {
      INPUT_ONLY = undefined;
    }
  }
  return INPUT_ONLY;
};
export const Layer: React.FC<{id: string; children?: React.ReactNode}> = ({id, children}) => {
  const ctx = useContext(WbCtx);
  const hidden = ctx.hidden, only = ctx.only ?? inputOnly();
  if (only ? !only.includes(id) : hidden.includes(id)) return null;
  return <Mark k={`layer:${id}`}>{children}</Mark>;
};

const ClipCtx = createContext<{id: string; ov?: ClipOv} | null>(null);

/** 一张卡：shift 整体挪（内部所有词锚一起挪），off 关掉；入出点由里面的 Gate 调 useWbGate 生效 */
export const Clip: React.FC<{id: string; children: React.ReactNode}> = ({id, children}) => {
  const {data} = useContext(WbCtx);
  const {fps} = useVideoConfig();
  const ov = data.clips?.[id];
  if (ov?.off) return null;
  const sh = Math.round((ov?.shift ?? 0) * fps);
  const inner = (
    <ClipCtx.Provider value={{id, ov}}>
      <Mark k={`clip:${id}`}>{children}</Mark>
    </ClipCtx.Provider>
  );
  return sh ? (
    <Sequence from={sh} layout="none" name={id}>
      {inner}
    </Sequence>
  ) : (
    inner
  );
};

/**
 * 门控里调用：返回改过的 [IN, OUT]（内容时间，即代码里写的绝对秒）。
 * 一张卡里有几段 Gate 时：贴着卡整体起点 / 终点的那段跟着拉长缩短，其余只被夹在新窗口里。
 */
export const useWbGate = (IN: number, OUT: number): [number, number] => {
  const c = useContext(ClipCtx);
  const {report} = useContext(WbCtx);
  if (!c) return [IN, OUT];
  report?.(c.id, IN, OUT);
  const ov = c.ov;
  if (!ov?.win || !ov.orig) return [IN, OUT];
  const s = ov.shift ?? 0;
  const w0 = ov.win[0] - s, w1 = ov.win[1] - s;
  const [u0, u1] = ov.orig;
  return [Math.abs(IN - u0) < 1e-3 ? w0 : Math.max(IN, w0), Math.abs(OUT - u1) < 1e-3 ? w1 : Math.min(OUT, w1)];
};

/** 时间点的稳定键：「名字@原始秒」，同名同秒的再加 #n。工作台和渲染用同一个函数 */
export const pointKeys = <T,>(list: T[], get: (x: T) => number, name?: (x: T) => string): string[] => {
  const seen: Record<string, number> = {};
  return list.map((x) => {
    let k = `${name ? name(x) + '@' : ''}${get(x).toFixed(2)}`;
    const n = seen[k] ?? 0;
    seen[k] = n + 1;
    if (n) k += `#${n}`;
    return k;
  });
};

/** 音效 / 转场 / 震屏这类时间点：按 wb.json 改时间（t）或去掉（off）；落在删掉的段里的去掉 */
export function useWbPoints<T>(layer: string, list: T[], get: (x: T) => number, set: (x: T, t: number) => T, name?: (x: T) => string): T[] {
  const {data} = useContext(WbCtx);
  const ov = data.points?.[layer];
  const cuts = data.cuts ?? [];
  if (!ov && !cuts.length) return list;
  const keys = pointKeys(list, get, name);
  const out: T[] = [];
  list.forEach((x, i) => {
    const o = ov?.[keys[i]];
    if (o?.off) return;
    const t = o?.t ?? get(x);
    if (cuts.some(([a, b]) => t >= a && t < b)) return;
    out.push(o?.t != null ? set(x, o.t) : x);
  });
  return out;
}

// ———————— 删段 ————————
/** 整理删段：按帧取整、排序、合并重叠、夹在 [0, dur] 里 */
export const normCuts = (cuts: [number, number][] | undefined, fps: number, dur = Infinity): [number, number][] => {
  const q = (t: number) => Math.round(t * fps) / fps;
  const s = (cuts ?? [])
    .map(([a, b]) => [q(Math.max(0, Math.min(a, b))), q(Math.min(dur, Math.max(a, b)))] as [number, number])
    .filter(([a, b]) => b - a > 0.5 / fps)
    .sort((x, y) => x[0] - y[0]);
  const out: [number, number][] = [];
  for (const c of s) {
    const l = out[out.length - 1];
    if (l && c[0] <= l[1] + 1e-6) l[1] = Math.max(l[1], c[1]);
    else out.push([c[0], c[1]]);
  }
  return out;
};
/** 删掉的总帧数（Root 里算成片时长用） */
export const cutFrames = (cuts: [number, number][] | undefined, fps: number) => (cuts ?? []).reduce((n, [a, b]) => n + Math.round(b * fps) - Math.round(a * fps), 0);
export const makeWarp = (cuts: [number, number][] | undefined): Warp => {
  const cs = cuts ?? [];
  if (!cs.length) return ID;
  return {
    removed: cs.reduce((n, [a, b]) => n + b - a, 0),
    toNew: (t) => {
      let s = 0;
      for (const [a, b] of cs) {
        if (t >= b) s += b - a;
        else if (t > a) return a - s;
        else break;
      }
      return t - s;
    },
    toOld: (t) => {
      let s = 0;
      for (const [a, b] of cs) {
        if (t + s >= a - 1e-9) s += b - a;
        else break;
      }
      return t + s;
    },
    inCut: (t) => cs.some(([a, b]) => t >= a && t < b),
  };
};
export const useWbWarp = (): Warp => useContext(WbCtx).warp ?? ID;

/**
 * 删段外壳：包住整片（Root 和工作台都包）。没删段时原样返回。
 * free：不跟着跳的层（配乐），在新时间线上连续放；它们的代码里用 useWbWarp().toNew 换算原时间。
 */
export const Cuts: React.FC<{children: React.ReactNode; free?: string[]}> = ({children, free = []}) => {
  const ctx = useContext(WbCtx);
  const {fps, durationInFrames} = useVideoConfig();
  const cuts = ctx.data.cuts ?? [];
  if (!cuts.length) return <>{children}</>;
  const segs: [number, number][] = [];
  let prev = 0;
  for (const [a, b] of cuts) {
    const fa = Math.round(a * fps), fb = Math.round(b * fps);
    if (fa > prev) segs.push([prev, fa]);
    prev = Math.max(prev, fb);
  }
  let n = 0;
  const warpedCtx = {...ctx, hidden: [...ctx.hidden, ...free], only: undefined};
  const parts: React.ReactNode[] = [];
  [...segs, [prev, Infinity] as [number, number]].forEach(([s, e], i) => {
    const len = e === Infinity ? durationInFrames - n : e - s;
    // premountFor：工作台预览里提前 1 秒把下一段的音视频装好，刀口不卡（渲染时没影响；预挂载不支持 layout="none"）
    if (len > 0)
      parts.push(
        <Sequence key={i} from={n} durationInFrames={len} premountFor={i ? fps : 0}>
          <Sequence from={-s} layout="none">
            <WbCtx.Provider value={warpedCtx}>{children}</WbCtx.Provider>
          </Sequence>
        </Sequence>,
      );
    n += Math.max(0, len);
  });
  return (
    <>
      {/* 不跟着跳的层先画（只有声音，盖在最底下不挡画面） */}
      {free.length > 0 && <WbCtx.Provider value={{...ctx, only: free.filter((f) => !ctx.hidden.includes(f)), warp: makeWarp(cuts)}}>{children}</WbCtx.Provider>}
      {parts}
    </>
  );
};

/**
 * Remotion 常见写法「一张卡 = 一段 <Sequence>」的直接替换：<Sequence from durationInFrames> 换成 <WbSequence id from durationInFrames>，
 * 这张卡就能在工作台里整块拖、拉两端改入出点、关掉（适配表里列进一个 kind: 'clips' 的层，ids 写这些 id）。
 * 拉入点 = 这段从新的时间开始（里面的 useCurrentFrame 从 0 重新数，和挪 Sequence 的 from 一样）。
 */
export const WbSequence: React.FC<{id: string; from?: number; durationInFrames?: number; name?: string; layout?: 'absolute-fill' | 'none'; children?: React.ReactNode}> = ({id, children, ...rest}) => (
  <Clip id={id}>
    <WbSeqInner {...rest}>{children}</WbSeqInner>
  </Clip>
);
const WbSeqInner: React.FC<{from?: number; durationInFrames?: number; name?: string; layout?: 'absolute-fill' | 'none'; children?: React.ReactNode}> = ({from = 0, durationInFrames, children, ...rest}) => {
  const {fps, durationInFrames: total} = useVideoConfig();
  const d = durationInFrames == null || !isFinite(durationInFrames) ? total - from : durationInFrames;
  const [a, b] = useWbGate(from / fps, (from + d) / fps);
  const f0 = Math.round(a * fps), f1 = Math.round(b * fps);
  return (
    <Sequence from={f0} durationInFrames={Math.max(1, f1 - f0)} {...rest}>
      {children}
    </Sequence>
  );
};

// ———————— 给工作台看的「适配表」类型（每期 wb.adapter.ts 按这个写） ————————
export type WbPoints<T = any> = {items: T[]; get: (x: T) => number; name?: (x: T) => string; len?: (x: T) => number; label?: (x: T) => string};
export type WbBlock = {t0: number; t1: number; label: string};
export type WbLayer = {
  id: string;
  name: string;
  /** static 只能开关；clips 可拖可裁；points 可拖；blocks 只看；audio 波形；islands 粗剪素材岛（读期目录 edl.json） */
  kind: 'static' | 'clips' | 'points' | 'blocks' | 'audio' | 'islands';
  ids?: string[];
  points?: WbPoints;
  blocks?: () => WbBlock[];
  src?: string;
  gaps?: [number, number][];
  /** 只出声不出画的层（眼睛图标换成喇叭） */
  audioOnly?: boolean;
};
export type WbAdapter = {
  comp: {component: React.FC<any>; durationInFrames: number; fps: number; width: number; height: number; defaultProps?: Record<string, unknown>};
  /** 从上到下 = 画面从最上层到最底层，音频层放最后 */
  layers: WbLayer[];
  chars?: () => {ch: string; t: number; e?: number}[];
  /** 删段时不跟着跳的层（一般是配乐） */
  cutFree?: string[];
};
