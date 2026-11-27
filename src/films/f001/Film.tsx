// F001《组件库》4:3。时间点全部来自 timing.ts（真实口播逐句对齐）。人像和动画穿插：2、14、16、21 是真人出镜（人像裁成 3:4 卡片放在一侧，不整屏）。
import React from 'react';
import {AbsoluteFill, Audio, Img, random, staticFile} from 'remotion';
import {CardWall, CharDrop, Clip, Film, Fit, Float, Media, Move, Rise, Shot, Stage, Strike, Subtitle, TypeOn, VideoBackdrop, clamp01, inOutCubic, lerp, outCubic, outExpo, ramp, spring, useSec} from '../../lilac/base';
import {BigStat, BlurQuote, ChapterCard, CommentInput, CompareDual, ListTable, StatShift, Tag, WindowMock} from '../../lilac/components';
import {CountUp} from '../../lilac/components2';
import {CoverWall} from '../../lilac/components3';
import {CheckList, CodeBuild, FeatureTrio, MatchList, PlayerCard, ShotStrip, StrikeList, VerdictPill, VideoThumb} from '../../lilac/components4';
import {HostSplit} from '../../lilac/components5';
import {AskScore, CostCard, DealCount, IdChip, LibraryBin, Mini, MockFrame, PickGrid, RecolorWipe, SpeedGauge, StackCard, WordRail, brakeClock, brakeSpeed} from '../../lilac/components6';
import {Bgm, CoverFrame, SceneAt} from '../../lilac/film';
import {C, F, surface} from '../../lilac/theme';
import {CUES, E, L, S, TOTAL} from './timing';

export const F001_SECONDS = TOTAL;
const SEED = '2026-11-25 组件库';
const CARDS = Array.from({length: 16}).map((_, i) => staticFile(`film/cards/c${String(i).padStart(2, '0')}.jpg`));
// 第一轮拆出来的 23 个组件：名字 + 各自演示片里截的一张图（public/film/comps/k01…k23.jpg）
const COMPS = ['大数字', '章节卡', '步骤导航', '清单表', '对比双栏', '窗口样机', '模糊金句', '评论引导', '总账表', '进度条对比', '环形时钟', '时间线', '波形卡', '标签块', '手机样机', '三栏对比', '封面墙', '结论胶囊', '划掉列表', '编号大字', '三栏能力卡', '规则记录', '乱码标题'];
const COMP_IMG = COMPS.map((_, i) => staticFile(`film/comps/k${String(i + 1).padStart(2, '0')}.jpg`));
const W = 1440;
const HOST = staticFile('film/f001/host.mp4'); // 人像，和人声同一条时间轴
const VOICE = staticFile('film/f001/voice.wav');
const COVER = staticFile('film/f001/cover.png'); // 封面（Codex 出的第 2 张），放在第一帧
// 背景音乐：Mixkit「Relax Beat」（免署名可商用，来源见 public/bgm/来源.md）。几乎没有鼓；文件已抬 6 dB，约 -24 LUFS。
// 第一版用 House Vibez，用户嫌鼓点太密，换掉。
const BGM = staticFile('bgm/relax-beat.mp3');
const BGM_UNDER = 0.5; // 人声底下：比人声低 15 dB 左右（第一版低 18 dB，用户嫌小，抬了 3 dB）
const BGM_TAIL = 0.86; // 最后一句说完，音乐稍微抬起来收尾

/** 一个镜头：镜头号 n 的起止从 timing.ts 来。第 1 个镜头硬切进来，其余淡入盖住上一个 */
const Scene: React.FC<{n: number; to?: number; id: string; children: React.ReactNode}> = ({n, to, id, children}) => (
  <SceneAt from={S(n)} to={to ?? E(n)} fade={n === 1 ? 0 : 0.28} id={id}>
    {children}
  </SceneAt>
);

const Display: React.FC<{size: number; color?: string; style?: React.CSSProperties; children: React.ReactNode}> = ({size, color = C.white, style, children}) => (
  <div style={{fontFamily: F.display, fontSize: size, lineHeight: 1.12, color, whiteSpace: 'pre', ...style}}>{children}</div>
);

