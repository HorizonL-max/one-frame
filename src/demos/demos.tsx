// 每个组件一条几秒的预览，改组件时只渲这一条就行。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CardWall, Film, Fit, Media, Rise, Shot, Stage, Subtitle} from '../lilac/base';
import {BarCompare, ChipArray, Ledger, RingClock, TimelineRail, WaveCard} from '../lilac/components2';
import {F} from '../lilac/theme';
import {CoverWall, NumBadge, PhoneMock, TrioCompare} from '../lilac/components3';
import {Tag} from '../lilac/components';
import {CheckList, EndBrand, FeatureTrio, NumberedLines, RuleLog, Scramble, StrikeList, VerdictPill} from '../lilac/components4';
import {BigStat, BlurQuote, ChapterCard, CommentInput, CommentPill, CompareDual, CornerMark, ListTable, StatShift, StepPills, TypeBox, WindowMock, CheckRow} from '../lilac/components';
import {C} from '../lilac/theme';
import {CharDrop, lerp, ramp, spring, useSec} from '../lilac/base';
import {staticFile} from 'remotion';
import {HostSplit} from '../lilac/components5';
import {AskScore, CostCard, DealCount, IdChip, LibraryBin, Mini, MockFrame, PickGrid, RecolorWipe, SpeedGauge, StackCard, WordRail, brakeClock, brakeSpeed} from '../lilac/components6';

/** 居中；给了 w（内容的设计宽度）就在窄画布上自动缩小到放得下 */
const Center: React.FC<{w?: number; children: React.ReactNode}> = ({w, children}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>{w ? <Fit width={w} style={{display: 'flex', justifyContent: 'center'}}>{children}</Fit> : children}</AbsoluteFill>
);

const DemoBigStat: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{width: 960}}>
      <Stage tone="light">
        <div style={{position: 'absolute', left: 90, top: 150}}>
          <BigStat at={0.3} label="我介入" value="3" unit="分钟" sub="发一段字定好要求" valueColor={C.lilac} />
        </div>
        <div style={{position: 'absolute', left: 90, top: 520}}>
          <BigStat at={0.6} label="AI 干活" value="5-8" unit="分钟" sub="查资料 · 核数据 · 出全稿" valueColor={C.ink} barColor={C.ink} />
        </div>
      </Stage>
    </AbsoluteFill>
    <AbsoluteFill style={{left: 960, width: 960}}>
      <Stage tone="dark" backdrop={<Media />}>
        <div style={{position: 'absolute', left: 60, top: 360, transform: 'scale(0.78)', transformOrigin: 'left top'}}>
          <StatShift at={0.8} tone="dark" fromLabel="以前 · 手动做一期" from="20" fromUnit="小时" toLabel="现在 · 我只花" to="30" toUnit="分钟" />
        </div>
      </Stage>
    </AbsoluteFill>
  </AbsoluteFill>
);

const DemoChapter: React.FC = () => (
  <AbsoluteFill>
    <Stage tone="light">
    </Stage>
    <ChapterCard variant="pill" index={4} title="看片把关和返修" at={4.2} />
    <ChapterCard variant="flip" index={1} lead="第一步" title="选题和写稿" at={2.1} out={3.9} />
    <ChapterCard variant="number" index={3} title="质量怎么稳住" at={0} out={2.0} />
  </AbsoluteFill>
);

const DemoStepNav: React.FC = () => (
  <Stage tone="light">
    <StepPills at={0.2} steps={['选题', '找素材', '写稿', '配音字幕', '剪辑', '封面发布']} active={2} />
    <div style={{position: 'absolute', left: 0, top: 110}}>
      <CornerMark at={1.0} index={1} total={5} title="选题和写稿" />
    </div>
    <Center>
      <WindowMock at={0.5} tone="light" title="口播逐字稿" tag="AI 按我的口吻写" width={1200} height={520} style={{marginTop: 120}} />
    </Center>
  </Stage>
);

