/**
 * 剪辑工作台适配表：告诉工作台现在打开哪条片子、时间线上有哪些层。写法见工作台 INTEGRATE.md。
 * 一个 kit 工程里有多条片子，工作台一次只开一条。换片子要改三处：
 *   1. 下面三行 import 换成那条片子（片子要导出 SCENE_IDS，Film.tsx 里给各部分包 <Layer>，照 F002 抄）
 *   2. package.json 里 "wb": {"composition": "F00x"}
 *   3. src/wb.json 清成 {}（上一条片子的改动别带过去）
 */
import type {WbAdapter} from './wb';
import {F002 as FILM, F002_SECONDS as SECONDS, SCENE_IDS} from './films/f002/Film';
import {CUES} from './films/f002/timing';

export const WB: WbAdapter = {
  // 和 Root 里 <Composition id="F002"> 保持一致（工作台自己算删段后的时长，这里写原时长）
  comp: {component: FILM, durationInFrames: Math.round(SECONDS * 30), fps: 30, width: 1440, height: 1080},
  // 从上到下 = 画面最上层到最底层，音频放最后
  layers: [
    {id: 'cover', name: '首帧封面', kind: 'static'},
    {id: 'subs', name: '字幕', kind: 'blocks', blocks: () => CUES.map((c) => ({t0: c.from, t1: c.to, label: c.text}))},
    {id: 'chapters', name: '章节卡', kind: 'static'},
    {id: 'scenes', name: '镜头', kind: 'clips', ids: SCENE_IDS},
    {id: 'bg', name: '立体背景', kind: 'static'},
    {id: 'voice', name: '人声', kind: 'audio', audioOnly: true, src: 'film/f002/voice.wav'},
    {id: 'music', name: '配乐', kind: 'audio', audioOnly: true, src: 'bgm/sing-it-loud-2.mp3'},
  ],
  // 删段时配乐不跟着跳，连续放
  cutFree: ['music'],
};