// 1 —— 开场：用成片卡来表示「一天两三条」到「睡醒十几条」
const S1: React.FC = () => {
  const t = useSec();
  const tA = L(1);
  const tB = L(1, 1);
  const N = 15;
  const tC = L(1, 2) - 0.1; // 「就可以有十几条成片」
  const pickAt = L(1, 3) + 0.05; // 「等着我挑」
  return (
    <Stage tone="dark">
      <CardWall images={CARDS} dim={0.84} blur={8} at={S(1)} />
      {/* 以前：一天，慢慢蹦出三张 */}
      <Move steps={[{at: tB - 0.1, x: 0, y: -40, scale: 0.42, opacity: 0.5}]} style={{position: 'absolute', left: 102, top: 150}}>
        <Rise at={tA - 0.05} dy={16}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 22, marginBottom: 28}}>
            <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 46, color: 'rgba(255,255,255,0.8)'}}>以前 · 一天最多</span>
            <span style={{fontFamily: F.display, fontSize: 96, lineHeight: 1, color: C.white}}>2-3</span>
            <span style={{fontFamily: F.display, fontSize: 50, color: C.white}}>条</span>
          </div>
        </Rise>
        <div style={{display: 'flex', gap: 30}}>
          {[0, 1, 2].map((i) => {
            const st = tA + 0.3 + i * 0.62;
            const a = spring(t - st, 12, 0.7);
            return (
              <div key={i} style={{opacity: t < st ? 0 : clamp01(a * 1.6) * (i === 2 ? 0.55 : 1), transform: `translateY(${(1 - a) * 40}px) scale(${lerp(0.9, 1, a)})`}}>
                <VideoThumb src={CARDS[[0, 4, 7][i]]} width={392} label={`成片 ${i + 1}`} />
              </div>
            );
          })}
        </div>
      </Move>
      {/* 现在：一觉睡醒，一下子铺开十几张，光标过去挑一张 */}
      <Rise at={tB} dy={20} style={{position: 'absolute', left: 660, top: 110, display: 'flex', alignItems: 'baseline', gap: 22}}>
        <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 46, color: 'rgba(255,255,255,0.85)'}}>一觉睡醒</span>
        <span style={{fontFamily: F.display, fontSize: 210, lineHeight: 0.9, color: C.lilac, fontVariantNumeric: 'tabular-nums'}}>{Math.min(N, Math.max(0, Math.floor((t - tC) / 0.07) + 1))}</span>
        <span style={{fontFamily: F.display, fontSize: 70, color: C.white}}>条成片</span>
      </Rise>
      <PickGrid images={CARDS} at={tC + 0.05} count={N} pick={7} pickAt={pickAt} />
    </Stage>
  );
};

// 2 —— 人像在左：一条视频讲明白
const S2: React.FC = () => (
  <Stage tone="light">
    <HostSplit src={HOST} at={S(2)} side="left" host={{cuts: [{at: L(2, 1) - 0.04, zoom: 1.34}]}}>
      <div style={{position: 'absolute', left: 0, top: 250}}>
        <CharDrop text="一条视频" at={L(2) + 0.05} per={0.06} style={{fontFamily: F.display, fontSize: 128, color: C.ink}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 400}}>
        <CharDrop text="讲明白" at={L(2) + 1.0} per={0.07} style={{fontFamily: F.display, fontSize: 168, color: C.violet}} />
      </div>
      <Rise at={L(2, 1) + 0.1} dy={20} style={{position: 'absolute', left: 0, top: 650}}>
        <Tag color={C.ink} size={38}>
          先说最早的做法
        </Tag>
      </Rise>
    </HostSplit>
  </Stage>
);

// 3 —— 每个动画都现场写：左边代码亮一行，右边画面多一样
const S3: React.FC = () => {
  const t = useSec();
  const a0 = L(3) + 0.15;
  const step = (E(3) - 0.9 - a0) / 5;
  const at = [0, 1, 2, 3, 4].map((i) => a0 + i * step);
  const bars = [0.35, 0.55, 0.45, 0.9];
  return (
    <Stage tone="light">
      <div style={{position: 'absolute', left: 84, top: 130}}>
        <CodeBuild
          at={S(3) + 0.1}
          title="动画代码"
          tag="现场写"
          codeW={620}
          viewW={618}
          height={590}
          fontSize={24}
          viewTone="dark"
          lineAt={at}
          targets={[{x: 309, y: 295}, {x: 230, y: 150}, {x: 210, y: 285}, {x: 309, y: 410}, {x: 180, y: 505}]}
          lines={['<Card tone="dark">', '  <BigNumber value={104} />', '  <Label>条视频 · 全自动</Label>', '  <Bars data={[3, 5, 4, 9]} />', '  <Verdict ok>涨粉 5 万</Verdict>']}
          pieces={[
            <div style={{position: 'absolute', inset: 26, borderRadius: 22, background: 'linear-gradient(160deg, #2B2540, #17171C)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)'}} />,
            <div style={{position: 'absolute', left: 62, top: 60}}>
              <CountUp to={104} at={at[1] + 0.1} dur={0.7} style={{fontFamily: F.display, fontSize: 190, lineHeight: 1, color: C.lilac}} />
            </div>,
            <div style={{position: 'absolute', left: 66, top: 262, fontFamily: F.body, fontWeight: 900, fontSize: 38, color: '#fff'}}>条视频 · 全自动</div>,
            <div style={{position: 'absolute', left: 66, right: 66, top: 340, height: 120, display: 'flex', alignItems: 'flex-end', gap: 18}}>
              {bars.map((b, i) => (
                <div key={i} style={{flex: 1, height: `${b * 100 * ramp(t, at[3] + 0.15 + i * 0.08, 0.5, outExpo)}%`, borderRadius: 10, background: i === 3 ? C.lilac : 'rgba(255,255,255,0.18)'}} />
              ))}
            </div>,
            <div style={{position: 'absolute', left: 62, top: 478}}>
              <VerdictPill at={at[4] + 0.1} ok text="涨粉 5 万" size={34} />
            </div>,
          ]}
        />
      </div>
      <VerdictPill at={L(3, 2) + 0.15} ok={false} text="写一条，改一条" size={44} style={{position: 'absolute', left: 84, top: 770}} />
    </Stage>
  );
};