const DemoListTable: React.FC = () => (
  <Stage tone="light">
    <Center w={1640}>
      <ListTable
        at={0.2}
        title="做一期视频"
        note="同一份提示词 · 全程不插手"
        badge="人工插手 0 次"
        activeAt={[0.6, 1.1, 1.6, 2.1, 2.6, 3.1, 3.6]}
        rows={[
          {title: '查资料', desc: '央行报告、论文，每个数字带出处'},
          {title: '写稿', desc: '按规则写口播逐字稿'},
          {title: '配音', desc: '复刻我的音色，1.05 倍速'},
          {title: '找素材', desc: '自己检索、下载、切片'},
          {title: '写动画代码', desc: '每条至少新做 3 个动画组件'},
          {title: '云端渲染', desc: '自己开机，用完关机'},
          {title: '校验交付', desc: '帧数、黑场、闪帧、响度'},
        ]}
      />
    </Center>
  </Stage>
);

const DemoCompare: React.FC = () => (
  <Stage tone="light">
    <Center w={1800}>
      <CompareDual at={0.2} left={{tag: '以前 · 7-8 月的视频', node: <Media label="旧作截图" hue={220} style={{filter: 'grayscale(1)', opacity: 0.6}} />}} right={{tag: '现在 · AI 全自动', node: <Media label="新作截图" />}} keywords={['字幕', '动画', '图表', '节奏']} keywordAt={[1.2, 1.7, 2.2, 2.7]} />
    </Center>
  </Stage>
);

const DemoWindow: React.FC = () => (
  <Stage tone="light">
    <Center w={1134}>
      <WindowMock at={0.2} title="AI 做片工作台 · 真实操作逻辑" tag="第 1 步 · 发一段需求">
        <TypeBox at={0.8} end={3.6} label="我发给 AI 的一段话" note="语音转文字 · 仅 1 段" text="这期讲用 AI 做一期视频到底要多久，把我介入的时间和 AI 干活的时间一步步对比，控制在 3 分钟以内。" style={{position: 'absolute', left: 42, top: 42, right: 42, height: 292}} />
        <div style={{position: 'absolute', left: 42, right: 42, top: 540, height: 100, borderRadius: 20, background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', padding: '0 32px'}}>
          <CheckRow items={['查资料', '核数据', '完整逐字稿']} itemAt={[3.8, 4.1, 4.4]} />
        </div>
      </WindowMock>
    </Center>
  </Stage>
);

const DemoBlurQuote: React.FC = () => (
  <Stage tone="light">
    <BlurQuote at={1.4} text={[{t: '量变堆起'}, {t: '质变', color: C.violet}]} tone="light" size={130}>
      <Center>
        <CompareDual at={0.1} left={{tag: '过往 4 个月 · 80 期', node: <Media label="作品墙" hue={220} />}} right={{tag: '最近 1 个月 · 90 期', node: <Media label="作品墙" />}} />
      </Center>
    </BlurQuote>
  </Stage>
);

const DemoCTA: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{width: 960}}>
      <Stage tone="dark">
        <CardWall dim={0.6} blur={10} />
        <Center>
          <CommentPill at={0.4} word="剪辑" />
        </Center>
      </Stage>
    </AbsoluteFill>
    <AbsoluteFill style={{left: 960, width: 960}}>
      <Stage tone="light">
        <Center>
          <CommentInput at={1.0} word="剪辑" />
        </Center>
      </Stage>
    </AbsoluteFill>
    <Subtitle cues={[{from: 0.3, to: 4, text: '感兴趣的评论区扣 剪辑'}]} />
  </AbsoluteFill>
);

const DemoLedger: React.FC = () => (
  <Stage tone="dark" backdrop={<Media />}>
    <Center w={1760}>
      <Ledger
        at={0.2}
        title="全流程时间总账"
        rowAt={[1.2, 1.7, 2.2, 2.7, 3.2]}
        rows={[
          {name: '选题和写稿', left: '人 3 分', leftBar: 0.3, right: 'AI 5-8 分钟', rightBar: 0.25},
          {name: '配音、字幕和找素材', left: '人 0 分', leftBar: 0, right: 'AI 5-10 分钟', rightBar: 0.33},
          {name: '写画面和云端渲染', left: '人 0 分', leftBar: 0, right: 'AI 25-30 分钟', rightBar: 1},
          {name: '看片把关和返修', left: '人 10 分', leftBar: 1, right: 'AI 20-25 分钟', rightBar: 0.83},
          {name: '多平台发布和收尾', left: '人 2 分', leftBar: 0.2, right: 'AI 约 15 分钟', rightBar: 0.5},
        ]}
        total={{label: '我实际介入总计', sums: [3, 3, 3, 13, 15], unit: '分钟'}}
        side={{label: 'AI 后台总运行', value: '70-88', unit: '分钟', note: '1 到 1.5 小时', at: 3.8}}
      />
    </Center>
  </Stage>
);

