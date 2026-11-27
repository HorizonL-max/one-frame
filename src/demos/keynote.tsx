// 发布会白卡（keynote）每个组件一条几秒的预览，1440×1080。改组件时只渲这一条：node render.mjs Demo-KN-Card out/x.mp4
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Film} from '../core/base';
import {Chapter, Host, Logo, Mascot, STAGE, Subs, Wall} from '../keynote/layers';
import {abs, useT} from '../keynote/motion';
import {Bar, Card, Ico, Phone, Pill, Pixel, Terminal, Verdict, Window} from '../keynote/parts';
import {ContestantCard, DualFrame, FakeClip, FakeFeed, Incident, Pipeline} from '../keynote/scenes';
import {C, FONT} from '../keynote/theme';

/** 预览用的白底；label 写在左上角小字，说明这条在看什么 */
const Bg: React.FC<{label: string; children: React.ReactNode}> = ({label, children}) => (
  <AbsoluteFill style={{background: C.bg, fontFamily: FONT.body, overflow: 'hidden'}}>
    <div style={{...abs(40, 44), fontSize: 24, fontWeight: 700, color: C.mute}}>{label}</div>
    {children}
  </AbsoluteFill>
);

const DemoCard: React.FC = () => (
  <Bg label="Card 悬浮卡 · Pill 胶囊">
    <Card x={80} y={190} w={400} h={360} at={0.2} out={4.2} from="left" />
    <Card x={520} y={190} w={400} h={360} at={0.45} out={4.3} />
    <Card x={960} y={190} w={400} h={360} at={0.7} out={4.4} from="right" />
    <Pill x={120} y={230} at={0.9} text="从左" tone="grey" size={30} />
    <Pill x={560} y={230} at={1.1} text="从下" tone="soft" size={30} />
    <Pill x={1000} y={230} at={1.3} text="从右" tone="grey" size={30} />
    <Card x={80} y={620} w={1280} h={220} at={1.6} out={4.5}>
      <Pill x={50} y={84} at={2.0} text="4× 倍速" tone="p" size={34} font="num" />
      <Pill x={300} y={84} at={2.15} text="专业版" tone="ink" size={34} />
      <Pill x={520} y={84} at={2.3} text="选手 A" tone="soft" size={34} />
      <Pill x={740} y={84} at={2.45} text="白底" tone="white" size={34} />
      <Pill x={940} y={84} at={2.6} text="陪衬" tone="grey" size={34} />
    </Card>
  </Bg>
);

const DemoVerdict: React.FC = () => {
  const t = useT();
  return (
    <Bg label="Verdict 结论标签">
      <Card x={120} y={200} w={1200} h={640} at={0.15}>
        <Verdict x={90} y={90} at={0.6} ok text="能直接发" size={52} />
        <Verdict x={660} y={100} at={1.1} ok={false} text="格式不对" size={52} rot={3} />
        <Verdict x={90} y={300} at={1.6} ok text="纯色胶囊" size={44} mark={false} rot={-2} />
        <Verdict x={420} y={300} at={1.9} ok={false} text="不推荐" size={44} mark={false} rot={2} />
        <Verdict x={90} y={470} at={2.3} ok text="一开始说它最快" size={44} rot={-3} fade={Math.max(0, Math.min(1, (t - 3.2) / 0.4))} />
        <Verdict x={680} y={480} at={3.3} ok={false} text="被推翻了" size={44} rot={4} />
      </Card>
    </Bg>
  );
};

const DemoBar: React.FC = () => (
  <Bg label="Bar 进度条打分 · Digits 定宽数字">
    <Card x={160} y={220} w={1120} h={600} at={0.15} pad={0}>
      <Bar x={60} y={90} w={1000} at={0.7} v={92} label="选手 A" labelW={170} unit="分" />
      <Bar x={60} y={200} w={1000} at={1.3} v={64} label="选手 B" labelW={170} unit="分" col={C.mute} />
      <Bar x={60} y={310} w={1000} at={1.9} v={38} label="选手 C" labelW={170} unit="分" col={C.mute} />
      <Bar x={60} y={450} w={1000} at={2.8} v={100} label="完成度" labelW={170} unit="%" h={36} dur={0.6} numW={150} />
    </Card>
  </Bg>
);

const DemoContestant: React.FC = () => (
  <Bg label="ContestantCard 选手卡">
    <ContestantCard x={60} y={220} w={420} at={0.3} from="left" name="甲" tag="工具甲" icon={4} score={{at: 1.4, v: 80}} />
    <ContestantCard x={510} y={220} w={420} at={0.55} name="乙" tag="工具乙" icon={1} score={{at: 1.9, v: 62}} />
    <ContestantCard x={960} y={220} w={420} at={0.8} from="right" name="丙" tag="工具丙" icon={5} lead score={{at: 2.4, v: 91}} verdict={{at: 3.3, ok: true, text: '能直接发'}} />
  </Bg>
);

const DemoDual: React.FC = () => (
  <Bg label="DualFrame 双画幅同屏 · Window · Phone">
    <DualFrame at={0.3} tallAt={1.6} out={4.6} x={200} phoneX={890} winW={720} winH={450} phoneW={270} />
  </Bg>
);