// 4 —— 今天一个样，明天另一个样。两张卡各跟各的那句话入场，位置一开始就占好，不会互相挤
const S4: React.FC = () => (
  <Stage tone="light">
    <div style={{position: 'absolute', left: 90, top: 96}}>
      <CompareDual
        at={L(4) + 0.1}
        rightAt={L(4, 1) - 0.05}
        ghost="明天呢？"
        cardW={610}
        cardH={500}
        gap={40}
        tagSize={32}
        left={{
          tag: '今天做的',
          node: (
            <AbsoluteFill style={{background: '#17171C', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
                <CountUp to={104} at={L(4) + 0.3} dur={0.7} style={{fontFamily: F.display, fontSize: 210, lineHeight: 1, color: C.lilac}} />
                <span style={{fontFamily: F.display, fontSize: 84, color: '#fff'}}>条</span>
              </div>
            </AbsoluteFill>
          ),
        }}
        right={{
          tag: '明天做的',
          node: (
            <AbsoluteFill style={{background: '#F4EFE4', alignItems: 'flex-start', justifyContent: 'flex-end', padding: 50}}>
              <div style={{fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 170, color: '#C2410C', transform: 'rotate(-4deg)'}}>104</div>
              <div style={{fontFamily: F.body, fontWeight: 400, fontSize: 46, color: '#7C2D12'}}>条视频……</div>
            </AbsoluteFill>
          ),
        }}
      />
    </div>
    <AbsoluteFill style={{alignItems: 'center', top: 772, bottom: 'auto', height: 120}}>
      <VerdictPill at={L(4, 2) + 0.05} ok={false} text="同一个动画，两个样子" size={46} />
    </AbsoluteFill>
  </Stage>
);

// 6 —— 挑几条片子，一个镜头一个镜头拆
const S6: React.FC = () => (
  <Stage tone="dark">
    <div style={{position: 'absolute', left: 90, top: 150}}>
      <CharDrop text={[{t: '挑几条最喜欢的片子，'}, {t: '逐镜头拆', color: C.lilac}]} at={L(6)} per={0.06} style={{fontFamily: F.display, fontSize: 68, color: C.white}} />
    </div>
    <div style={{position: 'absolute', left: 90, top: 300}}>
      <FeatureTrio
        width={1260}
        cardH={236}
        itemAt={[L(6) + 0.3, L(6) + 0.65, L(6) + 1.0]}
        items={[
          {title: '对标一', node: <MockFrame kind={0} />},
          {title: '对标二', node: <MockFrame kind={1} />},
          {title: '对标三', node: <MockFrame kind={2} />},
        ]}
      />
    </div>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{position: 'absolute', left: 90 + i * 431, top: 640}}>
        <ShotStrip at={L(6, 1) + 0.15 + i * 0.25} count={6} cellW={58} />
      </div>
    ))}
  </Stage>
);