const DemoBarCompare: React.FC = () => (
  <Stage tone="dark" backdrop={<Media hue={30} />}>
    <Center w={1720}>
      <BarCompare at={0.2} nowAt={2.0} old={{label: '传统人工全流程', value: '1-2 天'}} now={{label: 'AI 全自动 · 人的实际投入', value: '15 分钟', ratio: 0.012, note: '效率直接拉开几十倍'}} />
    </Center>
  </Stage>
);

const DemoRingClock: React.FC = () => (
  <Stage tone="dark" backdrop={<Media hue={220} />} backdropDim={0.6}>
    <div style={{position: 'absolute', left: 330, top: 110}}>
      <RingClock at={0.2} center="24" unit="小时" mark={{lead: '我', value: '30', unit: '分钟'}} markAt={0.9} fillAt={2.2} fillDur={2.2} caption="做完一期，就排下一期" />
    </div>
  </Stage>
);

const thumb = (label: string, hue: number) => <Media label={label} hue={hue} style={{fontSize: 18}} />;
const DemoTimeline: React.FC = () => (
  <Stage tone="dark">
    <Center w={1640}>
      <TimelineRail
        at={0.2}
        nodeAt={[0.6, 1.3, 2.0, 2.7, 3.4, 4.1]}
        nodes={[
          {label: '查资料', time: '23:29 开工', clock: '23:29', thumb: thumb('资料', 200)},
          {label: '找原片', time: '23:32', thumb: thumb('原片', 120)},
          {label: '写稿', time: '23:51', thumb: thumb('稿子', 260)},
          {label: '配音', time: '00:02', thumb: thumb('声波', 280)},
          {label: '剪完', time: '01:23', thumb: thumb('成片', 30)},
          {label: '发布', time: '02:17', thumb: thumb('封面', 330)},
        ]}
        summary={{note: '1 小时 54 分', text: [{t: '不到 '}, {t: '2', color: '#C9B8F6'}, {t: ' 小时剪完'}], at: 4.7}}
      />
    </Center>
  </Stage>
);

const DemoWave: React.FC = () => (
  <Stage tone="light">
    <Center w={1620}>
      <WaveCard
        at={0.2}
        playAt={0.9}
        playDur={4.4}
        file="02_最终输出 / 配音-final-v1.wav"
        tags={['声音复刻 · 我的音色', '字幕按稿自动对齐']}
        chipAt={[0.9, 1.8, 2.7, 3.6, 4.5]}
        chips={[
          {time: '00:00:52', text: '第四步配音和字幕'},
          {time: '00:00:54', text: '用的是复刻的我自己的声音'},
          {time: '00:00:56', text: '字幕自动对齐'},
          {time: '00:00:58', text: '读错的地方自动修掉'},
          {time: '00:01:00', text: '我连录音都省了'},
        ]}
      />
    </Center>
  </Stage>
);

const DemoChips: React.FC = () => (
  <Stage tone="dark" backdrop={<Media hue={160} />} backdropDim={0.62}>
    <div style={{position: 'absolute', left: 96, top: 110, fontFamily: F.display, fontSize: 68, color: '#fff'}}>
      <span style={{fontFamily: 'Menlo, monospace', fontSize: 26, color: '#C9B8F6', marginRight: 22}}>02</span>想日更、没团队的博主和老板
    </div>
    <Center w={1500}>
      <ChipArray items={['自己不会剪', '找人剪费劲', '质量一般', '纯口播没人看']} itemAt={[0.5, 1.2, 1.9, 2.6]} />
    </Center>
  </Stage>
);

