// 验证片二：只用库里的组件，照着对标第二条 1:23.5–1:53.5（真实案例那段）拼一遍，和原片并排比。
// 文案和时间点沿用原片，素材是从原片裁的，仅作内部对比，不对外发布。
import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Brand, Cue, Film, Float, Media, Move, Rise, Stage, Subtitle, VideoBackdrop, ramp, useSec} from '../lilac/base';
import {ChapterCard, StatShift, Tag} from '../lilac/components';
import {KeyStats, TimelineRail} from '../lilac/components2';
import {C, F, SH, surface} from '../lilac/theme';

const ref = (n: string) => staticFile(`ref/v2/${n}`);

const CUES: Cue[] = [
  {from: 0, to: 1.7, text: '以前我手动做一期要 20 个小时'},
  {from: 1.7, to: 4.06, text: '现在我自己只花 30 分钟'},
  {from: 4.06, to: 5.54, text: '举一个最典型的例子'},
  {from: 5.54, to: 7.7, text: '前两天黄仁勋辞职的消息一出来'},
  {from: 7.7, to: 10.18, text: '我只给它发了一段话就去睡觉了'},
  {from: 10.18, to: 13.26, text: '查资料、找原片、写稿、配音、剪辑'},
  {from: 13.26, to: 15.02, text: '不到两个小时就全部剪完'},
  {from: 15.02, to: 17.3, text: '凌晨两点多它就自己发了出去'},
  {from: 17.3, to: 18.82, text: '我应该是抖音上最早一批'},
  {from: 18.82, to: 20.78, text: '发这个话题深度分析的博主'},
  {from: 20.78, to: 23.1, text: '早上起来一看这条视频已经爆了'},
  {from: 23.1, to: 24.14, text: '所以你会发现'},
  {from: 24.14, to: 26.34, text: '不管是做事的效率、成片的质量'},
  {from: 26.34, to: 27.46, text: '还是出片的速度'},
  {from: 27.46, to: 30, text: '这套东西都比传统做法快太多了'},
];

// ---------- 镜头 1：以前 20 小时 → 现在 30 分钟 ----------
const ShotShift: React.FC = () => (
  <Stage tone="dark" backdrop={<VideoBackdrop src={staticFile('broll/mixkit-50605-editing-screen.mp4')} at={0} lift={1.1} push={0.03} />} backdropBlur={30} backdropDim={0.68}>
    <Rise at={0} dur={0.01} dy={0} from={1} out={3.55} style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: 230, top: 330}}>
        <StatShift at={-0.3} hold={1.9} gap={200} tone="dark" fromLabel="以前 · 手动做一期" from="20" fromUnit="小时" toLabel="现在 · 我只花" to="30" toUnit="分钟" />
      </div>
      <div style={{position: 'absolute', left: 230, top: 822, fontFamily: 'Menlo, monospace', fontSize: 22, color: 'rgba(255,255,255,0.4)'}}>auto-editing · 效率对比</div>
    </Rise>
  </Stage>
);