// 7 —— 三个真组件现场演示
const S7: React.FC = () => {
  const t = useSec();
  return (
    <Stage tone="light">
      <div style={{position: 'absolute', left: 80, top: 200}}>
        <FeatureTrio
          tone="light"
          width={1280}
          cardH={360}
          itemAt={[L(7) - 0.05, L(7, 1) - 0.05, L(7, 2) - 0.05]}
          items={[
            {
              title: '大数字怎么跳',
              node: (
                <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
                  <CountUp to={104} at={L(7) + 0.15} dur={0.9} style={{fontFamily: F.display, fontSize: 170, color: C.lilac}} />
                </AbsoluteFill>
              ),
            },
            {
              title: '前后对比怎么摆',
              node: (
                <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
                  <div style={{transform: 'scale(0.42)', width: 900, flexShrink: 0}}>
                    <StatShift at={L(7, 1) + 0.1} hold={0.5} gap={70} tone="dark" fromLabel="以前" from="20" fromUnit="小时" toLabel="现在" to="30" toUnit="分钟" />
                  </div>
                </AbsoluteFill>
              ),
            },
            {
              title: '清单念到哪行亮哪行',
              node: (
                <AbsoluteFill style={{justifyContent: 'center', padding: '0 34px', gap: 18}}>
                  {['查资料', '写稿', '配音', '剪辑'].map((s, i) => {
                    const on = ramp(t, L(7, 3) - 0.1 + i * 0.4, 0.25);
                    return (
                      <div key={s} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '10px 16px', borderRadius: 12, background: `rgba(201,184,246,${on * 0.14})`, opacity: lerp(0.3, 1, on)}}>
                        <span style={{fontFamily: 'Menlo, monospace', fontSize: 18, color: C.lilac}}>{`0${i + 1}`}</span>
                        <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 34, color: '#fff'}}>{s}</span>
                      </div>
                    );
                  })}
                </AbsoluteFill>
              ),
            },
          ]}
        />
      </div>
    </Stage>
  );
};

// 8 —— 二十三个组件：镜头卡一张张闪过摞成一摞，再发牌一样铺成一面，边铺边数到 23。话交给字幕，画面不再写大标题
const S8: React.FC = () => (
  <Stage tone="dark">
    <AbsoluteFill style={{background: 'radial-gradient(60% 50% at 50% 40%, rgba(124,84,230,0.22) 0%, rgba(124,84,230,0) 100%)'}} />
    {/* 在「……的组件」说完前闪完；「第一轮拆下来」开始铺 */}
    <DealCount images={COMP_IMG} names={COMPS} flashAt={L(8) - 0.04} flashEnd={L(8, 1) - 0.22} dealAt={L(8, 1) - 0.05} />
  </Stage>
);

// 10 —— 和原片上下摆在一起，一帧一帧对
const S10: React.FC = () => {
  const t = useSec();
  const frame = Math.max(0, Math.floor((t - L(10, 2)) * 6)) + 118;
  return (
    <Stage tone="light">
      <PlayerCard label="原片" at={L(10) - 0.05} playAt={L(10) + 0.3} playDur={E(10) - L(10)} width={690} style={{position: 'absolute', left: 90, top: 60}}>
        <Clip src={staticFile('film/ref-blur.mp4')} at={S(10)} />
      </PlayerCard>
      <PlayerCard label="复刻" labelColor={C.violet} at={L(10, 1) - 0.25} playAt={L(10) + 0.3} playDur={E(10) - L(10)} width={690} style={{position: 'absolute', left: 90, top: 486}}>
        <Clip src={staticFile('film/replica-v3open.mp4')} at={S(10)} />
      </PlayerCard>
      <Rise at={L(10, 2) - 0.1} dy={24} style={{position: 'absolute', left: 860, top: 110}}>
        <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 38, color: C.gray}}>逐帧对比</div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 8}}>
          <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 40, color: C.ink}}>第</span>
          <span style={{fontFamily: F.display, fontSize: 170, lineHeight: 1, color: C.violet, fontVariantNumeric: 'tabular-nums'}}>{frame}</span>
          <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 40, color: C.ink}}>帧</span>
        </div>
      </Rise>
      <CheckList at={L(10, 2) + 0.2} title="对的是这几样" items={['位置', '大小', '快慢', '卡点']} itemAt={[L(10, 2) + 0.45, L(10, 2) + 0.7, L(10, 2) + 0.95, L(10, 2) + 1.2]} style={{position: 'absolute', left: 860, top: 450}} />
    </Stage>
  );
};

// 11 + 12 —— 像了才收，不像接着改；然后金句
const S11: React.FC = () => (
  <Stage tone="light">
    <BlurQuote at={L(12, 1) - 0.15} text={[{t: '剪一条片子，'}, {t: '简单多了', color: C.violet}]} tone="light" size={104}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 60, paddingBottom: 120}}>
        <VerdictPill at={L(11) + 0.1} ok text="像了  →  收进库里" size={68} />
        <VerdictPill at={L(11, 2) + 0.05} ok={false} text="不像  →  接着改" size={68} />
        <Rise at={L(12) + 0.05} dy={20}>
          <Tag color={C.ink} size={36}>
            库，就这么一个个攒起来
          </Tag>
        </Rise>
      </AbsoluteFill>
    </BlurQuote>
  </Stage>
);