// 同一个卡片墙，四条不同的片子（种子不同）：方向、快慢、哪排更快都由种子决定
const DemoSeeds: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {['2026-11-25 第一条', '2026-11-26 第二条', '2026-11-27 第三条', '2026-11-28 第四条'].map((seed, i) => (
      <AbsoluteFill key={seed} style={{left: (i % 2) * 962, top: Math.floor(i / 2) * 542, width: 958, height: 538, overflow: 'hidden'}}>
        <Film seed={seed}>
          <Shot id="hook">
            <CardWall />
          </Shot>
        </Film>
        <div style={{position: 'absolute', left: 24, top: 20, fontFamily: F.body, fontWeight: 900, fontSize: 28, color: '#fff', background: 'rgba(0,0,0,0.6)', padding: '6px 16px', borderRadius: 10}}>种子：{seed}</div>
      </AbsoluteFill>
    ))}
  </AbsoluteFill>
);

const DemoPhone: React.FC = () => (
  <Stage tone="light">
    <NumBadge at={0.2} index={1} title="怎么测" />
    <div style={{position: 'absolute', left: 300, top: 90}}>
      <PhoneMock at={0.4} width={440} tilt>
        <Media label="竖屏成片" hue={220} />
      </PhoneMock>
    </div>
    <Rise at={0.9} style={{position: 'absolute', left: 900, top: 170}}>
      <Tag size={40}>财经风 · 60 秒竖版</Tag>
    </Rise>
    <Rise at={1.1} tilt={8} style={{position: 'absolute', left: 900, top: 330, width: 720, height: 405, borderRadius: 22, overflow: 'hidden', boxShadow: '0 34px 80px rgba(24,16,60,0.28)'}}>
      <Media label="横屏成片" hue={280} />
    </Rise>
  </Stage>
);

const DemoTrio: React.FC = () => (
  <Stage tone="light">
    <NumBadge at={0.1} index={5} title="公布结果" />
    <Center w={1780}>
      <TrioCompare
        at={0.3}
        revealAt={[1.2, 2.0, 2.8]}
        scoreAt={[1.5, 2.3, 3.1]}
        passAt={3.9}
        note={{text: '帧数 · 黑场 · 响度 全部通过', at: 4.2}}
        items={[
          {tag: '选手 A', reveal: '模型甲', score: 90, scoreSub: '我的打分'},
          {tag: '选手 B', reveal: '模型乙', score: 50, scoreColor: '#141417', scoreSub: '我的打分'},
          {tag: '选手 C', reveal: '模型丙', score: 20, scoreColor: '#E5484D', scoreSub: '我的打分'},
        ]}
      />
    </Center>
  </Stage>
);

const DemoCovers: React.FC = () => (
  <Stage tone="dark" backdrop={<Media hue={220} />} backdropDim={0.62}>
    <div style={{position: 'absolute', left: 250, top: 150}}>
      <RingClock at={0.1} center="24" unit="小时" mark={{lead: '我', value: '30', unit: '分钟'}} markAt={0.5} fillAt={0.9} fillDur={2.4} caption="做完一期，就排下一期" />
    </div>
    <CoverWall at={0.9} count={10} cols={2} order="row" style={{position: 'absolute', left: 1040, top: 110}} />
  </Stage>
);

const DemoVerdict: React.FC = () => (
  <Stage tone="light">
    <Center>
      <div style={{display: 'flex', gap: 60, alignItems: 'center'}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 36}}>
          <VerdictPill at={0.3} ok text="一个道具 · 贯穿全片" />
          <VerdictPill at={1.0} ok={false} text="真人实拍几乎看不见" />
          <VerdictPill at={1.7} ok text="取证扎实" size={48} />
        </div>
        <CheckList at={0.4} title="规定要做的界面" items={['头像', '等级', '章节卡', '血条', '通关结算', '评论区提问']} itemAt={[1.0, 1.3, 1.6, 1.9, undefined, undefined]} />
        <CheckList at={0.6} variant="big" items={['黑屏', '闪帧', '文字重叠']} itemAt={[1.4, 2.0, 2.6]} />
      </div>
    </Center>
  </Stage>
);