// ---------- 镜头 3–5：新闻窗口 → 时间线 → 竖屏成片 ----------
const ShotCase: React.FC = () => {
  const t = useSec();
  return (
    <Stage tone="dark">
      <Rise at={5.3} dur={0.01} dy={0} from={1} out={20.5} style={{position: 'absolute', inset: 0}}>
        {/* 新闻窗口：先居中放大，7.7 秒缩到左上角给时间线让位，16.9 秒淡出 */}
        <Move steps={[{at: 7.7, x: -291, y: -66, scale: 0.29}, {at: 16.9, opacity: 0}]} style={{position: 'absolute', left: 411, top: 201}}>
          <Rise at={5.4} dy={50} tilt={8}>
            <div style={{width: 1098, height: 504, borderRadius: 20, overflow: 'hidden', ...surface('light', false)}}>
              <Media src={ref('news.jpg')} />
            </div>
          </Rise>
          <Rise at={5.9} out={7.6} dy={12} style={{marginTop: 16}}>
            <Tag color="rgba(255,255,255,0.12)" size={28}>
              新闻官网 · 11 月 12 日
            </Tag>
          </Rise>
        </Move>

        {/* 时间线：16.9 秒整体缩到左侧，给竖屏成片让位 */}
        <Move steps={[{at: 16.9, x: -1, y: 209, scale: 0.616}]} style={{position: 'absolute', left: 42, top: 150}}>
          <TimelineRail
            at={7.75}
            width={1836}
            clockOut={16.9}
            startClock="23:29"
            nodeAt={[10.18, 10.86, 11.58, 12.1, 12.66, 15.0]}
            nodes={[
              {label: '查资料', time: '23:29 开工', clock: '23:31', thumb: <Media src={ref('node1.jpg')} />},
              {label: '找原片', time: '23:32', thumb: <Media src={ref('node2.jpg')} />},
              {label: '写稿', time: '23:51', thumb: <Media src={ref('node3.jpg')} />},
              {label: '配音', time: '00:02', thumb: <Media src={ref('node4.jpg')} />},
              {label: '剪完', time: '01:23', thumb: <Media src={ref('node5.jpg')} />},
              {label: '发布', time: '02:17', thumb: <Media src={ref('node6.jpg')} />},
            ]}
            summary={{note: '1 小时 54 分', text: [{t: '不到 '}, {t: '2', color: C.lilac}, {t: ' 小时剪完'}], at: 13.3}}
          />
        </Move>
        <Rise at={7.9} out={10.2} dy={10} style={{position: 'absolute', left: 0, right: 0, top: 346, textAlign: 'center', fontFamily: F.body, fontWeight: 900, fontSize: 40, color: C.white}}>
          ☾ 发完一段话，我去睡了
        </Rise>
      </Rise>

      {/* 竖屏成片卡：16.9 秒从右侧进来，20.6 秒缩小上移，跨到下一个镜头 */}
      {t >= 16.9 && t < 23.3 ? (
        <Rise at={16.9} dy={70} from={0.92} tilt={8} out={22.95} style={{position: 'absolute', left: 1305, top: 126}}>
          <Move steps={[{at: 20.6, x: 81, y: -6, scale: 0.86}]}>
            <Float amp={4} rot={0.12}>
              <div style={{width: 429, height: 759, borderRadius: 30, overflow: 'hidden', boxShadow: `${SH.dark}, inset 0 0 0 1px rgba(255,255,255,0.12)`}}>
                <Media src={ref('vertical.jpg')} />
              </div>
            </Float>
            <Rise at={17.4} out={20.5} dy={12} style={{marginTop: 22, textAlign: 'center'}}>
              <Tag color={C.violet} size={28}>
                11 月 13 日 02:17 · 抖音发布
              </Tag>
            </Rise>
          </Move>
        </Rise>
      ) : null}

      {/* 镜头 6：第二天早上的数据 */}
      <Rise at={20.6} dy={0} from={1} out={22.95} style={{position: 'absolute', inset: 0}}>
        <Rise at={20.65} dy={16} style={{position: 'absolute', left: 120, top: 150, fontFamily: F.display, fontSize: 60, color: C.white}}>
          <span style={{color: '#F5C451', marginRight: 18}}>☀</span>第二天早上
        </Rise>
        <Rise at={20.75} dy={50} tilt={8} style={{position: 'absolute', left: 120, top: 250}}>
          <Float amp={4}>
            <div style={{width: 640, height: 575, borderRadius: 22, overflow: 'hidden', ...surface('light', false)}}>
              <Media src={ref('analytics.jpg')} />
            </div>
          </Float>
        </Rise>
        <Rise at={21.0} style={{position: 'absolute', left: 810, top: 290}}>
          <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 34, color: 'rgba(255,255,255,0.85)'}}>上午播放就破了</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 10}}>
            <span style={{fontFamily: F.display, fontSize: 140, lineHeight: 1, color: C.lilac}}>5</span>
            <span style={{fontFamily: F.display, fontSize: 50, color: C.white}}>万</span>
          </div>
        </Rise>
        <Rise at={21.5} style={{position: 'absolute', left: 810, top: 510}}>
          <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 34, color: 'rgba(255,255,255,0.85)'}}>现在累计</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 10}}>
            <span style={{fontFamily: F.display, fontSize: 160, lineHeight: 1, color: C.white}}>10.4</span>
            <span style={{fontFamily: F.display, fontSize: 50, color: C.white}}>万播放</span>
          </div>
        </Rise>
      </Rise>
    </Stage>
  );
};

// ---------- 镜头 7：效率 / 质量 / 速度 ----------
const ShotKeys: React.FC = () => (
  <Stage tone="dark" backdrop={<VideoBackdrop src={staticFile('broll/mixkit-44688-night-traffic.mp4')} at={22.9} lift={1.1} push={0.025} />} backdropBlur={24} backdropDim={0.62}>
    <div style={{position: 'absolute', left: 110, top: 300}}>
      <KeyStats
        at={23.0}
        itemAt={[24.9, 25.8, 26.85]}
        items={[
          {word: '效率', label: '一期我只花', value: '30', unit: '分钟'},
          {word: '质量', label: '单条播放快', value: '400', unit: '万'},
          {word: '速度', label: '热点出片', value: '<2', unit: '小时'},
        ]}
      />
    </div>
  </Stage>
);

export const ReplicaV2Case: React.FC = () => {
  const t = useSec();
  return (
    <Film random={false}>
      <AbsoluteFill style={{background: C.dark}}>
        {t < 3.9 ? <ShotShift /> : null}
        {t >= 5.2 && t < 23.3 ? <ShotCase /> : null}
        {t >= 22.95 ? (
          <AbsoluteFill style={{opacity: ramp(t, 22.95, 0.35)}}>
            <ShotKeys />
          </AbsoluteFill>
        ) : null}
        <ChapterCard variant="number" fx="scramble" index={2} title="一个真实案例" at={3.6} out={5.3} />
        <Brand text="LOGO 位" tone="dark" />
        <Subtitle cues={CUES} />
      </AbsoluteFill>
    </Film>
  );
};
