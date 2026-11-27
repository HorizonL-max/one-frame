// F002《Remotion 对 HyperFrames》4:3。时间点全部来自 timing.ts（真实口播逐句对齐）。
// 人像镜头：1、5、8、17、25（3:4 卡片放一侧，不整屏）。16 是用 HyperFrames 真做的一镜（public/film/f002/hf-shot.mp4，工程在 work/f002/hf）。
// 23–24 是盲测擂台：说完「各跑一次」人声停下来，两条实测片并排一起播（静音），最后一秒揭晓名字，然后口播接「单看成片画面呢…」（timing.ts 里的 CUT / GAP）。
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, random, staticFile, useVideoConfig} from 'remotion';
import {CharDrop, Clip, Film, Rise, Stage, Subtitle, TypeOn, clamp01, inOutCubic, lerp, ramp, spring, useSec} from '../../lilac/base';
import {ChapterCard, CommentInput, CompareDual, Tag, TypeBox, WindowMock} from '../../lilac/components';
import {CodeBuild, FeatureTrio, VerdictPill} from '../../lilac/components4';
import {HostSplit} from '../../lilac/components5';
import {DealCount} from '../../lilac/components6';
import {Space3D} from '../../lilac/components7';
import {Balance, BlindDuel, ChipStorm, DuelItem, MiniTimeline, NameCard, RoutePair, SpringPlot, TilePile, ToggleRow} from '../../lilac/components8';
import {CoverFrame, SceneAt, SceneCard3D} from '../../lilac/film';
import {C, F, SH, surface} from '../../lilac/theme';
import {CUES, CUT, E, GAP, L, S, TOTAL} from './timing';
import {Layer, useWbWarp} from '../../wb';

export const F002_SECONDS = TOTAL;
const SEED = '2026-11-26 Remotion 对 HyperFrames';
const FPS = 30;
const HOST = staticFile('film/f002/host.mp4'); // 人像，和人声同一条时间轴
const VOICE = staticFile('film/f002/voice.wav');
const COVER = staticFile('film/f002/cover.png'); // 封面（Codex 出的），放在第一帧
const ARENA_HF = staticFile('film/f002/arena-hf.mp4'); // 擂台实测片：HyperFrames
const ARENA_RM = staticFile('film/f002/arena-rm.mp4'); // 擂台实测片：Remotion
const HF_SHOT = staticFile('film/f002/hf-shot.mp4'); // 第 16 镜：HyperFrames 渲染
const COMP_IMG = Array.from({length: 23}).map((_, i) => staticFile(`film/comps/k${String(i + 1).padStart(2, '0')}.jpg`));
// 背景音乐：作者自己的配乐「sing it loud 2」（不随仓库，2026-11-26 起是口播片的默认配乐），219 秒，比片子长，不用循环。
// 文件已降到 -24 LUFS。盲测段放实测片原声，音乐让开。
// 前两版：Relax Beat（配深色空间背景，用户觉得像科幻片）→ Just Chill（我挑的）→ 用户指定这首。
const BGM = staticFile('bgm/sing-it-loud-2.mp3');
const BGM_UNDER = 0.5;
const BGM_TAIL = 0.86;
// 擂台段：口播说完两条片子一起从头播（静音，配乐不断），最后一秒揭晓名字
const A_IN = CUT + 0.15;
const A_PLAY = CUT + 1.0;
const A_REVEAL = A_PLAY + 14;
const ARENA_VOL = 0.6; // 盲测时两条片的原声一起放：各压一点，叠起来和口播差不多响

const HOST_FACE = {faceX: 0.52, faceY: 0.33, focusX: 0.52};
const mono = 'Menlo, "SF Mono", monospace';

/** 一个镜头 = 一张立体镜头卡（film.tsx 的 SceneCard3D）：起止从 timing.ts 来，奇偶镜头朝两边侧，人像镜头角度小一些 */
const HOST_SHOTS = [1, 5, 8, 17, 25];
const Scene: React.FC<{n: number; to?: number; id: string; children: React.ReactNode}> = ({n, to, id, children}) => (
  <SceneCard3D from={S(n)} to={to ?? E(n)} id={id} side={n % 2 ? 1 : -1} host={HOST_SHOTS.includes(n)} lead={n === 1 ? 1 : 0}>
    {children}
  </SceneCard3D>
);