const DemoStrikeList: React.FC = () => (
  <Stage tone="dark" backdrop={<Media hue={20} />} backdropDim={0.7}>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 80}}>
      <BigStat at={0.2} tone="dark" bar={false} label="这一步" value="0" unit="分钟" size={200} />
      <Fit width={1500} style={{display: 'flex', justifyContent: 'center'}}>
        <StrikeList at={0.5} items={['不用进棚录音', '不用手切口误', '不用满网找素材']} itemAt={[1.0, 1.8, 2.6]} />
      </Fit>
    </AbsoluteFill>
  </Stage>
);

const DemoNumbered: React.FC = () => (
  <Stage tone="dark" backdrop={<Media hue={160} />} backdropDim={0.7}>
    <div style={{position: 'absolute', left: 120, top: 300}}>
      <NumberedLines itemAt={[0.3, 1.1, 2.0]} items={['工作室和团队', [{t: '想日更、'}, {t: '没团队', color: '#C9B8F6'}, {t: '的博主'}], '想转型的剪辑师']} />
    </div>
  </Stage>
);

const DemoFeatureTrio: React.FC = () => (
  <Stage tone="dark" backdrop={<Media hue={0} />} backdropDim={0.78}>
    <Center w={1500}>
      <FeatureTrio
        itemAt={[0.3, 1.0, 1.7]}
        items={[
          {title: '声音复刻配音', node: <Media label="声波" hue={270} />},
          {title: '语音转字幕对齐', node: <Media label="字幕" hue={230} />},
          {title: '自动抓动态素材', node: <Media label="素材" hue={190} />},
        ]}
        summary={{label: '全部自动备齐', lead: 'AI 耗时', value: '5-10 分钟', at: 2.6}}
      />
    </Center>
  </Stage>
);

const DemoRuleLog: React.FC = () => (
  <Stage tone="dark">
    <Center w={1560}>
      <RuleLog
        at={0.2}
        file="规则手册 · 我说过的最新结论"
        rowAt={[0.6, 1.0, 1.4, 1.8, 2.2, 2.6, 3.0]}
        rows={[
          {date: '11-06', text: '审看方式：直接交完整 1080p 预览'},
          {date: '11-11', text: '大段留白：一期合计不超过 2 处'},
          {date: '11-10', text: '录屏要有头有尾'},
          {date: '10-25', text: '叮咚音效全部不用'},
          {date: '11-06', text: '毛玻璃高亮：每个场景最多 1 处'},
          {date: '11-10', text: '一期之内统一用一种章节卡'},
          {date: '11-11', text: '结尾不把整页缩成小卡'},
        ]}
        count={{label: '手册里的规则', from: 49, to: 56, unit: '条'}}
      />
    </Center>
  </Stage>
);

const DemoScrambleEnd: React.FC = () => (
  <AbsoluteFill>
    <Stage tone="light">
      <Center w={1700}>
        <EndBrand at={3.2} text={[{t: '我的频道 '}, {t: '全自动剪辑', color: '#7C54E6'}, {t: ' 组件库'}]} sub="这一条从头到尾都是它做的" />
      </Center>
    </Stage>
    <ChapterCard variant="number" fx="scramble" index={1} title="什么叫全自动剪辑" at={0} out={2.8} />
  </AbsoluteFill>
);

// ---------- 第五、六批（F001 收进来的） ----------
const DEMO_CARDS = Array.from({length: 16}).map((_, i) => staticFile(`film/cards/c${String(i).padStart(2, '0')}.jpg`));
const DEMO_COMPS = Array.from({length: 23}).map((_, i) => staticFile(`film/comps/k${String(i + 1).padStart(2, '0')}.jpg`));
const DEMO_NAMES = ['大数字', '章节卡', '步骤导航', '清单表', '对比双栏', '窗口样机', '模糊金句', '评论引导', '总账表', '进度条对比', '环形时钟', '时间线', '波形卡', '标签块', '手机样机', '三栏对比', '封面墙', '结论胶囊', '划掉列表', '编号大字', '三栏能力卡', '规则记录', '乱码标题'];

