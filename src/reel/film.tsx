// 斜向胶卷 · 片子骨架：把背景胶卷、人物片窗、HUD、转场、字幕接好，每期只写数据和镜头。
// 图层顺序（下 → 上）：背景胶卷 → 垫底镜头（画中画大图）→ 人物片窗 → 镜头 → HUD → 转场 → 字幕 → 收尾黑场 → 首帧封面。
import React from 'react';
import {AbsoluteFill, Audio, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Cue} from '../core/base';
import {Film} from '../core/base';
import {Bgm, CoverFrame, Sfx, SfxCue, WordTs} from '../core/film';
import {Layer, useWbPoints} from '../wb';
import {SpliceWipe} from './cards/parts5';
import {Host, HostRow} from './host';
import {Hit, Hud, shakeAt} from './kit';
import {lerp, tw, useT} from './lib';
import {Backdrop, GateSlip, StripLayer, SweepWipe} from './strip';
import {Subs} from './subs';
import {C} from './theme';

/** 转场：at = 遮挡峰值（镜头在这一刻切）。sweep 大胶卷斜扫 / slip 片门跳格 / splice 剪接贴胶带。同一条片子里相邻两次不用同一式 */
export type Wipe = {at: number; kind: 'sweep' | 'slip' | 'splice'};

/** 背景亮度表 [镜头起点秒, 亮度] → dim(t)，每档之间 fade 秒过渡 */
export const dimOf = (dims: [number, number][], fade = 0.3) => (t: number) => {
  let v = dims[0]?.[1] ?? 1;
  for (let i = 1; i < dims.length; i++) v = lerp(v, dims[i][1], tw(t, dims[i][0] - fade / 2, fade));
  return v;
};
/** 镜号：每镜起点（秒）→ HUD 上的 SC nn */
export const shotNoOf = (shotIn: number[]) => (t: number) => `SC ${String(Math.max(1, shotIn.filter((x) => t >= x).length)).padStart(2, '0')}`;

/**
 * 老片子的字级时间表（timing.json：scenes[].chars[{ch,t,e}]）转成 kit 的逐句对齐格式，
 * 这样照样用 makeWords(ts) 拿 W / WE，老场景代码里的词锚不用改。
 */
export type CharTiming = {totalSec: number; scenes: {text: string; startSec: number; durationSec: number; chars: {ch: string; t: number; e: number}[]}[]};
export const charsToWords = (tm: CharTiming): WordTs => ({
  sentences: tm.scenes.map((s) => ({text: s.text, start: s.startSec, end: s.startSec + s.durationSec, words: s.chars.map((c) => ({text: c.ch, start: c.t, end: c.e}))})),
});

const Wipes: React.FC<{wipes: Wipe[]}> = ({wipes}) => {
  const t = useT();
  const list = useWbPoints('wipes', wipes, (w) => w.at, (w, at) => ({...w, at}), (w) => w.kind);
  return <>{list.map((w, i) => (w.kind === 'sweep' ? <SweepWipe key={i} at={w.at} /> : w.kind === 'slip' ? <GateSlip key={i} at={w.at} /> : <SpliceWipe key={i} at={w.at} t={t} />))}</>;
};

/**
 * 一条斜向胶卷的片子。用法（films/f00x/Film.tsx）：
 *
 *   import ts from './timestamps.json';
 *   export const {W, WE} = makeWords(ts);                      // 词锚，src/core/film.tsx
 *   <ReelFilm seed="2026-12-01 标题" total={TOTAL} voice={staticFile('film/f003/voice.wav')}
 *     host={staticFile('film/f003/host.mp4')} hostFace={[1353, 623]} rows={[[0, WIN_BR], [6, OFF(WIN_BR)], …]}
 *     cues={splitCues(ts)} hi={['二九六八']} display={{二九六八: '2968'}}
 *     shotIn={[0, 2.64, …]} dims={[[0, 1], [2.64, 0.6], …]} wipes={[{at: 8.96, kind: 'sweep'}]} shakes={[{t: W('冲', 16.9) - 0.04}]} sfx={[…]}>
 *     <Gate id="开场" IN={0} OUT={2.64}>{(t) => …}</Gate>
 *   </ReelFilm>
 *
 * host：视频地址 = 出镜；null = 占位的像素小人（先看版式）；false = 不出镜。
 * under：垫在人物片窗下面的镜头（画中画：大片框放成品图，人物片窗压在它右下角）。
 * 各层都包了剪辑工作台的 <Layer>：voice / music / sfx / bg / under / host / scenes / hud / wipes / subs / cover。
 */