// 13 —— 看这句话讲什么，从库里挑，卡在点上
const thumb = (i: number) => <Img src={CARDS[i]} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
const S13: React.FC = () => (
  <Stage tone="dark">
    <div style={{position: 'absolute', left: 100, top: 90}}>
      <CharDrop text={[{t: '不用想动画，只管'}, {t: '挑', color: C.lilac}]} at={L(13)} per={0.06} style={{fontFamily: F.display, fontSize: 72, color: C.white}} />
    </div>
    <div style={{position: 'absolute', left: 100, top: 240}}>
      <MatchList
        width={1240}
        rowAt={[L(13, 1), L(13, 1) + 0.8, L(13, 2)]}
        hitAt={L(13, 3)}
        rows={[
          {text: '「以前 20 小时，现在 30 分钟」', name: '旧值换新值', thumb: thumb(0)},
          {text: '「第一步查资料，第二步写稿……」', name: '清单表', thumb: thumb(1)},
          {text: '「这一点它做到了」', name: '结论胶囊', thumb: thumb(11)},
        ]}
      />
    </div>
  </Stage>
);

// 14 —— 人像在右：这一条也是它剪的
const S14: React.FC = () => (
  <Stage tone="light">
    <HostSplit src={HOST} at={S(14)} side="right" host={{cuts: [{at: L(14, 1) - 0.04, zoom: 1.34}, {at: L(14, 2) - 0.04, zoom: 1.18}]}}>
      <div style={{position: 'absolute', left: 0, top: 250}}>
        <CharDrop text="你现在看到的这条" at={L(14) + 0.35} per={0.06} style={{fontFamily: F.display, fontSize: 72, color: C.ink}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 360}}>
        <CharDrop text={[{t: '也是 '}, {t: 'AI 剪的', color: C.violet}]} at={L(14, 1) + 0.05} per={0.07} style={{fontFamily: F.display, fontSize: 92, color: C.ink}} />
      </div>
      <Rise at={L(14, 2)} dy={20} style={{position: 'absolute', left: 0, top: 600}}>
        <Tag color={C.ink} size={38}>
          那你可能会问……
        </Tag>
      </Rise>
    </HostSplit>
  </Stage>
);

// 15 —— 都用一个库，会不会长一个样？
const S15: React.FC = () => (
  <Stage tone="dark">
    <div style={{position: 'absolute', left: 100, top: 80}}>
      <CharDrop text={[{t: '几十条片子，会不会'}, {t: '长一个样', color: C.lilac}, {t: '？'}]} at={L(15, 1)} per={0.06} style={{fontFamily: F.display, fontSize: 66, color: C.white}} />
    </div>
    <CoverWall at={L(15) + 0.1} count={12} cols={4} cellW={296} stagger={0.1} order="row" images={[CARDS[0]]} style={{position: 'absolute', left: 100, top: 230}} />
  </Stage>
);

// 16 —— 人像在左：完全不会
const S16H: React.FC = () => (
  <Stage tone="light">
    <HostSplit src={HOST} at={S(16)} side="left">
      <div style={{position: 'absolute', left: 0, top: 290}}>
        <CharDrop text="完全不会" at={L(16)} per={0.07} style={{fontFamily: F.display, fontSize: 146, color: C.ink}} />
      </div>
      <VerdictPill at={L(16, 1) + 0.35} ok={false} text="不是套模板" size={58} style={{position: 'absolute', left: 0, top: 520}} />
    </HostSplit>
  </Stage>
);

// 17 —— 每条片子一个编号，一个规矩
const S17N: React.FC = () => (
  <Stage tone="dark">
    <AbsoluteFill style={{filter: 'blur(14px)', opacity: 0.3}}>
      <CoverWall at={S(17) - 3} count={12} cols={4} cellW={296} stagger={0} order="row" images={[CARDS[0]]} style={{position: 'absolute', left: 100, top: 230}} />
    </AbsoluteFill>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 46, paddingBottom: 110}}>
      <CharDrop text={[{t: '每条片子，'}, {t: '一个编号', color: C.lilac}]} at={L(17) + 0.1} per={0.06} style={{fontFamily: F.display, fontSize: 96, color: C.white}} />
      <Rise at={L(17) + 0.9} dy={24}>
        <IdChip label="这一条" code="#2026-11-25-01" />
      </Rise>
      <Rise at={L(17, 1) + 0.1} dy={20}>
        <span style={{fontFamily: F.display, fontSize: 64, color: C.white}}>再定一个规矩</span>
      </Rise>
    </AbsoluteFill>
  </Stage>
);