const DemoHostSplit: React.FC = () => (
  <Stage tone="light">
    <HostSplit src={staticFile('film/f001/host.mp4')} at={0} side="left" host={{srcAt: 63.4, cuts: [{at: 1.6, zoom: 1.34}]}}>
      <div style={{position: 'absolute', left: 0, top: 290}}>
        <CharDrop text="完全不会" at={0.3} per={0.07} style={{fontFamily: F.display, fontSize: 146, color: C.ink}} />
      </div>
      <VerdictPill at={1.6} ok={false} text="不是套模板" size={58} style={{position: 'absolute', left: 0, top: 520}} />
    </HostSplit>
  </Stage>
);

const DemoDealCount: React.FC = () => (
  <Stage tone="dark">
    <DealCount images={DEMO_COMPS} names={DEMO_NAMES} flashAt={0.2} flashEnd={1.9} dealAt={2.2} />
  </Stage>
);

const DemoStackDeck: React.FC = () => {
  const t = useSec();
  const brake = {brakeAt: 0.8, dur: 0.08};
  const sp = brakeSpeed(t - 0.2, brake);
  const wall = {images: DEMO_CARDS, dim: 0.1, tilt: 46, angle: -14, speed: 1, drift: 0};
  return (
    <Stage tone="dark">
      <StackCard i={0} at={0.2} coverAt={2.4} from={[0, 120, 0]} rest={[-16, 10, -2]} word="快慢" state={t - 0.2 < 0.88 ? '极快' : '慢到快停下'} corner={<div style={{background: 'rgba(10,10,14,0.82)', borderRadius: 22, padding: '10px 26px', fontFamily: 'Menlo, monospace', fontSize: 40, color: '#fff'}}>速度 ×{sp >= 10 ? sp.toFixed(0) : sp.toFixed(1)}</div>}>
        <Mini width={1240}>
          <CardWall {...wall} clock={brakeClock(t - 0.2, brake)} streak={lerp(26, 0, ramp(t - 0.2, 0.8, 0.08))} />
        </Mini>
      </StackCard>
      <StackCard i={1} at={2.4} word="颜色" state={t < 3.3 ? '黑 + 白' : t < 4.3 ? '紫 + 白' : '黑 + 金'}>
        <Mini width={1240}>
          <CardWall {...wall} />
        </Mini>
        <RecolorWipe stages={[{at: 3.0, color: '#6A3CE0', mode: 'screen'}, {at: 4.0, color: '#E9B949', mode: 'multiply'}]} />
      </StackCard>
      <WordRail words={['快慢', '方向', '角度', '颜色']} at={[0.2, 99, 99, 2.4]} />
    </Stage>
  );
};

const DemoSpeedGauge: React.FC = () => {
  const t = useSec();
  const swingAt = 3.6;
  const lit = ramp(t, swingAt, 0.25);
  const v = Math.min(1.03, 0.12 + 0.08 * spring(t - 1.2, 10, 0.7) + 0.07 * ramp(t, 2.4, 1.0) + 0.7 * spring(t - swingAt, 15, 0.52));
  return (
    <Stage tone="dark">
      <SpeedGauge cx={720} cy={520} value={v} lit={lit} at={0.1} label="每天能出" readout={Math.max(2, Math.round(2 + 13 * Math.min(1, Math.max(0, (v - 0.12) / 0.85))))} unit="条" pop={swingAt} />
      <CostCard title="更贵的模型" from={20} to={200} at={0.6} countAt={0.9} xAt={1.9} note="贵了十倍" style={{left: 70, top: 410}} />
      <LibraryBin images={DEMO_COMPS} x={1040} y={384} at={2.1} fillFrom={2.4} fillTo={3.4} countTo={23} glow={lit} pick={(i) => i * 2} />
    </Stage>
  );
};

const DemoMockFrame: React.FC = () => (
  <Stage tone="light">
    <div style={{position: 'absolute', left: 90, top: 120, display: 'flex', gap: 30}}>
      {([0, 1, 2] as const).map((k) => (
        <Rise key={k} at={0.2 + k * 0.2} style={{position: 'relative', width: 400, height: 225, borderRadius: 18, overflow: 'hidden', boxShadow: '0 20px 40px rgba(20,16,50,0.18)'}}>
          <MockFrame kind={k} />
        </Rise>
      ))}
    </div>
    <Rise at={1.0} style={{position: 'absolute', left: 90, top: 440}}>
      <IdChip label="这一条" code="#2026-11-25-01" tone="light" />
    </Rise>
    <AskScore at={1.4} style={{left: 820, top: 420}} />
  </Stage>
);