// 1 —— 人像在左：一句话交给 AI，时间线自己搭起来
const S1: React.FC = () => {
  const t = useSec();
  const send = spring(t - (L(1) + 1.55), 16, 0.6);
  return (
    <Stage tone="light">
      <HostSplit src={HOST} at={S(1)} side="left" host={{...HOST_FACE, cuts: [{at: L(1) + 1.75, zoom: 1.3}]}}>
        {/* 一句话 */}
        <Rise at={L(1) + 0.15} dy={24} style={{position: 'absolute', left: 0, top: 210, width: 560, height: 110, borderRadius: 55, display: 'flex', alignItems: 'center', padding: '0 14px 0 40px', boxSizing: 'border-box', ...surface('dark', true)}}>
          <TypeOn text="帮我剪一条视频" at={L(1) + 0.4} per={0.11} caret style={{fontFamily: F.body, fontWeight: 900, fontSize: 44, color: '#fff', flex: 1}} />
          <div style={{width: 82, height: 82, borderRadius: 41, background: C.lilac, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.18 * send * (1 - ramp(t, L(1) + 1.7, 0.3))})`}}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19 V5 M5 12 L12 5 L19 12" />
            </svg>
          </div>
        </Rise>
        {/* 时间线自己搭起来 */}
        <Rise at={L(1) + 1.6} dy={30} style={{position: 'absolute', left: 0, top: 380}}>
          <MiniTimeline at={L(1) + 1.7} w={560} h={330} />
        </Rise>
      </HostSplit>
    </Stage>
  );
};

// 2 —— 一堆 skill 和工具一个个冒出来，最后整面转起来发虚（眼花缭乱）
const TOOLS = ['Remotion', 'HyperFrames', 'Manim', '剪映', 'Blender', 'Three.js', 'FFmpeg', '可灵', 'Motion Canvas', 'GSAP', '即梦', 'Lottie', 'After Effects', 'skill × N', 'MCP', 'Canvas'];
const S2: React.FC = () => (
  <Stage tone="dark">
    <AbsoluteFill style={{background: 'radial-gradient(60% 50% at 50% 42%, rgba(124,84,230,0.20) 0%, rgba(124,84,230,0) 100%)'}} />
    <ChipStorm items={TOOLS} at={L(2) + 0.25} spinAt={L(2, 1) - 0.1} hot={2} />
  </Stage>
);

// 3 —— 复杂软件打叉；弯路对直路；终点只剩两张卡
const S3: React.FC = () => {
  const t = useSec();
  const xAt = L(3) + 1.5;
  const gone = ramp(t, L(3, 1) - 0.25, 0.4);
  const x = spring(t - xAt, 16, 0.55);
  // 路
  const r0 = L(3, 1) + 0.1;
  const cardAt = [L(3, 2) + 0.05, L(3, 2) + 0.35];
  return (
    <Stage tone="light">
      {/* 一个按钮和面板多到头疼的软件 */}
      <div style={{position: 'absolute', left: 300, top: 110, width: 840, height: 440, opacity: 1 - gone, transform: `translateY(150px) scale(${lerp(1.38, 1.1, gone)}) rotate(${gone * -4}deg)`, filter: `grayscale(${x}) blur(${gone * 6}px)`}}>
        <Rise at={L(3) + 0.1} dy={30} style={{position: 'absolute', inset: 0, borderRadius: 22, overflow: 'hidden', ...surface('dark', true)}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 46, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px'}}>
            {Array.from({length: 26}).map((_, i) => (
              <span key={i} style={{width: 20, height: 20, borderRadius: 5, background: i % 6 === 2 ? C.lilac : 'rgba(255,255,255,0.2)', opacity: t > L(3) + 0.2 + i * 0.02 ? 1 : 0}} />
            ))}
          </div>
          {[
            [16, 62, 170, 200],
            [200, 62, 400, 200],
            [614, 62, 210, 96],
            [614, 166, 210, 96],
          ].map(([l, tp, w, h], i) => (
            <div key={i} style={{position: 'absolute', left: l, top: tp, width: w, height: h, borderRadius: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: 12, display: 'flex', flexWrap: 'wrap', gap: 7, alignContent: 'flex-start', boxSizing: 'border-box'}}>
              {Array.from({length: i === 1 ? 0 : 18}).map((__, k) => (
                <span key={k} style={{width: 14 + ((k * 7 + i * 3) % 4) * 14, height: 10, borderRadius: 5, background: `rgba(255,255,255,${0.14 + ((k + i) % 3) * 0.08})`}} />
              ))}
            </div>
          ))}
          {[0, 1, 2, 3, 4].map((j) => (
            <div key={j} style={{position: 'absolute', left: 16, right: 16, top: 276 + j * 31, height: 23, display: 'flex', gap: 5}}>
              {Array.from({length: 9}).map((_, i) => (
                <div key={i} style={{flex: 1 + ((i * 5 + j * 3) % 4), borderRadius: 6, background: (i + j) % 4 === 0 ? 'rgba(201,184,246,0.7)' : 'rgba(255,255,255,0.13)', transform: `translateX(${Math.sin(t * 9 + i + j) * 2}px)`}} />
              ))}
            </div>
          ))}
        </Rise>
        {/* 红叉 */}
        <svg width="840" height="440" style={{position: 'absolute', inset: 0, opacity: t < xAt ? 0 : 1}}>
          <line x1={250} y1={60} x2={250 + 340 * clamp01(x * 1.6)} y2={60 + 320 * clamp01(x * 1.6)} stroke={C.red} strokeWidth={30} strokeLinecap="round" />
          <line x1={590} y1={60} x2={590 - 340 * clamp01(x * 1.6 - 0.5)} y2={60 + 320 * clamp01(x * 1.6 - 0.5)} stroke={C.red} strokeWidth={30} strokeLinecap="round" opacity={x > 0.32 ? 1 : 0} />
        </svg>
      </div>
      {/* 两条路：绕弯的灰线，直达的紫线 */}
      <RoutePair at={r0} />
      {/* 终点：只剩两张 */}
      {[0, 1].map((i) => {
        const a = spring(t - cardAt[i], 13, 0.6);
        return (
          <div key={i} style={{position: 'absolute', left: 250 + i * 490, top: 150, width: 450, height: 300, borderRadius: 28, overflow: 'hidden', opacity: t < cardAt[i] ? 0 : 1, transform: `translateY(${(1 - a) * 240}px) scale(${lerp(0.5, 1, a)}) rotate(${(i ? 3 : -3) * a}deg)`, boxShadow: SH.card}}>
            {i ? <NameCard name="HyperFrames" sub="" bg="linear-gradient(160deg, #F1ECFF, #FFFFFF)" fg={C.ink} ac={C.violet} size={66} /> : <NameCard name="Remotion" sub="" bg="linear-gradient(160deg, #2B2540, #17171C)" ac={C.lilac} size={66} />}
          </div>
        );
      })}
    </Stage>
  );
};

// 4 —— 老大哥 Remotion，刚开源的 HyperFrames
const S4: React.FC = () => (
  <Stage tone="light">
    <div style={{position: 'absolute', left: 90, top: 150}}>
      <CompareDual
        at={L(4) - 0.05}
        rightAt={L(4, 1) - 0.05}
        ghost="还有一个"
        cardW={610}
        cardH={500}
        gap={40}
        tagSize={34}
        left={{tag: '老大哥', node: <NameCard name="Remotion" sub="用 React 写视频" bg="linear-gradient(160deg, #2B2540, #17171C)" ac={C.lilac} />}}
        right={{tag: '刚开源', node: <NameCard name="HyperFrames" sub="用 HTML 写视频" bg="linear-gradient(160deg, #F1ECFF, #FFFFFF)" fg={C.ink} ac={C.violet} />}}
      />
    </div>
  </Stage>
);

// 5 —— 人像在右：两张卡上天平，晃来晃去分不出高下
const S5: React.FC = () => {
  const t = useSec();
  const play = ramp(t, L(5, 1) + 0.2, E(5) - L(5, 1) - 0.2, (p) => p);
  return (
    <Stage tone="light">
      <HostSplit src={HOST} at={S(5)} side="right" host={{...HOST_FACE, cuts: [{at: L(5, 1) - 0.04, zoom: 1.32}]}}>
        <Balance
          at={L(5) + 0.2}
          style={{position: 'absolute', left: 0, top: 270}}
          left={<NameCard name="Remotion" sub="" bg="linear-gradient(160deg, #2B2540, #17171C)" ac={C.lilac} size={40} />}
          right={<NameCard name="Hyper" sub="" bg="linear-gradient(160deg, #F1ECFF, #FFFFFF)" fg={C.ink} ac={C.violet} size={44} />}
        />
        {/* 一条视频：播放条走完 */}
        <Rise at={L(5, 1) + 0.05} dy={24} style={{position: 'absolute', left: 0, top: 730, width: 560, height: 84, borderRadius: 42, display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px', boxSizing: 'border-box', ...surface('dark', true)}}>
          <div style={{width: 0, height: 0, borderTop: '16px solid transparent', borderBottom: '16px solid transparent', borderLeft: '26px solid #fff'}} />
          <div style={{flex: 1, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.2)'}}>
            <div style={{width: `${play * 100}%`, height: '100%', borderRadius: 5, background: C.lilac}} />
          </div>
        </Rise>
      </HostSplit>
    </Stage>
  );
};

// 7 —— 三大流派
const GenNode: React.FC<{at: number; chipAt: number}> = ({at, chipAt}) => {
  const t = useSec();
  const p = ramp(t, at + 0.3, 1.1, inOutCubic);
  return (
    <AbsoluteFill style={{background: '#101014'}}>
      <AbsoluteFill style={{background: 'linear-gradient(150deg, #F7A96B 0%, #C55FA8 50%, #3A3C9C 100%)', clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}}>
        <div style={{position: 'absolute', left: '50%', top: '46%', width: 120, height: 120, marginLeft: -60, marginTop: -60, borderRadius: 60, background: 'rgba(255,240,210,0.92)', filter: 'blur(2px)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: '36%', background: 'rgba(20,16,60,0.55)'}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: `${p * 100}%`, top: 0, bottom: 0, width: 3, background: '#fff', opacity: p > 0 && p < 1 ? 0.9 : 0}} />
      <div style={{position: 'absolute', left: 16, right: 16, bottom: 16, display: 'flex', gap: 10}}>
        {['可灵', '即梦'].map((s, i) => (
          <Rise key={s} at={chipAt + 0.5 + i * 0.45} dy={14}>
            <Tag color="#fff" fg={C.ink} size={30}>
              {s}
            </Tag>
          </Rise>
        ))}
      </div>
    </AbsoluteFill>
  );
};
const CutNode: React.FC<{at: number}> = ({at}) => {
  const t = useSec();
  const rows = [
    [0.3, 0.22, 0.4],
    [0.18, 0.46, 0.28],
    [0.5, 0.2, 0.22],
  ];
  const head = ramp(t, at + 0.3, 2.4, (x) => x);
  return (
    <AbsoluteFill style={{background: '#17171C', padding: '34px 22px', justifyContent: 'center', gap: 16}}>
      {rows.map((r, j) => (
        <div key={j} style={{display: 'flex', gap: 8, height: 46}}>
          {r.map((w, i) => {
            const st = at + 0.25 + (j * 3 + i) * 0.12;
            const a = spring(t - st, 14, 0.7);
            return <div key={i} style={{flex: w, borderRadius: 10, opacity: t < st ? 0 : 1, transform: `scaleX(${a})`, transformOrigin: 'left', background: (i + j) % 3 === 0 ? C.lilac : (i + j) % 3 === 1 ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.12)'}} />;
          })}
        </div>
      ))}
      <div style={{position: 'absolute', top: 18, bottom: 18, left: `${6 + head * 86}%`, width: 3, background: '#fff', boxShadow: '0 0 12px rgba(255,255,255,0.8)'}} />
    </AbsoluteFill>
  );
};
const CodeNode: React.FC<{at: number; hotAt: number}> = ({at, hotAt}) => {
  const t = useSec();
  const lines = ['<Scene>', '  <Title drop />', '  <Chart to={104} />', '</Scene>'];
  const hot = ramp(t, hotAt, 0.4);
  return (
    <AbsoluteFill style={{background: '#101014', padding: '26px 24px', justifyContent: 'center', gap: 12}}>
      {lines.map((s, i) => {
        const st = at + 0.25 + i * 0.22;
        const n = Math.max(0, Math.floor((t - st) / 0.025));
        return (
          <div key={i} style={{fontFamily: mono, fontSize: 25, whiteSpace: 'pre', color: i === 1 || i === 2 ? lerp(0.7, 1, hot) > 0.85 ? C.lilac : '#D8D8E0' : '#8C8C95'}}>
            {s.slice(0, n)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const S7: React.FC = () => (
  <Stage tone="dark">
    <div style={{position: 'absolute', left: 90, top: 120}}>
      <CharDrop text={[{t: 'AI 做视频，'}, {t: '三大流派', color: C.lilac}]} at={L(7)} per={0.06} style={{fontFamily: F.display, fontSize: 84, color: C.white}} />
    </div>
    <div style={{position: 'absolute', left: 90, top: 300}}>
      <FeatureTrio
        width={1260}
        cardH={380}
        itemAt={[L(7, 1) - 0.05, L(7, 3) - 0.05, L(7, 4) - 0.05]}
        items={[
          {title: '① 模型直接画', node: <GenNode at={L(7, 1)} chipAt={L(7, 2)} />},
          {title: '② 素材让 AI 剪', node: <CutNode at={L(7, 3)} />},
          {title: '③ 写代码算出来', node: <CodeNode at={L(7, 4)} hotAt={L(7, 5)} />},
        ]}
      />
    </div>
    <Rise at={L(7, 5) + 0.1} dy={24} style={{position: 'absolute', left: 90 + 840 + 30, top: 800}}>
      <Tag color={C.lilac} fg={C.ink} size={40}>
        最近最火
      </Tag>
    </Rise>
  </Stage>
);

// 8 —— 人像在左：② 的小卡加 ③ 的小卡，合成你正在看的这条
const S8: React.FC = () => {
  const t = useSec();
  const a1 = L(8, 1) + 0.45;
  const a2 = L(8, 1) + 1.2;
  const m = ramp(t, L(8, 1) + 1.9, 0.5, inOutCubic);
  const out = spring(t - (L(8, 1) + 2.1), 13, 0.65);
  return (
    <Stage tone="light">
      <HostSplit src={HOST} at={S(8)} side="left" host={{...HOST_FACE, cuts: [{at: L(8, 1) - 0.04, zoom: 1.3}]}}>
        {[0, 1].map((i) => (
          <Rise key={i} at={i ? a2 : a1} dy={30} keep style={{position: 'absolute', left: i ? lerp(300, 250, m) : lerp(0, 50, m), top: lerp(180, 215, m), width: 260}}>
            <div style={{position: 'relative', height: 180, borderRadius: 22, overflow: 'hidden', boxShadow: SH.card}}>{i ? <CodeNode at={a2} hotAt={a2 + 0.6} /> : <CutNode at={a1} />}</div>
            <div style={{position: 'absolute', left: 14, top: 12, width: 44, height: 44, borderRadius: 22, background: i ? C.violet : '#fff', color: i ? '#fff' : C.ink, fontFamily: F.display, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.35)'}}>{i ? '③' : '②'}</div>
          </Rise>
        ))}
        <Rise at={a2 - 0.1} dy={0} from={0.4} style={{position: 'absolute', left: 255, top: 232, width: 50, textAlign: 'center', fontFamily: F.display, fontSize: 70, color: C.violet, opacity: 1 - m}}>
          +
        </Rise>
        {/* 合出来的：你正在看的这条（左人像、右动画的小样） */}
        <div style={{position: 'absolute', left: 0, top: 440, width: 560, height: 420, opacity: out > 0 ? 1 : 0, transform: `translateY(${(1 - out) * -60}px) scale(${lerp(0.7, 1, out)})`}}>
          <div style={{position: 'absolute', left: 276, top: 0, width: 8, height: 44, borderRadius: 4, background: C.violet}} />
          <div style={{position: 'absolute', left: 0, top: 54, width: 560, height: 360, borderRadius: 26, overflow: 'hidden', ...surface('light', true)}}>
            <div style={{position: 'absolute', left: 26, top: 26, width: 190, height: 254, borderRadius: 16, background: 'linear-gradient(170deg, #5A4A3C, #2A2420)', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 65, top: 48, width: 60, height: 60, borderRadius: 30, background: '#D9B79A'}} />
              <div style={{position: 'absolute', left: 25, top: 124, width: 140, height: 160, borderRadius: '60px 60px 0 0', background: '#4A3B2C'}} />
            </div>
            <div style={{position: 'absolute', left: 240, top: 26, width: 294, height: 254}}>
              <MiniTimeline at={L(8, 1) + 2.3} w={294} h={254} dark />
            </div>
            <div style={{position: 'absolute', left: 150, right: 150, bottom: 22, height: 40, borderRadius: 10, background: '#000'}} />
            <div style={{position: 'absolute', right: 22, top: 18, display: 'flex', alignItems: 'center', gap: 8}}>
              <span style={{width: 14, height: 14, borderRadius: 7, background: C.red, opacity: 0.5 + 0.5 * Math.sin(t * 6)}} />
            </div>
          </div>
        </div>
      </HostSplit>
    </Stage>
  );
};

// 9 —— 七种画法：五种在网页里，两种在网页外；越往右质感越高、门槛越高
const wayIcon = (i: number, c: string) => {
  const p = {fill: 'none', stroke: c, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const g = [
    <g key="0" {...p}><rect x="10" y="14" width="76" height="68" rx="10" /><path d="M10 34 H86 M36 34 V82 M48 50 H74 M48 64 H66" /></g>,
    <g key="1" {...p}><circle cx="34" cy="38" r="20" /><rect x="46" y="46" width="38" height="38" rx="6" /></g>,
    <g key="2" {...p}><path d="M12 70 C 26 30, 40 86, 54 46 S 76 30, 86 24" /><path d="M66 78 L84 60" /></g>,
    <g key="3" {...p}><circle cx="48" cy="48" r="34" /><path d="M24 62 C 40 40, 56 58, 74 32" /><path d="M20 44 C 36 26, 52 40, 66 20" /></g>,
    <g key="4" {...p}><path d="M48 12 L82 30 V66 L48 84 L14 66 V30 Z M48 48 L82 30 M48 48 L14 30 M48 48 V84" /></g>,
    <g key="5" {...p}><path d="M14 82 V14 M14 82 H84" /><path d="M14 60 C 30 20, 42 20, 52 48 S 74 80, 84 34" /></g>,
    <g key="6" {...p}><circle cx="48" cy="50" r="30" /><path d="M48 20 C 30 34, 30 66, 48 80 M48 20 C 66 34, 66 66, 48 80 M18 50 H78" /></g>,
  ];
  return (
    <svg width="96" height="96" viewBox="0 0 96 96">
      {g[i]}
    </svg>
  );
};
const WAYS = ['网页排版', 'Canvas 画布', '手绘笔刷', '着色器', 'Three.js', 'Manim', 'Blender'];
const S9: React.FC = () => {
  const t = useSec();
  const CW = 164;
  const GAPX = 18;
  const X0 = 92;
  const Y0 = 300;
  const CH = 270;
  const litAt = [L(9, 1), L(9, 2), L(9, 3), L(9, 4), L(9, 5), L(9, 7) + 0.25, L(9, 7) + 0.6].map((x) => x - 0.05);
  const b1 = ramp(t, L(9, 6), 0.5);
  const b2 = ramp(t, L(9, 7) + 0.2, 0.5);
  const arrow = ramp(t, L(9, 8) - 0.05, 0.9, inOutCubic);
  const w5 = 5 * CW + 4 * GAPX;
  const w2 = 2 * CW + GAPX;
  const x5 = X0 + 5 * (CW + GAPX);
  return (
    <Stage tone="light">
      <div style={{position: 'absolute', left: X0, top: 110}}>
        <CharDrop text={[{t: '写代码，'}, {t: '七种', color: C.violet}, {t: '画法'}]} at={L(9)} per={0.06} style={{fontFamily: F.display, fontSize: 92, color: C.ink}} />
      </div>
      {WAYS.map((name, i) => {
        const inAt = L(9) + 0.5 + i * 0.07;
        const a = spring(t - inAt, 13, 0.8);
        const on = spring(t - litAt[i], 14, 0.62);
        const lit = t >= litAt[i];
        const out = i >= 5;
        return (
          <div key={name} style={{position: 'absolute', left: X0 + i * (CW + GAPX), top: Y0 - on * 14 + (1 - a) * 40, width: CW, height: CH, opacity: t < inAt ? 0 : clamp01(a * 2)}}>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 24,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 22,
                ...(lit ? surface(out ? 'dark' : 'light', true) : {background: 'rgba(20,20,23,0.035)', border: '2px dashed rgba(20,20,23,0.14)'}),
              }}
            >
              <div style={{opacity: lit ? 1 : 0.28, transform: `scale(${lerp(0.86, 1, on)})`}}>{wayIcon(i, lit ? (out ? C.lilac : C.violet) : C.gray)}</div>
              <div style={{fontFamily: F.body, fontWeight: 900, fontSize: name.length > 6 ? 25 : 30, whiteSpace: 'nowrap', color: lit ? (out ? '#fff' : C.ink) : C.grayDim}}>{name}</div>
              <div style={{position: 'absolute', left: 14, top: 10, fontFamily: mono, fontSize: 20, color: lit ? (out ? C.lilac : C.violet) : C.grayDim}}>{`0${i + 1}`}</div>
            </div>
          </div>
        );
      })}
      {/* 括号：跑在网页里 / 网页之外 */}
      <div style={{position: 'absolute', left: X0, top: Y0 + CH + 24, width: w5, opacity: b1}}>
        <div style={{height: 20, borderLeft: `4px solid ${C.violet}`, borderRight: `4px solid ${C.violet}`, borderBottom: `4px solid ${C.violet}`, borderRadius: '0 0 14px 14px', transform: `scaleX(${lerp(0.6, 1, b1)})`}} />
        <div style={{textAlign: 'center', marginTop: 12, fontFamily: F.body, fontWeight: 900, fontSize: 36, color: C.violet}}>跑在网页里</div>
      </div>
      <div style={{position: 'absolute', left: x5, top: Y0 + CH + 24, width: w2, opacity: b2}}>
        <div style={{height: 20, borderLeft: `4px solid ${C.ink}`, borderRight: `4px solid ${C.ink}`, borderBottom: `4px solid ${C.ink}`, borderRadius: '0 0 14px 14px', transform: `scaleX(${lerp(0.6, 1, b2)})`}} />
        <div style={{textAlign: 'center', marginTop: 12, fontFamily: F.body, fontWeight: 900, fontSize: 36, color: C.ink}}>网页之外</div>
      </div>
      {/* 越往右：质感越高，门槛越高 */}
      <div style={{position: 'absolute', left: X0, top: 760, width: 1256, height: 110}}>
        <div style={{position: 'absolute', left: 0, top: 30, height: 14, width: `${arrow * 100}%`, borderRadius: 7, background: `linear-gradient(90deg, rgba(124,84,230,0.12), ${C.violet})`}} />
        <div style={{position: 'absolute', left: `calc(${arrow * 100}% - 8px)`, top: 15, width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', borderLeft: `34px solid ${C.violet}`, opacity: arrow > 0.02 ? 1 : 0}} />
        <Rise at={L(9, 8) + 0.5} dy={16} style={{position: 'absolute', right: 300, top: 62}}>
          <span style={{fontFamily: F.display, fontSize: 52, color: C.ink}}>质感越高</span>
        </Rise>
        <Rise at={L(9, 9) + 0.35} dy={16} style={{position: 'absolute', right: 30, top: 62}}>
          <span style={{fontFamily: F.display, fontSize: 52, color: C.violet}}>门槛越高</span>
        </Rise>
      </div>
    </Stage>
  );
};

// 10 —— 底层一模一样：无头浏览器 → 一帧一帧截图 → 拼成视频
const S10: React.FC = () => {
  const t = useSec();
  const nAt = [L(10, 1) - 0.05, L(10, 2) - 0.05, L(10, 3) - 0.05];
  const merge = ramp(t, L(10) + 1.9, 0.6, inOutCubic);
  const NW = 372;
  const NH = 330;
  const NX = [90, 534, 978];
  const NY = 470;
  const frameNo = Math.max(1, Math.floor((t - nAt[1]) * 30));
  const play = ramp(t, nAt[2] + 0.3, 1.6, (x) => x);
  const node = (i: number, title: string, body: React.ReactNode) => {
    const a = spring(t - nAt[i], 13, 0.75);
    return (
      <div key={i} style={{position: 'absolute', left: NX[i], top: NY + (1 - a) * 46, width: NW, height: NH, opacity: t < nAt[i] ? 0 : clamp01(a * 2), borderRadius: 26, overflow: 'hidden', ...surface('dark', false)}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 226, overflow: 'hidden'}}>{body}</div>
        <div style={{position: 'absolute', left: 26, bottom: 24, display: 'flex', alignItems: 'baseline', gap: 14}}>
          <span style={{fontFamily: mono, fontSize: 24, color: C.lilac}}>{`0${i + 1}`}</span>
          <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 38, color: '#fff'}}>{title}</span>
        </div>
      </div>
    );
  };
  return (
    <Stage tone="dark">
      <AbsoluteFill style={{background: 'radial-gradient(60% 46% at 50% 30%, rgba(124,84,230,0.18) 0%, rgba(124,84,230,0) 100%)'}} />
      {/* 两个名字靠拢，中间一个等号 */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: lerp(150, 44, merge)}}>
        {['Remotion', '=', 'HyperFrames'].map((n, i) =>
          i === 1 ? (
            <Rise key={n} at={L(10) + 2.0} dy={0} from={0.4} keep style={{fontFamily: F.display, fontSize: 96, lineHeight: 1, color: C.lilac}}>
              =
            </Rise>
          ) : (
            <Rise key={n} at={L(10) + (i ? 0.75 : 0.05)} dy={30} keep>
              <div style={{padding: '20px 40px', borderRadius: 30, fontFamily: F.display, fontSize: 62, color: i ? C.ink : '#fff', background: i ? '#fff' : 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.18)', boxShadow: SH.dark}}>{n}</div>
            </Rise>
          ),
        )}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center'}}>
        <CharDrop text={[{t: '底层干的事，'}, {t: '一模一样', color: C.lilac}]} at={L(10) + 2.4} per={0.05} style={{fontFamily: F.display, fontSize: 70, color: C.white}} />
      </div>
      {node(
        0,
        '无头浏览器',
        <AbsoluteFill style={{padding: 24}}>
          <div style={{flex: 1, borderRadius: 14, background: '#fff', overflow: 'hidden'}}>
            <div style={{height: 30, background: '#E7E7EE', display: 'flex', alignItems: 'center', gap: 7, paddingLeft: 12}}>
              {[0, 1, 2].map((k) => (
                <span key={k} style={{width: 10, height: 10, borderRadius: 5, background: '#C4C4CE'}} />
              ))}
            </div>
            <div style={{padding: 16, display: 'flex', flexDirection: 'column', gap: 10}}>
              <div style={{width: '62%', height: 22, borderRadius: 6, background: C.ink}} />
              <div style={{width: '84%', height: 12, borderRadius: 6, background: '#D5D5DD'}} />
              <div style={{width: `${40 + 30 * Math.abs(Math.sin(t * 2))}%`, height: 34, borderRadius: 8, background: C.violet}} />
            </div>
          </div>
        </AbsoluteFill>,
      )}
      {node(
        1,
        '一帧一帧截图',
        <AbsoluteFill>
          {[0, 1, 2, 3, 4].map((k) => {
            const ph = (((t - nAt[1]) * 3.2 + k) % 5) / 5;
            return <div key={k} style={{position: 'absolute', left: 40 + ph * 220, top: 50 - ph * 16, width: 150, height: 112, borderRadius: 10, background: `linear-gradient(140deg, #fff, #DCD3FB)`, border: '2px solid rgba(20,20,23,0.2)', opacity: Math.sin(ph * Math.PI), zIndex: Math.round(ph * 10), boxShadow: '0 10px 24px rgba(0,0,0,0.4)'}} />;
          })}
          <div style={{position: 'absolute', right: 22, bottom: 10, fontFamily: mono, fontSize: 28, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>{`帧 ${String(frameNo).padStart(4, '0')}`}</div>
        </AbsoluteFill>,
      )}
      {node(
        2,
        '拼成视频',
        <AbsoluteFill style={{padding: 24}}>
          <div style={{flex: 1, borderRadius: 14, background: 'linear-gradient(140deg, #3A2E6E, #17171C)', position: 'relative', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: '50%', top: '44%', marginLeft: -34, marginTop: -34, width: 68, height: 68, borderRadius: 34, background: 'rgba(255,255,255,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{marginLeft: 6, width: 0, height: 0, borderTop: '14px solid transparent', borderBottom: '14px solid transparent', borderLeft: `22px solid ${C.ink}`}} />
            </div>
            <div style={{position: 'absolute', left: 14, right: 14, bottom: 14, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.2)'}}>
              <div style={{width: `${play * 100}%`, height: '100%', borderRadius: 4, background: C.lilac}} />
            </div>
            <div style={{position: 'absolute', left: 14, top: 12, fontFamily: mono, fontSize: 22, color: '#fff', opacity: 0.8}}>FFmpeg → .mp4</div>
          </div>
        </AbsoluteFill>,
      )}
      {[0, 1].map((i) => (
        <Rise key={i} at={nAt[i + 1] - 0.1} dy={0} style={{position: 'absolute', left: NX[i] + NW + 14, top: NY + NH / 2 - 34, fontFamily: F.display, fontSize: 56, color: C.lilac}}>
          →
        </Rise>
      ))}
    </Stage>
  );
};

// 11 —— 两点区别：动画怎么写（手里画曲线、打关键帧）；现成素材有多少（空架子对满架子）
const S11: React.FC = () => {
  const t = useSec();
  const a = L(11, 1) + 0.1;
  const b = L(11, 2) + 0.05;
  const PW = 600;
  const PH = 560;
  // 左：一个点沿曲线走，下面一条关键帧轨
  const u = t < a + 0.4 ? 0 : ((t - a - 0.4) % 2.2) / 1.7;
  const p = inOutCubic(clamp01(u));
  const bez = (q: number) => {
    const P = [[70, 300], [190, 40], [390, 380], [530, 110]];
    const m = 1 - q;
    return [0, 1].map((k) => m * m * m * P[0][k] + 3 * m * m * q * P[1][k] + 3 * m * q * q * P[2][k] + q * q * q * P[3][k]);
  };
  const [bx, by] = bez(p);
  const draw = ramp(t, a + 0.2, 0.9, inOutCubic);
  const panel = (i: number, at: number, icon: string, body: React.ReactNode) => (
    <Rise key={i} at={at} dy={40} keep style={{position: 'absolute', left: 90 + i * 660, top: 150, width: PW, height: PH, borderRadius: 30, overflow: 'hidden', ...surface(i ? 'light' : 'dark', true)}}>
      {body}
      <div style={{position: 'absolute', left: 26, top: 22, display: 'flex', alignItems: 'center', gap: 14}}>
        <span style={{width: 52, height: 52, borderRadius: 26, background: i ? C.violet : C.lilac, color: i ? '#fff' : C.ink, fontFamily: F.display, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</span>
        <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 36, color: i ? C.ink : '#fff'}}>{icon}</span>
      </div>
    </Rise>
  );
  return (
    <Stage tone="light">
      {panel(
        0,
        a,
        '动画怎么写',
        <>
          <svg width={PW} height={420} style={{position: 'absolute', left: 0, top: 70}}>
            <path d="M70 300 C 190 40, 390 380, 530 110" fill="none" stroke={C.lilac} strokeWidth={7} strokeLinecap="round" pathLength={100} strokeDasharray={`${draw * 100} 100`} />
            {[[70, 300], [530, 110]].map(([x, y], k) => (
              <rect key={k} x={x - 13} y={y - 13} width={26} height={26} rx={5} transform={`rotate(45 ${x} ${y})`} fill="#19191E" stroke="#fff" strokeWidth={5} opacity={draw > (k ? 0.95 : 0.02) ? 1 : 0} />
            ))}
            <line x1={190} y1={40} x2={70} y2={300} stroke="rgba(255,255,255,0.25)" strokeWidth={3} strokeDasharray="6 8" opacity={draw} />
            <line x1={390} y1={380} x2={530} y2={110} stroke="rgba(255,255,255,0.25)" strokeWidth={3} strokeDasharray="6 8" opacity={draw} />
            <circle cx={190} cy={40} r={10} fill="#fff" opacity={draw} />
            <circle cx={390} cy={380} r={10} fill="#fff" opacity={draw} />
          </svg>
          <div style={{position: 'absolute', left: bx - 34, top: 70 + by - 34, width: 68, height: 68, borderRadius: 20, background: '#fff', boxShadow: '0 12px 30px rgba(0,0,0,0.5)', opacity: t > a + 0.4 ? 1 : 0}} />
          <div style={{position: 'absolute', left: 40, right: 40, bottom: 44, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.14)'}}>
            <div style={{position: 'absolute', left: `${p * 100}%`, top: -15, width: 4, height: 40, marginLeft: -2, background: '#fff'}} />
            {[0, 1].map((k) => (
              <div key={k} style={{position: 'absolute', left: k ? '100%' : 0, top: -6, width: 22, height: 22, marginLeft: -11, borderRadius: 4, transform: 'rotate(45deg)', background: C.lilac}} />
            ))}
          </div>
        </>,
      )}
      {panel(
        1,
        b,
        '现成素材有多少',
        <div style={{position: 'absolute', left: 36, right: 36, top: 110, bottom: 36, display: 'flex', gap: 28}}>
          {[0, 1].map((side) => (
            <div key={side} style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
              {[0, 1, 2].map((r) => (
                <div key={r} style={{height: 118, borderBottom: `8px solid ${C.ink}`, display: 'flex', alignItems: 'flex-end', gap: 10, padding: '0 8px'}}>
                  {[0, 1, 2].map((k) => {
                    const idx = r * 3 + k;
                    const st = b + 0.5 + idx * 0.09;
                    const pop = spring(t - st, 15, 0.6);
                    return side === 0 ? (
                      <div key={k} style={{flex: 1, height: 84, borderRadius: 10, border: '3px dashed rgba(20,20,23,0.16)', opacity: idx === 0 ? 0 : 1}} />
                    ) : (
                      <div key={k} style={{flex: 1, height: 84, borderRadius: 10, opacity: t < st ? 0 : 1, transform: `translateY(${(1 - pop) * -50}px)`, background: idx % 4 === 1 ? C.violet : idx % 4 === 3 ? C.lilac : C.ink}} />
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>,
      )}
    </Stage>
  );
};


// 13 —— Remotion：React + TypeScript，按第几帧把位置算出来
const S13: React.FC = () => {
  const t = useSec();
  // 代码是擂台里 Remotion 那边真写出来的（remotion/yizhen-launch/src/scenes/Ending.tsx 第 8–10 行）
  const at = [L(13) + 0.35, L(13, 2) + 0.15, L(13, 3) - 0.1, L(13, 3) + 0.75];
  const frame = Math.max(0, Math.floor((t - at[1]) * FPS));
  const loop = t < at[2] ? 0 : (t - at[2]) % 1.9;
  const y = spring(loop, 13, 0.32);
  return (
    <Stage tone="light">
      <div style={{position: 'absolute', left: 84, top: 120}}>
        <CodeBuild
          at={S(13) + 0.1}
          title="scenes/Ending.tsx"
          tag="React + TypeScript"
          codeW={690}
          viewW={548}
          height={590}
          fontSize={23}
          viewTone="dark"
          lineAt={at}
          targets={[{x: 274, y: 295}, {x: 130, y: 90}, {x: 270, y: 420}, {x: 420, y: 200}]}
          lines={['// 擂台工程原文', 'const f = useCurrentFrame();', 'const mark = spring({frame: f - 4, fps,', '  config: {damping: 12, stiffness: 160}});']}
          pieces={[
            <div style={{position: 'absolute', inset: 26, borderRadius: 22, background: 'linear-gradient(160deg, #2B2540, #17171C)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)'}} />,
            <div style={{position: 'absolute', left: 52, top: 52, display: 'flex', alignItems: 'baseline', gap: 12}}>
              <span style={{fontFamily: mono, fontSize: 36, color: '#fff'}}>f =</span>
              <span style={{fontFamily: F.display, fontSize: 96, lineHeight: 1, color: C.lilac, fontVariantNumeric: 'tabular-nums', minWidth: 150, textAlign: 'right'}}>{frame}</span>
            </div>,
            <div style={{position: 'absolute', left: 44, top: 300}}>
              <SpringPlot w={460} h={240} at={at[2]} />
            </div>,
            <div style={{position: 'absolute', left: 390, top: 250 - y * 130, width: 110, height: 84, borderRadius: 18, background: C.lilac, boxShadow: '0 16px 36px rgba(0,0,0,0.45)'}} />,
          ]}
        />
      </div>
    </Stage>
  );
};

// 14 —— 官方只给零件、转场、模板；类型检查和云渲染成熟；零件拼成自己的组件库
const S14: React.FC = () => {
  const t = useSec();
  const g = [L(14) + 1.0, L(14, 1) + 0.3, L(14, 1) + 1.45];
  const tc = L(14, 3) + 0.05;
  const cl = L(14, 3) + 0.9;
  const lib = L(14, 4) + 0.2;
  const fixed = ramp(t, tc + 0.55, 0.25);
  const wipe = 0.5 + 0.5 * Math.sin((t - g[1]) * 3.2);
  const up = ((Math.max(0, t - cl) * 0.9) % 1);
  const cap = (txt: string) => <div style={{position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', fontFamily: F.body, fontWeight: 900, fontSize: 26, color: C.gray}}>{txt}</div>;
  const k = ramp(t, lib - 0.3, 0.55, inOutCubic);
  const box = (i: number, at: number, body: React.ReactNode, label: string) => (
    <Rise key={i} at={at} dy={30} keep style={{position: 'absolute', left: i * 212, top: 0, width: 196, height: 250, borderRadius: 22, background: 'rgba(20,20,23,0.035)', border: '2px dashed rgba(20,20,23,0.16)'}}>
      {body}
      {cap(label)}
    </Rise>
  );
  return (
    <Stage tone="light">
      {/* 上半区按 1260×250 做：先放大成两排占满画面，讲到组件库时缩回顶上一条 */}
      <div style={{position: 'absolute', left: 90, top: lerp(150, 110, k), width: 1260, height: 250, transformOrigin: '0 0', transform: `scale(${lerp(2.05, 1, k)})`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 620, height: 250}}>
          {box(
            0,
            g[0],
            <div style={{position: 'absolute', left: 22, right: 22, top: 26, display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center'}}>
              {[
                {w: 54, h: 54, r: 27, c: C.violet},
                {w: 54, h: 54, r: 12, c: C.ink},
                {w: 120, h: 18, r: 9, c: C.lilac},
                {w: 54, h: 54, r: 27, c: 'transparent', b: `8px solid ${C.ink}`},
                {w: 54, h: 54, r: 12, c: C.lilac},
              ].map((x, j) => {
                const a = spring(t - (g[0] + 0.1 + j * 0.1), 15, 0.55);
                return <div key={j} style={{width: x.w, height: x.h, borderRadius: x.r, background: x.c, border: x.b, boxSizing: 'border-box', transform: `scale(${a}) rotate(${(1 - a) * 90}deg)`}} />;
              })}
            </div>,
            '零件',
          )}
          {box(
            1,
            g[1],
            <div style={{position: 'absolute', left: 24, top: 40, width: 148, height: 111, borderRadius: 12, overflow: 'hidden', background: C.ink}}>
              <div style={{position: 'absolute', inset: 0, background: C.lilac, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`}} />
              <div style={{position: 'absolute', top: 0, bottom: 0, left: `${wipe * 100}%`, width: 4, marginLeft: -2, background: '#fff'}} />
            </div>,
            '转场',
          )}
          {box(
            2,
            g[2],
            <div style={{position: 'absolute', left: 24, top: 40, width: 148, height: 111, borderRadius: 12, border: `4px solid ${C.ink}`, boxSizing: 'border-box', padding: 14, display: 'flex', flexDirection: 'column', gap: 10}}>
              <div style={{width: '70%', height: 14, borderRadius: 7, background: C.ink}} />
              <div style={{width: '100%', height: 8, borderRadius: 4, background: C.grayDim}} />
              <div style={{width: '55%', height: 8, borderRadius: 4, background: C.grayDim}} />
            </div>,
            '模板',
          )}
        </div>
        {/* 右半：放大时落到第二排（x 回到 0、y 往下一排），收起时回到右边 */}
        <div style={{position: 'absolute', left: lerp(0, 670, k), top: lerp(268, 0, k), width: 590, height: 250}}>
          {/* 类型检查：红波浪线变成绿勾 */}
          <Rise at={tc} dy={30} keep style={{position: 'absolute', left: 0, top: lerp(0, 0, k), width: lerp(300, 590, k), height: 116, borderRadius: 22, display: 'flex', alignItems: 'center', padding: '0 20px', boxSizing: 'border-box', gap: 12, ...surface('dark', true)}}>
            <div style={{position: 'relative', fontFamily: mono, fontSize: lerp(19, 30, k), color: '#D8D8E0', whiteSpace: 'pre', flex: 1}}>
              {'<Title size='}
              <span style={{color: fixed > 0.5 ? '#8EE3B5' : '#FF9A9E'}}>{fixed > 0.5 ? '{96}' : '"big"'}</span>
              {' />'}
              <div style={{position: 'absolute', left: '62%', bottom: -8, width: '26%', height: 6, opacity: 1 - fixed, background: `repeating-linear-gradient(90deg, ${C.red} 0 6px, transparent 6px 12px)`}} />
            </div>
            <div style={{width: 50, height: 50, borderRadius: 25, flexShrink: 0, background: fixed > 0.5 ? C.green : C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.25 * Math.sin(Math.PI * fixed)})`}}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
                {fixed > 0.5 ? <path d="M5 12.5 L10 17.5 L19 7" /> : <path d="M6 6 L18 18 M18 6 L6 18" />}
              </svg>
            </div>
          </Rise>
          {/* 云渲染：一帧帧往云上送 */}
          <Rise at={cl} dy={30} keep style={{position: 'absolute', left: lerp(314, 0, k), top: lerp(0, 134, k), width: lerp(300, 590, k), height: 116, borderRadius: 22, overflow: 'hidden', ...surface('light', true)}}>
            <svg width="120" height="80" viewBox="0 0 120 80" style={{position: 'absolute', left: 18, top: 18}}>
              <path d="M34 66 H88 a22 22 0 0 0 2 -44 a30 30 0 0 0 -57 6 a20 20 0 0 0 1 38 z" fill={C.violet} />
            </svg>
            {[0, 1, 2, 3, 4].map((j) => {
              const ph = (up + j / 5) % 1;
              const w = lerp(300, 590, k);
              return <div key={j} style={{position: 'absolute', left: w - 30 - ph * (w - 190), top: 36, width: 50, height: 40, borderRadius: 8, background: j % 2 ? C.lilac : C.ink, opacity: Math.sin(ph * Math.PI)}} />;
            })}
          </Rise>
        </div>
      </div>
      {/* 零件拼成自己的组件库：真组件的缩略图一张张上架 */}
      <div style={{position: 'absolute', left: 90, top: 440, width: 1260, height: 440, opacity: t < lib ? 0 : 1}}>
        <Rise at={lib} dy={40} style={{position: 'absolute', inset: 0, borderRadius: 30, ...surface('dark', true)}}>
          <div />
        </Rise>
        {Array.from({length: 10}).map((_, j) => {
          const st = lib + 0.25 + j * 0.1;
          const a = spring(t - st, 14, 0.62);
          const col = j % 5;
          const row = Math.floor(j / 5);
          return (
            <div key={j} style={{position: 'absolute', left: 34 + col * 240, top: 36 + row * 190, width: 222, height: 166, borderRadius: 14, overflow: 'hidden', opacity: t < st ? 0 : 1, transform: `translate(${(1 - a) * (-300 + col * 60)}px, ${(1 - a) * -330}px) scale(${lerp(0.3, 1, a)}) rotate(${(1 - a) * 30}deg)`, boxShadow: '0 10px 26px rgba(0,0,0,0.5)'}}>
              <Img src={COMP_IMG[j * 2]} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

// 16 —— HyperFrames 真做的一镜：整屏放它渲染出来的片段，角上标明
const S16: React.FC = () => (
  <AbsoluteFill style={{background: '#fff'}}>
    <Clip src={HF_SHOT} at={S(16)} />
    <Rise at={S(16) + 0.5} dy={-20} style={{position: 'absolute', right: 36, top: 30}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 24, background: 'rgba(20,20,23,0.86)', fontFamily: F.body, fontWeight: 900, fontSize: 26, color: '#fff'}}>
        <span style={{width: 12, height: 12, borderRadius: 6, background: '#3DDC97'}} />
        这一镜由 HyperFrames 渲染
      </div>
    </Rise>
  </AbsoluteFill>
);

// 17 —— 人像在右：现成镜头一摞摞堆高（赢麻了？）；说大实话：开关拨回 Remotion
const S17: React.FC = () => {
  const t = useSec();
  const p0 = L(17) + 0.3;
  const dim = ramp(t, L(17, 2) - 0.1, 0.4);
  const sw = L(17, 3) + 0.7;
  const k1 = spring(t - sw, 16, 0.6);
  return (
    <Stage tone="light">
      <HostSplit src={HOST} at={S(17)} side="right" host={{...HOST_FACE, cuts: [{at: L(17, 1) - 0.04, zoom: 1.3}, {at: L(17, 2) - 0.04, zoom: 1.12}, {at: L(17, 3) - 0.04, zoom: 1.36}]}}>
        {/* 现成镜头从下往上堆 */}
        <TilePile at={p0} dim={dim} style={{position: 'absolute', left: 0, top: 150}} />
        {/* 我自己的开关 */}
        <ToggleRow name="HyperFrames" on={1 - k1} at={L(17, 3) + 0.05} style={{position: 'absolute', left: 0, top: 520}} />
        <ToggleRow name="Remotion" on={k1} at={L(17, 3) + 0.2} style={{position: 'absolute', left: 0, top: 650}} />
      </HostSplit>
    </Stage>
  );
};

// 18 —— 主力依旧是 Remotion：一个镜头一个镜头拆开，攒成组件库
const S18: React.FC = () => (
  <Stage tone="dark">
    <AbsoluteFill style={{background: 'radial-gradient(60% 50% at 50% 40%, rgba(124,84,230,0.22) 0%, rgba(124,84,230,0) 100%)'}} />
    <Rise at={L(18) - 0.05} out={L(18, 1) - 0.2} dy={50} tilt={8} style={{position: 'absolute', left: 340, top: 250, width: 760, height: 430}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 34, overflow: 'hidden', boxShadow: SH.dark, border: `4px solid ${C.lilac}`}}>
        <NameCard name="Remotion" sub="" bg="linear-gradient(160deg, #3A2E6E, #17171C)" ac={C.lilac} size={130} />
      </div>
      <svg width="150" height="150" viewBox="0 0 24 24" style={{position: 'absolute', right: -50, top: -60, filter: 'drop-shadow(0 10px 24px rgba(0,0,0,0.5))'}}>
        <path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z" fill={C.lilac} stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
      </svg>
    </Rise>
    <DealCount images={COMP_IMG} flashAt={L(18, 1) - 0.04} flashEnd={L(18, 2) - 0.25} dealAt={L(18, 2) - 0.05} label="拆下来攒成组件库" unit="个" />
  </Stage>
);

// 19 —— 弹簧曲线、逐字落入，本来就是按帧算的，缓动更丝滑
const S19: React.FC = () => {
  const t = useSec();
  const e0 = L(19, 2) + 0.2;
  const u = t < e0 ? 0 : ((t - e0) % 1.6) / 1.2;
  const x = inOutCubic(clamp01(u));
  return (
    <Stage tone="light">
      <div style={{position: 'absolute', left: 80, top: 190}}>
        <FeatureTrio
          tone="light"
          width={1280}
          cardH={360}
          itemAt={[L(19) + 0.5, L(19) + 1.6, L(19, 2) - 0.05]}
          items={[
            {
              title: '弹簧曲线',
              node: (
                <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
                  <SpringPlot w={360} h={260} at={L(19) + 0.7} />
                </AbsoluteFill>
              ),
            },
            {
              title: '逐字落入',
              node: (
                <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
                  <CharDrop text="按帧算出来" at={L(19) + 1.9} per={0.16} style={{fontFamily: F.display, fontSize: 66, color: '#fff'}} />
                </AbsoluteFill>
              ),
            },
            {
              title: '缓动',
              node: (
                <AbsoluteFill style={{justifyContent: 'center', padding: '0 40px'}}>
                  <div style={{height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.16)'}} />
                  <div style={{position: 'absolute', left: 40 + x * 240, top: '50%', marginTop: -36, width: 72, height: 72, borderRadius: 20, background: C.lilac, boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}} />
                </AbsoluteFill>
              ),
            },
          ]}
        />
      </div>
      <VerdictPill at={L(19, 1) + 0.2} ok text="本来就是按帧算出来的" size={42} style={{position: 'absolute', left: 80, top: 740}} />
      <VerdictPill at={L(19, 2) + 1.1} ok text="看着更丝滑" size={42} style={{position: 'absolute', left: 760, top: 740}} />
    </Stage>
  );
};

// 20 —— HyperFrames 预装镜头多，但有点高级 PPT 的生硬感；换框架反而更重
const S20: React.FC = () => {
  const t = useSec();
  const pre = L(20) + 0.4;
  const pp = L(20, 1) + 0.2;
  // 右卡：匀速滑入 + 淡入，循环（PPT 的味道）
  const u = t < pp ? 0 : ((t - pp) % 2.0) / 0.7;
  const lin = clamp01(u);
  return (
    <Stage tone="light">
      <div style={{position: 'absolute', left: 90, top: 96}}>
        <CompareDual
          at={L(20) - 0.05}
          rightAt={L(20, 1) - 0.05}
          ghost="观感呢？"
          cardW={610}
          cardH={500}
          gap={40}
          tagSize={32}
          left={{
            tag: '预装镜头 50+',
            node: (
              <AbsoluteFill style={{background: '#17171C', padding: 34, display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignContent: 'center', justifyContent: 'center'}}>
                {Array.from({length: 30}).map((_, i) => {
                  const a = spring(t - (pre + i * 0.035), 15, 0.7);
                  return <div key={i} style={{width: 78, height: 58, borderRadius: 10, opacity: t < pre + i * 0.035 ? 0 : 1, transform: `scale(${a})`, background: i % 7 === 3 ? C.lilac : `rgba(255,255,255,${0.1 + 0.12 * random(`t${i}`)})`}} />;
                })}
              </AbsoluteFill>
            ),
          }}
          right={{
            tag: '过渡的观感',
            node: (
              <AbsoluteFill style={{background: '#EDEDF2', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{width: 420, height: 270, borderRadius: 8, background: '#fff', boxShadow: '0 6px 20px rgba(0,0,0,0.12)', padding: 34, opacity: lin, transform: `translateX(${(1 - lin) * -150}px)`}}>
                  <div style={{width: '70%', height: 30, background: C.ink, borderRadius: 4}} />
                  <div style={{width: '90%', height: 14, background: '#C8C8CF', borderRadius: 4, marginTop: 26}} />
                  <div style={{width: '80%', height: 14, background: '#C8C8CF', borderRadius: 4, marginTop: 14}} />
                  <div style={{width: '50%', height: 14, background: '#C8C8CF', borderRadius: 4, marginTop: 14}} />
                </div>
                <div style={{position: 'absolute', right: 30, bottom: 22, fontFamily: F.display, fontSize: 60, color: 'rgba(20,20,23,0.2)'}}>PPT？</div>
              </AbsoluteFill>
            ),
          }}
        />
      </div>
      <AbsoluteFill style={{alignItems: 'center', top: 772, bottom: 'auto', height: 120}}>
        <VerdictPill at={L(20, 2) + 0.6} ok={false} text="真要换框架，反而更重" size={46} />
      </AbsoluteFill>
    </Stage>
  );
};

// 22 —— 同一个需求，交给 Opus 5.5，各跑一次
const S22: React.FC = () => (
  <Stage tone="dark">
    <AbsoluteFill style={{background: 'radial-gradient(60% 50% at 50% 36%, rgba(124,84,230,0.18) 0%, rgba(124,84,230,0) 100%)'}} />
    <div style={{position: 'absolute', left: 153, top: 90, transform: 'scale(1)', transformOrigin: 'left top'}}>
      <WindowMock at={S(22) + 0.05} title="同一个需求" tag="两边一字不差" width={1134} height={470}>
        <TypeBox at={L(22) + 0.3} end={L(22, 1) - 0.2} label="发给两边的同一句话" note="只换框架的名字" text="给 AI 剪辑 App「一帧」做一条 15 秒的产品发布片，三个卖点按顺序出现，风格你定。" style={{position: 'absolute', left: 42, right: 42, top: 110}} />
      </WindowMock>
    </div>
    <div style={{position: 'absolute', left: 153, top: 640, width: 1134, display: 'flex', justifyContent: 'space-between'}}>
      {[
        {k: '模型', v: 'Opus 5.5', at: L(22, 1) + 1.7},
        {k: '时长', v: '15 秒', at: L(22, 2) + 0.7},
        {k: '次数', v: '各跑一次', at: L(22, 3) + 0.5},
      ].map((x) => (
        <Rise key={x.k} at={x.at} dy={30} keep style={{width: 356, height: 190, borderRadius: 26, padding: '26px 30px', boxSizing: 'border-box', ...surface('dark', false)}}>
          <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 30, color: C.gray}}>{x.k}</div>
          <div style={{fontFamily: F.display, fontSize: 58, color: x.k === '模型' ? C.lilac : '#fff', marginTop: 8, whiteSpace: 'nowrap'}}>{x.v}</div>
        </Rise>
      ))}
    </div>
  </Stage>
);

// 23 + 24 —— 盲测擂台：说完「各跑一次」先并排盲测播一遍（只标 A / B，最后一秒揭晓），口播再接「两边都能打…露馅了」，这时带着名字重放
const ARENA: [DuelItem, DuelItem] = [
  {src: ARENA_HF, poster: staticFile('film/f002/arena-hf.jpg'), end: staticFile('film/f002/arena-hf-end.jpg'), name: 'HyperFrames', color: '#fff', fg: C.ink},
  {src: ARENA_RM, poster: staticFile('film/f002/arena-rm.jpg'), end: staticFile('film/f002/arena-rm-end.jpg'), name: 'Remotion', color: C.violet, fg: '#fff'},
];
const Arena: React.FC = () => (
  <BlindDuel
    items={ARENA}
    at={A_IN}
    playAt={A_PLAY}
    dur={15}
    revealAt={A_REVEAL}
    replayAt={L(23) + 0.1}
    out={S(25)}
    volume={ARENA_VOL}
    title={
      <>
        盲测<span style={{color: C.lilac}}> · </span>同一句话，各跑一次
      </>
    }
  >
    <AbsoluteFill style={{alignItems: 'center', top: 200 + 472.5 + 84, bottom: 'auto', height: 120}}>
      <VerdictPill at={L(23, 1) + 0.5} out={L(23, 2) - 0.1} ok text="单看画面，两边都能打" size={46} />
    </AbsoluteFill>
    <AbsoluteFill style={{alignItems: 'center', top: 200 + 472.5 + 90, bottom: 'auto', height: 120}}>
      <Rise at={L(23, 2) + 0.25} dy={20}>
        <span style={{fontFamily: F.display, fontSize: 64, color: C.lilac}}>仔细一对比，就露馅了</span>
      </Rise>
    </AbsoluteFill>
  </BlindDuel>
);

// 25 —— 人像在左：A、B 两张小卡各自还在动（匀速对弹簧），下面等你投票
const S25: React.FC = () => {
  const t = useSec();
  const a0 = L(25) + 0.3;
  const u = t < a0 ? 0 : ((t - a0) % 1.7) / 1.1;
  const lin = clamp01(u);
  const spr = spring(clamp01(u) * 1.1, 13, 0.42);
  const v0 = L(25, 1) + 0.1;
  return (
    <Stage tone="light">
      <HostSplit src={HOST} at={S(25)} side="left" host={{...HOST_FACE, at: S(25), srcAt: S(25) - GAP, cuts: [{at: L(25, 1) - 0.04, zoom: 1.3}, {at: L(25, 2) - 0.04, zoom: 1.14}]}}>
        {[0, 1].map((i) => (
          <Rise key={i} at={a0 + i * 0.2} dy={30} keep style={{position: 'absolute', left: i * 290, top: 170, width: 270, height: 230, borderRadius: 24, overflow: 'hidden', ...surface(i ? 'dark' : 'light', true)}}>
            <div style={{position: 'absolute', left: 30, right: 30, top: 150, height: 6, borderRadius: 3, background: i ? 'rgba(255,255,255,0.18)' : 'rgba(20,20,23,0.12)'}} />
            <div style={{position: 'absolute', left: 30 + (i ? spr : lin) * 150, top: 120, width: 60, height: 60, borderRadius: 18, background: i ? C.lilac : C.ink}} />
            <div style={{position: 'absolute', left: 16, top: 14, width: 50, height: 50, borderRadius: 25, background: i ? C.violet : C.ink, color: '#fff', fontFamily: F.display, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{'AB'[i]}</div>
          </Rise>
        ))}
        {/* 两根票数条，还没定 */}
        {[0, 1].map((i) => {
          const g = ramp(t, v0 + i * 0.15, 0.5);
          const h = g * (150 + 50 * Math.sin(t * (i ? 2.3 : 1.7) + i * 2));
          return (
            <div key={i} style={{position: 'absolute', left: 60 + i * 290, top: 440, width: 150, height: 230, opacity: g}}>
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h, borderRadius: 18, background: i ? C.violet : C.ink}} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, top: 720, transform: 'scale(1.08)', transformOrigin: 'left top'}}>
          <CommentInput at={L(25, 2) - 0.15} word="我选……" placeholder="评论区" />
        </div>
      </HostSplit>
    </Stage>
  );
};

/** 背景音乐：循环；盲测段让给两条实测片的原声；最后一句说完抬起来收尾 */
const Music: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  const total = durationInFrames / FPS;
  const tailAt = total - 0.75;
  // 工作台删段后配乐连续放，让开盲测段的两个时刻要换算成删段后的时间（没删段时原样）
  const warp = useWbWarp();
  const duckIn = warp.toNew(CUT - 0.2), duckOut = warp.toNew(A_PLAY + 14.6);
  return (
    <Audio
      src={BGM}
      loop
      volume={(f) => {
        const s = f / FPS;
        const duck = clamp01((s - duckIn) / 0.6) * (1 - clamp01((s - duckOut) / 0.6));
        const up = ramp(s, tailAt, 0.35);
        const vin = clamp01(s / 0.4);
        const vout = 1 - clamp01((s - (total - 0.7)) / 0.7);
        return lerp(BGM_UNDER, BGM_TAIL, up) * (1 - duck) * vin * vout;
      }}
    />
  );
};

/** 镜头名单（和下面 <Scene id> / <SceneAt id> 一一对应，按出场顺序）：剪辑工作台时间线上「镜头」那一轨用。加减镜头时这里跟着改 */
export const SCENE_IDS = [
  '人像-想剪视频', '眼花缭乱', '两个答案', '两个名字', '人像-讲透', '三大流派', '人像-这一条', '七种画法', '底层一样', '两点区别',
  '纯数学题', '官方零件', 'HyperFrames 实拍', '人像-大实话', '主力', '按帧算', 'PPT 感', '擂台规则', '盲测擂台', '人像-评论',
];

export const F002: React.FC = () => {
  const cutF = Math.round(CUT * FPS);
  const gapF = Math.round(GAP * FPS);
  return (
    <Film seed={SEED}>
      <AbsoluteFill style={{background: C.dark, width: 1440}}>
        {/* <Layer> 是剪辑工作台的图层标记（不生成盒子、不影响画面），层的名单在 src/wb.adapter.ts */}
        {/* 人声分两段：擂台段之前、之后 */}
        <Layer id="voice">
          <Sequence durationInFrames={cutF} layout="none">
            <Audio src={VOICE} />
          </Sequence>
          <Sequence from={cutF + gapF} layout="none">
            <Audio src={VOICE} trimBefore={cutF} />
          </Sequence>
        </Layer>
        <Layer id="music"><Music /></Layer>
        <Layer id="bg"><Space3D /></Layer>
        <Layer id="scenes">
        <Scene n={1} id="人像-想剪视频"><S1 /></Scene>
        <Scene n={2} id="眼花缭乱"><S2 /></Scene>
        <Scene n={3} id="两个答案"><S3 /></Scene>
        <Scene n={4} id="两个名字"><S4 /></Scene>
        <Scene n={5} id="人像-讲透"><S5 /></Scene>
        <Scene n={7} id="三大流派"><S7 /></Scene>
        <Scene n={8} id="人像-这一条"><S8 /></Scene>
        <Scene n={9} id="七种画法"><S9 /></Scene>
        <Scene n={10} id="底层一样"><S10 /></Scene>
        <Scene n={11} id="两点区别"><S11 /></Scene>
        <Scene n={13} id="纯数学题"><S13 /></Scene>
        <Scene n={14} id="官方零件"><S14 /></Scene>
        <Scene n={16} id="HyperFrames 实拍"><S16 /></Scene>
        <Scene n={17} id="人像-大实话"><S17 /></Scene>
        <Scene n={18} id="主力"><S18 /></Scene>
        <Scene n={19} id="按帧算"><S19 /></Scene>
        <Scene n={20} id="PPT 感"><S20 /></Scene>
        <Scene n={22} to={CUT + 0.1} id="擂台规则"><S22 /></Scene>
        <SceneAt from={CUT + 0.1} to={S(25)} fade={0} tail={0.45} id="盲测擂台"><Arena /></SceneAt>
        <Scene n={25} id="人像-评论"><S25 /></Scene>
        </Layer>
        <Layer id="chapters">
          <ChapterCard variant="number" fx="scramble" index={1} title="先看全局" at={S(6)} out={E(6) + 0.05} />
          <ChapterCard variant="number" fx="scramble" index={2} title="老大哥 Remotion" at={S(12)} out={E(12) + 0.05} />
          <ChapterCard variant="number" fx="scramble" index={3} title="HyperFrames" at={S(15)} out={E(15) + 0.05} />
          <ChapterCard variant="number" fx="scramble" index={4} title="拉出来比" at={S(21)} out={E(21) + 0.05} />
        </Layer>
        <Layer id="subs"><Subtitle cues={CUES} /></Layer>
        <Layer id="cover"><CoverFrame src={COVER} /></Layer>
      </AbsoluteFill>
    </Film>
  );
};
