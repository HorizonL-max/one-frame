// 发布会白卡 · 片子骨架：把常驻层接好，每期只写数据和舞台上的镜头。
// 图层顺序（下 → 上）：作品墙 → 镜头 → 人物卡 → 像素小人 → 品牌标 → 章节标 → 字幕 → 首帧封面。
import React from 'react';
import {AbsoluteFill, Audio} from 'remotion';
import type {Cue} from '../core/base';
import {Film} from '../core/base';
import {Bgm, CoverFrame, SceneAt, Sfx, SfxCue} from '../core/film';
import {Layer} from '../wb';
import {Box, Bubble, Chapter, ChapterMark, Host, Logo, Mascot, Subs, Wall} from './layers';
import {useT} from './motion';
import {C, FONT} from './theme';

/**
 * 一条发布会白卡的片子。用法（F00x/Film.tsx）：
 *
 *   export const {W, WE, cues} = makeWords(ts);          // 词锚，src/core/film.tsx
 *   <KeynoteFilm seed="2026-12-01 标题" total={TOTAL} voice={staticFile('film/f003/voice.wav')}
 *     host={staticFile('film/f003/host.mp4')} hostSize={[1080, 1080]} hostFace={[0.5, 0.4]}
 *     wallOut={WE('感觉', 2)} chapters={[…]} bubbles={[…]} cues={cues(TOTAL)} hi={['八十分']} sfx={[…]}>
 *     <KScene id="选手" from={…} to={…}> …卡片… </KScene>
 *   </KeynoteFilm>
 *
 * host：给视频地址 = 出镜；null = 占位人物（先看版式）；false = 不出镜（没有人物卡，小人搬到字幕条右边，字幕加宽）。
 * wallOut：开场作品墙散开的时刻（开场问句说完）；null = 不用作品墙。舞台和常驻层在墙散开后 stageLead 秒上场。
 * 各层都包了剪辑工作台的 <Layer>（voice / music / sfx / wall / scenes / host / mascot / brand / chapters / subs / cover）。
 */
export const KeynoteFilm: React.FC<{
  seed?: string;
  random?: boolean;
  total: number; // 成片秒数
  voice?: string | null;
  bgm?: string | null;
  bgmVol?: number; // 配乐音量，人声底下 0.11–0.13
  sfx?: SfxCue[];
  host?: string | null | false;
  hostFace?: [number, number];
  hostSize?: [number, number];
  hostZoom?: number;
  hostBox?: Box;
  wall?: string[];
  wallOut?: number | null;
  stageLead?: number;
  chapters?: ChapterMark[];
  bubbles?: Bubble[];
  mascotAway?: [number, number][];
  mascotHops?: number[];
  cues?: Cue[];
  hi?: string[];
  cover?: string | null;
  children?: React.ReactNode;
}> = ({seed, random, total, voice = null, bgm = null, bgmVol = 0.13, sfx = [], host = null, hostFace, hostSize = [1440, 2560], hostZoom, hostBox, wall = [], wallOut = null, stageLead = 0.1, chapters = [], bubbles = [], mascotAway, mascotHops, cues = [], hi = [], cover = null, children}) => {
  const wide = host === false;
  const stageIn = stageInOf(wallOut, stageLead);
  return (
    <Film seed={seed} random={random}>
      <AbsoluteFill style={{background: C.bg, fontFamily: FONT.body, overflow: 'hidden'}}>
        <Layer id="voice">{voice && <Audio src={voice} />}</Layer>
        <Layer id="music">{bgm && <Bgm src={bgm} under={bgmVol} fadeIn={0.5} fadeOut={0.5} />}</Layer>
        <Layer id="sfx"><Sfx cues={sfx} /></Layer>
        <Layer id="wall">{wallOut !== null && <Wall imgs={wall} out={wallOut} />}</Layer>
        <Layer id="scenes"><StageGate at={stageIn}>{children}</StageGate></Layer>
        <Layer id="host">{host !== false && <Host at={stageIn + 0.05} src={host} face={hostFace} zoom={hostZoom} box={hostBox} srcW={hostSize[0]} srcH={hostSize[1]} />}</Layer>
        <Layer id="mascot"><Mascot at={stageIn + 0.2} bubbles={bubbles} dock={wide ? 'subs' : 'host'} away={mascotAway} hops={mascotHops} /></Layer>
        <Layer id="brand"><Logo /></Layer>
        <Layer id="chapters"><Chapter marks={chapters} /></Layer>
        <Layer id="subs"><Subs cues={cues} hi={hi} w={wide ? 1200 : 1028} /></Layer>
        <Layer id="cover">{cover && <CoverFrame src={cover} />}</Layer>
      </AbsoluteFill>
    </Film>
  );
};
/** 舞台上场的时刻：作品墙散开后 lead 秒；没有作品墙就是片头 */
export const stageInOf = (wallOut: number | null, lead = 0.1) => (wallOut ?? 0) + (wallOut === null ? 0 : lead);
const StageGate: React.FC<{at: number; children?: React.ReactNode}> = ({at, children}) => (useT() < at ? null : <>{children}</>);

/**
 * 一个镜头：from 到 to 之间挂着（结束后多留 tail 秒给卡片退场），同时是剪辑工作台里的一张卡。
 * 这套风格不做镜头级的淡入淡出，卡片自己进、自己出；相邻两镜的卡错开 0.15 秒以上，后一镜提前 2–4 帧进，别露出整屏白。
 */
export const KScene: React.FC<{id: string; from: number; to: number; tail?: number; children: React.ReactNode}> = ({id, from, to, tail = 0.35, children}) => (
  <SceneAt id={id} from={from} to={to} fade={0} tail={tail}>
    {children}
  </SceneAt>
);