const DemoIncident: React.FC = () => (
  <Bg label="Incident 事故证据卡 · Terminal">
    <Incident
      at={0.3}
      out={4.6}
      hitAt={2.15}
      x={220}
      y={220}
      w={1000}
      h={500}
      title="工具甲 — 运行日志"
      lines={[
        {t: 0.5, text: '$ 甲 run --task 周报', cps: 30},
        {t: 1.2, text: '  生成中…', col: '#8B8B98'},
        {t: 1.9, text: '✕ ERROR 格式不对 中断', col: '#FF6B6B', cps: 34},
        {t: 2.9, text: '  已用额度 87%  剩余 13%', spans: [{from: 7, col: '#FF6B6B'}, {from: 10, col: '#D7D7E0'}]},
      ]}
      cursorFrom={3.8}
    />
  </Bg>
);

const DemoPipeline: React.FC = () => (
  <Bg label="Pipeline 流水线 · Ico 图标">
    <Pipeline at={0.3} x={245} y={220} verdict={{at: 2.0, ok: true, text: '全自动'}} />
    <Pipeline at={2.4} x={300} y={580} w={840} n={4} icons={[0, 1, 4, 6]} step={190} lightGap={0.25} />
  </Bg>
);

const DemoWall: React.FC = () => (
  <Film seed="keynote-wall-demo">
    <Bg label="">
      <Wall out={3.2} />
      <Logo />
    </Bg>
  </Film>
);

const DemoLayers: React.FC = () => (
  <Bg label="">
    {/* 舞台区示意：卡片都摆在这块里面 */}
    <div style={{...abs(STAGE.l, STAGE.t, STAGE.r - STAGE.l, STAGE.b - STAGE.t), borderRadius: 28, border: `3px dashed ${C.line}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontSize: 34, fontWeight: 700, color: C.mute}}>舞台区</div>
    <Host at={0.2} />
    <Mascot at={0.4} bubbles={[{at: 1.6, out: 2.7, ok: true, ch: '✓'}, {at: 3.6, out: 4.6, ok: false, ch: '!'}]} hops={[1.6, 3.6]} />
    <Logo />
    <Chapter marks={[{at: 0.5, n: '01', text: '同一个需求'}, {at: 2.6, n: '02', text: '一次都给你'}, {at: 4.4, n: '03', text: '七步流程'}]} />
    <Subs
      hi={['八十分', '四十分', '直接发']}
      cues={[
        {from: 0.4, to: 1.5, text: '我把同一个需求丢给两个工具'},
        {from: 1.5, to: 3.3, text: '甲打八十分乙只有四十分'},
        {from: 3.3, to: 6, text: '但乙的结果能直接发'},
      ]}
    />
  </Bg>
);

const DemoMisc: React.FC = () => {
  const t = useT();
  return (
    <Bg label="Window 窗口卡 · Phone 手机样机 · Pixel 像素小人 · Ico">
      <Card x={80} y={200} w={620} h={400} at={0.2}>
        <Window w={620} h={400} inner="#1B1B22">
          <FakeClip w={600} h={350} />
        </Window>
      </Card>
      {t > 0.5 && (
        <div style={{...abs(770, 150)}}>
          <Phone w={230} screen={C.bg}>
            <FakeFeed from={0.5} w={230} />
          </Phone>
        </div>
      )}
      <Card x={1060} y={200} w={300} h={400} at={0.8}>
        <div style={{...abs(90, 100)}}>
          <Pixel px={10} blink={t % 2 < 0.12} />
        </div>
      </Card>
      <Card x={80} y={680} w={1280} h={170} at={1.1}>
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <div key={k} style={{...abs(70 + k * 170, 40, 90, 90), borderRadius: 24, background: k % 2 ? C.pL : C.well, display: 'grid', placeItems: 'center'}}>
            <Ico k={k} c={k % 2 ? C.p : C.sub} s={52} />
          </div>
        ))}
      </Card>
    </Bg>
  );
};

export const KN_DEMOS: {id: string; name: string; sec: number; comp: React.FC}[] = [
  {id: 'Demo-KN-Card', name: '悬浮卡 + 胶囊', sec: 5, comp: DemoCard},
  {id: 'Demo-KN-Verdict', name: '结论标签', sec: 5, comp: DemoVerdict},
  {id: 'Demo-KN-Bar', name: '进度条打分', sec: 4.5, comp: DemoBar},
  {id: 'Demo-KN-Contestant', name: '选手卡', sec: 5, comp: DemoContestant},
  {id: 'Demo-KN-DualFrame', name: '双画幅同屏', sec: 5, comp: DemoDual},
  {id: 'Demo-KN-Incident', name: '事故证据卡', sec: 5, comp: DemoIncident},
  {id: 'Demo-KN-Pipeline', name: '流水线', sec: 5, comp: DemoPipeline},
  {id: 'Demo-KN-Wall', name: '开场作品墙', sec: 4, comp: DemoWall},
  {id: 'Demo-KN-Layers', name: '常驻层：人物卡 / 像素小人 / 品牌标 / 章节标 / 字幕', sec: 6, comp: DemoLayers},
  {id: 'Demo-KN-Misc', name: '窗口卡 + 手机样机 + 像素小人 + 图标', sec: 4, comp: DemoMisc},
];