// 18 —— 同一个组件，四张卡一张盖一张：快慢、方向、角度、颜色，每张都在卡里真的变给你看
const KW = 1240; // 演示卡宽
const KH = (KW * 9) / 16;
const WALL: React.ComponentProps<typeof CardWall> = {images: CARDS, dim: 0.1, tilt: 46, angle: -14, speed: 1, drift: 0, rowSpeeds: [34, -22, 46, -30, 26, -40, 30, -18]};
const stateAt = (tau: number, steps: [number, string][]) => [...steps].reverse().find(([a]) => tau >= a)?.[1] ?? steps[0][1];
const dot = (c: string) => <span style={{width: 30, height: 30, borderRadius: 15, background: c, boxShadow: 'inset 0 0 0 2px rgba(20,20,23,0.35)'}} />;
const S18: React.FC = () => {
  const t = useSec();
  // 四个词连着念只有 1.6 秒，每张卡要 1 秒才看得清：所以卡从这个镜头一开头就走，
  // 最后一张「颜色」卡在口播说到「颜色」那一刻盖上，前三张把之前的时间平分。
  const T0 = S(18) + 0.04;
  const T3 = L(18, 2) - 0.42;
  const D = (T3 - T0) / 3;
  const T = [T0, T0 + D, T0 + 2 * D, T3];
  const tau = T.map((x) => t - x);

  // 1 快慢：极快 → 突然慢到快停下
  const brake = {fast: 64, slow: 0.12, brakeAt: D * 0.5, dur: 0.08};
  const u = Math.max(0, tau[0]);
  const speedNow = brakeSpeed(u, brake);

  // 2 方向：从左往右 → 从上往下 → 从右往左。所有排朝同一个方向走，才看得出方向
  const d1 = D * 0.36;
  const d2 = D * 0.68;
  const u2 = Math.max(0, tau[1]);
  const clock2 = 20 + 14 * (Math.min(u2, d1) - Math.max(0, u2 - d2));
  const offY2 = 900 * Math.max(0, Math.min(u2, d2) - d1);
  const arrow = 90 * spring(u2 - d1, 18, 0.72) + 90 * spring(u2 - d2, 18, 0.72);

  // 3 角度：放平 → 俯视 → 斜着看
  const u3 = Math.max(0, tau[2]);
  const pA = spring(u3 - 0.04, 13, 0.85);
  const pB = spring(u3 - D * 0.36, 13, 0.85);
  const pC = spring(u3 - D * 0.68, 13, 0.85);

  // 4 颜色：黑白 → 紫白 → 黑金
  const u4 = Math.max(0, tau[3]);
  const c1 = 0.34;
  const c2 = 0.84;
  return (
    <Stage tone="dark">
      <StackCard
        i={0}
        at={T[0]}
        coverAt={T[1]}
        from={[0, 120, 0]}
        rest={[-16, 10, -2]}
        word="快慢"
        state={stateAt(u, [[0, '极快'], [brake.brakeAt + brake.dur, '慢到快停下']])}
        corner={<div style={{background: 'rgba(10,10,14,0.82)', borderRadius: 22, padding: '10px 26px', fontFamily: 'Menlo, monospace', fontSize: 40, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>速度 ×{speedNow >= 10 ? speedNow.toFixed(0) : speedNow.toFixed(1)}</div>}
      >
        <Mini width={KW}>
          <CardWall {...WALL} clock={brakeClock(u, brake)} streak={lerp(26, 0, clamp01((u - brake.brakeAt) / brake.dur))} />
        </Mini>
      </StackCard>
      <StackCard i={1} at={T[1]} coverAt={T[2]} from={[230, 110, 7]} rest={[14, -8, 1.5]} word="方向" state={stateAt(u2, [[0, '从左往右'], [d1, '从上往下'], [d2, '从右往左']])}>
        <Mini width={KW}>
          <CardWall {...WALL} rowSpeeds={[40]} clock={clock2} offsetY={offY2} />
        </Mini>
        <div style={{position: 'absolute', left: KW / 2 - 85, top: KH / 2 - 85, width: 170, height: 170, borderRadius: 85, background: 'rgba(10,10,14,0.82)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${arrow}deg)`}}>
          <svg width="96" height="96" viewBox="0 0 24 24" fill="none" stroke={C.lilac} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12 H21 M14 5 L21 12 L14 19" />
          </svg>
        </div>
      </StackCard>
      <StackCard i={2} at={T[2]} coverAt={T[3]} from={[-230, 110, -7]} rest={[-10, 8, -1]} word="角度" state={stateAt(u3, [[0, '放平'], [D * 0.36, '俯视'], [D * 0.68, '斜着看']])}>
        <Mini width={KW}>
          <CardWall {...WALL} angle={lerp(lerp(-14, 0, pA), -28, pC)} tilt={lerp(lerp(46, 8, pB), 58, pC)} zoom={lerp(lerp(1.28, 1.0, pB), 1.34, pC)} />
        </Mini>
      </StackCard>
      <StackCard
        i={3}
        at={T[3]}
        from={[230, 110, 7]}
        rest={[0, 0, 0]}
        word="颜色"
        state={
          u4 < c1 + 0.17 ? (
            <>
              {dot('#16161A')}
              {dot('#FFFFFF')}黑 + 白
            </>
          ) : u4 < c2 + 0.17 ? (
            <>
              {dot('#6A3CE0')}
              {dot('#FFFFFF')}紫 + 白
            </>
          ) : (
            <>
              {dot('#16161A')}
              {dot('#E9B949')}黑 + 金
            </>
          )
        }
      >
        <Mini width={KW}>
          <CardWall {...WALL} />
        </Mini>
        <RecolorWipe
          stages={[
            {at: T[3] + c1, color: '#6A3CE0', mode: 'screen'},
            {at: T[3] + c2, color: '#E9B949', mode: 'multiply'},
          ]}
        />
      </StackCard>
      <WordRail words={['快慢', '方向', '角度', '颜色']} at={T} />
    </Stage>
  );
};

// 19 —— 版式和卡点不动
const S19: React.FC = () => (
  <Stage tone="light">
    <div style={{position: 'absolute', left: 130, top: 190}}>
      <CheckList variant="big" at={S(19)} items={['版式  不动', '卡点  不动']} itemAt={[L(19) + 0.05, L(19) + 0.65]} />
    </div>
    <div style={{position: 'absolute', left: 130, top: 520}}>
      <CharDrop text="看着像是一个风格" at={L(19, 1)} per={0.06} style={{fontFamily: F.display, fontSize: 104, color: C.ink}} />
    </div>
    <div style={{position: 'absolute', left: 130, top: 660}}>
      <CharDrop text="但不会撞脸" at={L(19, 2)} per={0.07} style={{fontFamily: F.display, fontSize: 136, color: C.violet}} />
    </div>
  </Stage>
);

// 20 —— 提效是一块速度表：换更贵的模型，指针只挪一点（打叉）；组件一张张攒进库，指针一下拉满
const S20: React.FC = () => {
  const t = useSec();
  const CX = 720;
  const CY = 520;
  const BX = 1040; // 组件库盒子
  const BY = 384;
  // 时间点（跟着口播的字）
  const tIn = S(20) + 0.04;
  const tChip = L(20, 1) + 0.5; // 「换」
  const tPrice = L(20, 1) + 0.78; // 「多贵」
  const tPlug = L(20, 1) + 0.9;
  const tX = L(20, 1) + 1.42; // 「模型」说完
  const tBox = L(20, 2) + 0.08; // 「而是」
  const tC0 = L(20, 2) + 0.3; // 「标准」开始往库里攒
  const tC1 = L(20, 2) + 1.2;
  const tPulse = L(20, 2) + 1.26;
  const tSwing = L(20, 2) + 1.36; // 「库」
  const swing = spring(t - tSwing, 15, 0.52);
  const lit = ramp(t, tSwing, 0.25);
  const v = Math.min(1.03, 0.12 + 0.006 * Math.sin(t * 11) * (1 - lit) + 0.08 * spring(t - tPlug, 10, 0.7) + 0.07 * ramp(t, tC0, tC1 - tC0) + 0.7 * swing);
  const perDay = Math.max(2, Math.round(2 + 13 * clamp01((v - 0.12) / 0.85)));
  const plug = ramp(t, tPlug - 0.15, 0.25);
  const chipDim = ramp(t, tX + 0.15, 0.3);
  const pulse = ramp(t, tPulse, 0.12) * (1 - ramp(t, tSwing + 0.15, 0.4));
  return (
    <Stage tone="dark">
      <AbsoluteFill style={{background: `radial-gradient(42% 40% at 50% 48%, rgba(124,84,230,${0.08 + 0.24 * lit}) 0%, rgba(124,84,230,0) 100%)`}} />
      <AbsoluteFill style={{alignItems: 'center', top: 76, bottom: 'auto', height: 120}}>
        <CharDrop text={[{t: 'AI 剪辑想'}, {t: '提效', color: C.lilac}]} at={L(20) + 0.55} per={0.06} style={{fontFamily: F.display, fontSize: 76, color: C.white}} />
      </AbsoluteFill>
      <SpeedGauge cx={CX} cy={CY} value={v} lit={lit} at={tIn} label="每天能出" readout={perDay} unit="条" pop={tSwing}>
        {/* 模型插上去的线、库送过来的光 */}
        <line x1={376} y1={CY} x2={lerp(376, 438, plug)} y2={CY} stroke="rgba(255,255,255,0.45)" strokeWidth={5} strokeDasharray="10 10" style={{opacity: plug * lerp(1, 0.35, chipDim)}} />
        <line x1={BX - 4} y1={CY + 16} x2={1000} y2={CY + 8} stroke={C.lilac} strokeWidth={6} strokeLinecap="round" style={{opacity: pulse, filter: 'drop-shadow(0 0 10px rgba(201,184,246,0.9))'}} />
      </SpeedGauge>
      <CostCard title="更贵的模型" from={20} to={200} at={tChip} countAt={tPrice} xAt={tX} note="贵了十倍" style={{left: 70, top: CY - 110}} />
      <LibraryBin images={COMP_IMG} x={BX} y={BY} at={tBox} fillFrom={tC0} fillTo={tC1} countTo={23} glow={lit} pick={(i) => i * 2} />
    </Stage>
  );
};

// 21 —— 人像在右：评论区打个分
const S21: React.FC = () => (
  <Stage tone="light">
    <HostSplit src={HOST} at={S(21)} side="right">
      <div style={{position: 'absolute', left: 0, top: 150}}>
        <CharDrop text="这条视频，跟人工剪的" at={L(21) + 0.1} per={0.05} style={{fontFamily: F.display, fontSize: 60, color: C.ink}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 240}}>
        <CharDrop text={[{t: '能差多少', color: C.violet}, {t: '？'}]} at={L(21, 1)} per={0.07} style={{fontFamily: F.display, fontSize: 120, color: C.ink}} />
      </div>
      <AskScore at={L(21, 1) + 0.5} style={{left: 240, top: 430}} />
      <div style={{position: 'absolute', left: 0, top: 730, transform: 'scale(1.08)', transformOrigin: 'left top'}}>
        <CommentInput at={L(21, 2) - 0.15} word="我打 8 分" placeholder="评论区" />
      </div>
    </HostSplit>
  </Stage>
);

export const F001: React.FC = () => (
  <Film seed={SEED}>
    <AbsoluteFill style={{background: C.dark, width: W}}>
      <Audio src={VOICE} />
      <Bgm src={BGM} under={BGM_UNDER} tail={BGM_TAIL} tailAt={87.75} />
      <Scene n={1} id="开场"><S1 /></Scene>
      <Scene n={2} id="人像-讲明白"><S2 /></Scene>
      <Scene n={3} id="现场写"><S3 /></Scene>
      <Scene n={4} id="两个样子"><S4 /></Scene>
      <Scene n={6} id="挑片子"><S6 /></Scene>
      <Scene n={7} id="三个演示"><S7 /></Scene>
      <Scene n={8} id="二十三个"><S8 /></Scene>
      <Scene n={10} id="逐帧对"><S10 /></Scene>
      <Scene n={11} to={E(12)} id="收进库"><S11 /></Scene>
      <Scene n={13} id="挑组件"><S13 /></Scene>
      <Scene n={14} id="人像-这一条"><S14 /></Scene>
      <Scene n={15} id="会不会一样"><S15 /></Scene>
      <Scene n={16} id="人像-不会"><S16H /></Scene>
      <Scene n={17} id="编号"><S17N /></Scene>
      <Scene n={18} id="四个样"><S18 /></Scene>
      <Scene n={19} id="不撞脸"><S19 /></Scene>
      <Scene n={20} id="攒成库"><S20 /></Scene>
      <Scene n={21} id="人像-打个分"><S21 /></Scene>
      <ChapterCard variant="number" fx="scramble" index={1} title="换个思路" at={S(5)} out={E(5) + 0.05} />
      <ChapterCard variant="number" fx="scramble" index={2} title="得验" at={S(9)} out={E(9) + 0.05} />
      <Subtitle cues={CUES} />
      <CoverFrame src={COVER} />
    </AbsoluteFill>
  </Film>
);