const DemoPickGrid: React.FC = () => (
  <Stage tone="dark">
    <PickGrid images={DEMO_CARDS} at={0.2} count={15} top={300} pick={7} pickAt={2.2} />
  </Stage>
);

export const DEMOS: {id: string; name: string; sec: number; comp: React.FC}[] = [
  {id: 'Demo-BigStat', name: '大数字指标', sec: 4, comp: DemoBigStat},
  {id: 'Demo-ChapterCard', name: '章节卡', sec: 6.5, comp: DemoChapter},
  {id: 'Demo-StepNav', name: '步骤导航', sec: 3, comp: DemoStepNav},
  {id: 'Demo-ListTable', name: '清单表', sec: 5, comp: DemoListTable},
  {id: 'Demo-CompareDual', name: '对比双栏', sec: 4, comp: DemoCompare},
  {id: 'Demo-WindowMock', name: '窗口样机', sec: 5.5, comp: DemoWindow},
  {id: 'Demo-BlurQuote', name: '模糊金句', sec: 4, comp: DemoBlurQuote},
  {id: 'Demo-CommentCTA', name: '评论区引导', sec: 4, comp: DemoCTA},
  {id: 'Demo-Ledger', name: '总账表', sec: 6, comp: DemoLedger},
  {id: 'Demo-BarCompare', name: '进度条对比', sec: 4.5, comp: DemoBarCompare},
  {id: 'Demo-RingClock', name: '环形时钟', sec: 5.5, comp: DemoRingClock},
  {id: 'Demo-TimelineRail', name: '时间线节点轨', sec: 6.5, comp: DemoTimeline},
  {id: 'Demo-WaveCard', name: '波形卡', sec: 6, comp: DemoWave},
  {id: 'Demo-ChipArray', name: '标签块阵列', sec: 4, comp: DemoChips},
  {id: 'Demo-PhoneMock', name: '手机样机 + 编号角标', sec: 4, comp: DemoPhone},
  {id: 'Demo-TrioCompare', name: '三栏选手对比 + 打分卡', sec: 6, comp: DemoTrio},
  {id: 'Demo-CoverWall', name: '封面拼贴墙', sec: 4.5, comp: DemoCovers},
  {id: 'Demo-Verdict', name: '结论胶囊 + 竖排打勾清单', sec: 4, comp: DemoVerdict},
  {id: 'Demo-StrikeList', name: '划掉列表', sec: 4, comp: DemoStrikeList},
  {id: 'Demo-NumberedLines', name: '编号大字列表', sec: 4, comp: DemoNumbered},
  {id: 'Demo-FeatureTrio', name: '三栏能力卡', sec: 4.5, comp: DemoFeatureTrio},
  {id: 'Demo-RuleLog', name: '规则记录表', sec: 4.5, comp: DemoRuleLog},
  {id: 'Demo-ScrambleEnd', name: '乱码定格标题 + 结尾品牌字', sec: 5.5, comp: DemoScrambleEnd},
  {id: 'Demo-CardWallSeeds', name: '卡片墙 · 四个种子对比', sec: 6, comp: DemoSeeds},
  {id: 'Demo-HostSplit', name: '人像分栏', sec: 3.5, comp: DemoHostSplit},
  {id: 'Demo-DealCount', name: '发牌计数', sec: 5, comp: DemoDealCount},
  {id: 'Demo-StackDeck', name: '叠卡演示 + 刹车卡片墙 + 换色扫过', sec: 5.5, comp: DemoStackDeck},
  {id: 'Demo-SpeedGauge', name: '速度表 + 花钱卡 + 组件库盒子', sec: 5, comp: DemoSpeedGauge},
  {id: 'Demo-MockFrame', name: '示意画面 + 编号胶囊 + 打分卡', sec: 3, comp: DemoMockFrame},
  {id: 'Demo-PickGrid', name: '开场挑片 + 光标', sec: 3.5, comp: DemoPickGrid},
];
