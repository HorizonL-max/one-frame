/**
 * 验证片：发布会白卡自带的 16 秒 Demo（虚构口播「两个工具对比」，没有人声，人物是代码画的占位）。
 * 用 kit 里的 keynote 组件照原模板拼一遍，和原模板的样张逐帧对：node scripts/stills.mjs Replica-KeynoteDemo <目录> 1 2.5 3.67 …
 * 也是这套风格「一条片子怎么写」的例子：词锚 → 章节 / 气泡 / 音效数据 → KeynoteFilm 里摆镜头。
 * random={false}：验证片关掉种子随机，才能和样张比。
 */
import React from 'react';
import {makeWords, SfxCue} from '../../core/film';
import {KScene, KeynoteFilm, stageInOf} from '../../keynote/film';
import {ContestantCard, DualFrame, Incident, Pipeline} from '../../keynote/scenes';
import ts from './timestamps.json';

export const KN_DEMO_SECONDS = 16;
const {W, WE, cues} = makeWords(ts);

/** 词锚：大概秒数只用来区分同一个词的多次出现，真正的时刻从对齐结果里查 */
const K = {
  open: WE('感觉', 2), // 作品墙散开：开场问句说完
  same: W('同一个', 3.2),
  two: W('两个', 4),
  a80: W('八十', 5.5),
  b40: W('四十', 6.5),
  ok: W('直接发', 8.4),
  wide: W('横屏', 9.5),
  tall: W('竖屏', 10.2),
  err: W('甲这边', 11.4),
  errHit: W('报了', 12),
  steps: W('七步', 13.1),
  auto: W('全自动', 13.9),
};
const WALL_OUT = K.open + 0.05;
const STAGE_IN = stageInOf(WALL_OUT);

const CHAPTERS = [
  {at: W('我把', 2.8), n: '01', text: '同一个需求'},
  {at: K.wide - 0.1, n: '02', text: '一次都给你'},
  {at: K.steps - 0.1, n: '03', text: '七步流程'},
];
const BUBBLES = [
  {at: K.ok, out: K.ok + 1.1, ok: true, ch: '✓'},
  {at: K.errHit, out: K.errHit + 1.0, ok: false, ch: '!'},
  {at: K.auto, out: K.auto + 1.2, ok: true, ch: '✓'},
];
const HI = ['二十条', '八十分', '四十分', '直接发', '一次', '报了个错', '全自动'];
const SFX: SfxCue[] = [
  {t: 0.1, f: 'fs-120508', v: 0.26, clip: 0.4}, // 作品墙第一张牌
  {t: K.same, f: 'fs-84322', v: 0.24, clip: 0.5}, // 第一张卡翻上来
  {t: K.ok, f: 'fs-362624', v: 0.3, clip: 0.5}, // ✓ 盖章
  {t: K.tall, f: 'fs-872341', v: 0.22, clip: 0.4}, // 手机落位
  {t: K.errHit, f: 'fs-405537', v: 0.3, clip: 0.55}, // 报错一震
  {t: K.auto, f: 'fs-465696', v: 0.26, clip: 0.7}, // 流水线跑通
];

export const KN_SCENE_IDS = ['选手对比', '双画幅', '事故', '流水线'];

export const KeynoteDemo: React.FC = () => {
  const vsOut = K.wide - 0.35;
  return (
    <KeynoteFilm random={false} total={KN_DEMO_SECONDS} wallOut={WALL_OUT} chapters={CHAPTERS} bubbles={BUBBLES} cues={cues(KN_DEMO_SECONDS)} hi={HI} sfx={SFX}>
      <KScene id="选手对比" from={STAGE_IN} to={vsOut + 0.08}>
        <ContestantCard x={80} y={210} at={K.same} out={vsOut} from="left" name="甲" tag="工具甲" icon={4} score={{at: K.a80, v: 80}} />
        <ContestantCard x={566} y={210} at={K.two} out={vsOut + 0.08} from="right" name="乙" tag="工具乙" icon={1} lead score={{at: K.b40, v: 40}} verdict={{at: K.ok, ok: true, text: '能直接发', rot: -4}} />
      </KScene>
      <KScene id="双画幅" from={K.wide} to={K.err - 0.3}>
        <DualFrame at={K.wide} tallAt={K.tall} out={K.err - 0.3} />
      </KScene>
      <KScene id="事故" from={K.err} to={K.steps - 0.3}>
        <Incident
          at={K.err}
          out={K.steps - 0.3}
          hitAt={K.errHit + 0.25}
          title="工具甲 — 运行日志"
          lines={[
            {t: K.err + 0.1, text: '$ 甲 run --task 周报', cps: 30},
            {t: K.err + 0.75, text: '  生成中…', col: '#8B8B98'},
            {t: K.errHit + 0.05, text: '✕ ERROR 格式不对 中断', col: '#FF6B6B', cps: 34},
          ]}
          cursorFrom={K.errHit + 0.8}
        />
      </KScene>
      <KScene id="流水线" from={K.steps} to={KN_DEMO_SECONDS}>
        <Pipeline at={K.steps} verdict={{at: K.auto, ok: true, text: '全自动'}} />
      </KScene>
    </KeynoteFilm>
  );
};