export const ReelFilm: React.FC<{
  seed?: string;
  random?: boolean;
  total: number; // 成片秒数
  voice?: string | null;
  bgm?: string | null;
  bgmVol?: number; // 配乐音量，人声底下 0.07 上下（比人声低约 19 dB）
  sfx?: SfxCue[];
  sfxDir?: string;
  sfxExt?: string;
  host?: string | null | false;
  hostFace?: [number, number];
  hostSize?: [number, number];
  hostSpan?: number;
  rows?: HostRow[];
  cues?: Cue[];
  hi?: string[];
  display?: Record<string, string>;
  shotIn?: number[];
  dims?: [number, number][];
  backdrop?: {layers?: StripLayer[]; speed?: number; vignette?: number};
  wipes?: Wipe[];
  shakes?: Hit[]; // 整屏震，全片不超过 3 处
  chapter?: (t: number) => [number, string, string]; // HUD 章节行：[换章时刻, 编号, 名字]
  hudNoTR?: boolean; // 让出右上角（右上放了步进牌等）
  hud?: boolean;
  fadeEnd?: number; // 片尾压黑用几秒，0 = 不压
  cover?: string | null;
  under?: React.ReactNode;
  children?: React.ReactNode;
}> = ({seed, random, total, voice = null, bgm = null, bgmVol = 0.07, sfx = [], sfxDir = 'sfx/reel', sfxExt = 'mp3', host = null, hostFace, hostSize, hostSpan, rows = [], cues = [], hi = [], display, shotIn = [0], dims = [[0, 1]], backdrop, wipes = [], shakes = [], chapter, hudNoTR, hud = true, fadeEnd = 0.3, cover = null, under, children}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const f = useCurrentFrame();
  const t = f / fps;
  const hits = useWbPoints('shakes', shakes, (h) => h.t, (h, at) => ({...h, t: at}));
  const sh = shakeAt(t, hits);
  const n = Math.max(1, Math.round(fadeEnd * fps));
  const dark = fadeEnd > 0 ? interpolate(f, [durationInFrames - n, durationInFrames - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  return (
    <Film seed={seed} random={random}>
      <AbsoluteFill style={{backgroundColor: C.bg, overflow: 'hidden'}}>
        <Layer id="voice">{voice && <Audio src={voice} />}</Layer>
        <Layer id="music">{bgm && <Bgm src={bgm} under={bgmVol} fadeIn={1.2} fadeOut={1} />}</Layer>
        <Layer id="sfx"><Sfx cues={sfx} dir={sfxDir} ext={sfxExt} /></Layer>
        <AbsoluteFill style={{transform: sh.x || sh.y ? `translate(${sh.x.toFixed(2)}px, ${sh.y.toFixed(2)}px) scale(${(1 + (Math.abs(sh.x) + Math.abs(sh.y)) / 700).toFixed(4)})` : undefined}}>
          <Layer id="bg"><Backdrop dim={dimOf(dims)} {...backdrop} /></Layer>
          <Layer id="under">{under}</Layer>
          <Layer id="host">{host !== false && <Host src={host} rows={rows} end={total} face={hostFace} srcSize={hostSize} span={hostSpan} />}</Layer>
          <Layer id="scenes">{children}</Layer>
        </AbsoluteFill>
        <Layer id="hud">{hud && <Hud shotNo={shotNoOf(shotIn)} fps={fps} total={total} chapter={chapter} noTR={hudNoTR} />}</Layer>
        <Layer id="wipes"><Wipes wipes={wipes} /></Layer>
        {/* 字幕压在转场之上：跳格压黑时下一句字幕不跟着变暗 */}
        <Layer id="subs"><Subs cues={cues} hi={hi} display={display} /></Layer>
        {dark > 0 && <AbsoluteFill style={{background: '#000', opacity: dark}} />}
        <Layer id="cover">{cover && <CoverFrame src={cover} />}</Layer>
      </AbsoluteFill>
    </Film>
  );
};
