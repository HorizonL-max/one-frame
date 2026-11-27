// 验证片：只用库里的组件，照着对标第三条 0:00–0:35 拼一遍，用来和原片并排比。
// 文案和时间点沿用原片，仅作内部对比，不对外发布。
import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Brand, CardWall, Film, CharDrop, Cue, Float, Media, Rise, Stage, Strike, Subtitle, TypeOn, ramp, useSec} from '../lilac/base';
import {BarNote, BigStat, ChapterCard, CheckRow, CommentPill, CornerMark, StatCard, Tag, TypeBox, WindowMock} from '../lilac/components';
import {C, F, SH} from '../lilac/theme';

const CUES: Cue[] = [
  {from: 0.4, to: 1.04, text: '最近一个月'},
  {from: 1.04, to: 3.36, text: '我用 AI 全自动发了 104 条视频'},
  {from: 3.36, to: 5.8, text: '日均 3 到 4 期涨粉 5 万多'},
  {from: 5.8, to: 7.2, text: '大家以为很花时间'},
  {from: 7.2, to: 9.48, text: '其实我自己动手只要 15 分钟'},
  {from: 9.48, to: 11.84, text: '这期也是剪辑 Skill 全自动输出'},
  {from: 11.84, to: 13.88, text: '感兴趣的评论区扣 Fred'},
  {from: 13.88, to: 16.9, text: '下面直接拆开看我跟 AI 各自花多久'},
  {from: 17.12, to: 18.8, text: '第一步选题和写稿'},
  {from: 18.8, to: 20.36, text: '这一步我只介入 3 分钟'},
  {from: 20.36, to: 21.24, text: '就干一件事'},
  {from: 21.24, to: 24.44, text: '定好讲什么把核心观点和要求口述给 AI'},
  {from: 24.44, to: 27.28, text: '比如这一期讲用 AI 做一期视频要多久'},
  {from: 27.28, to: 29.68, text: '开头参考上一期控制在 3 分钟以内'},
  {from: 29.68, to: 32.72, text: '剩下的全交给它 AI 自己查资料、核数据'},
  {from: 32.72, to: 35, text: '5 到 8 分钟就写出完整逐字稿'},
];

// ---------- 镜头 A：卡片墙 + 结果数字 ----------
const ShotHook: React.FC = () => {
  const t = useSec();
  const shift = ramp(t, 3.2, 0.5);
  return (
    <Stage tone="dark">
      <CardWall dim={0.5} />
      <Rise out={5.55} outDur={0.3} style={{position: 'absolute', inset: 0}}>
        <div style={{position: 'absolute', left: 464 - shift * 304, top: 208, transform: `scale(${1 - shift * 0.12})`, transformOrigin: 'left top'}}>
          <TypeOn text="最近一个月 · AI 全自动发了" at={0.3} per={0.09} style={{fontFamily: F.body, fontWeight: 900, fontSize: 50, color: C.white, marginLeft: 172, display: 'block', height: 72}} />
          <div style={{marginTop: 26, whiteSpace: 'pre'}}>
            <CharDrop text={[{t: '104', color: C.lilac}, {t: ' 条视频', color: C.white}]} at={1.55} per={0.1} style={{fontFamily: F.display, fontSize: 184, lineHeight: 1}} />
          </div>
          <div style={{marginTop: 34, marginLeft: 172, display: 'flex', alignItems: 'baseline', gap: 16, height: 90}}>
            <Rise at={3.36} dy={14} style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
              <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 36, color: C.white}}>日均</span>
              <CharDrop text="3-4 期" at={3.7} per={0.08} style={{fontFamily: F.display, fontSize: 84, color: C.lilac, lineHeight: 1}} />
            </Rise>
            <Rise at={4.5} dy={14} style={{display: 'flex', alignItems: 'baseline', gap: 16, marginLeft: 20}}>
              <span style={{fontFamily: F.body, fontWeight: 900, fontSize: 36, color: C.white}}>· 涨粉</span>
              <CharDrop text="+52,666" at={4.7} per={0.06} style={{fontFamily: F.display, fontSize: 84, color: C.lilac, lineHeight: 1}} />
            </Rise>
          </div>
        </div>
        <StatCard
          at={3.2}
          title="近 30 天账号数据"
          note="日均 3-4 期"
          items={[
            {k: '净增粉丝', v: '+52,666', hot: true},
            {k: '作品播放', v: '1,386 万'},
            {k: '全自动发', v: '104 条'},
          ]}
          style={{position: 'absolute', left: 1140, top: 196}}
        />
      </Rise>
    </Stage>
  );
};

// ---------- 镜头 B：以为很花时间 → 其实 15 分钟 ----------
const ShotTwist: React.FC = () => (
  <Stage tone="dark" backdrop={<Media src={staticFile('ref/broll-edit.jpg')} style={{filter: 'saturate(0.35)'}} />} backdropDim={0.86}>
    <Rise at={5.6} out={9.2} style={{position: 'absolute', inset: 0}}>
      <Rise at={5.6} tilt={8} style={{position: 'absolute', left: 100, top: 204, width: 756, height: 480, borderRadius: 22, overflow: 'hidden', boxShadow: `${SH.dark}, inset 0 0 0 1px rgba(255,255,255,0.10)`}}>
        <Media src={staticFile('ref/broll-edit.jpg')} />
        <div style={{position: 'absolute', left: 22, top: 20}}>
          <Tag color="rgba(0,0,0,0.6)" size={26}>
            传统剪辑 · 动辄一两天
          </Tag>
        </div>
      </Rise>
      <div style={{position: 'absolute', left: 924, top: 216}}>
        <Strike at={7.2}>
          <CharDrop text="大家以为很花时间？" at={5.8} per={0.1} style={{fontFamily: F.display, fontSize: 72, color: C.white}} />
        </Strike>
      </div>
      <Rise at={7.2} style={{position: 'absolute', left: 924, top: 352, fontFamily: F.body, fontWeight: 900, fontSize: 44, color: C.white}}>
        其实我自己动手只要
      </Rise>
      <div style={{position: 'absolute', left: 924, top: 438}}>
        <BigStat at={8.3} tone="dark" bar={false} value="15" unit="分钟" size={230} />
      </div>
    </Rise>
  </Stage>
);

// ---------- 镜头 C：这期也是全自动 + 评论引导 ----------
const GalleryPanel: React.FC = () => {
  const t = useSec();
  const y = ramp(t, 9.4, 7.5, (p) => p) * 520;
  const cell = (i: number) => (
    <div key={i} style={{background: '#fff', borderRadius: 14, padding: 12, boxShadow: '0 4px 14px rgba(20,20,40,0.08)'}}>
      <div style={{height: 150, borderRadius: 10, background: i % 3 === 1 ? '#F1F1F5' : '#17171C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 54, color: i % 3 === 1 ? C.violet : i % 2 ? C.lilac : '#F2A65A'}}>{[40, 75, 16, 20, 11, 6, 95, 30, 52][i % 9]}</div>
      <div style={{height: 10, width: '70%', borderRadius: 5, background: '#D9D9E0', marginTop: 14}} />
      <div style={{height: 8, width: '45%', borderRadius: 4, background: '#E8E8EE', marginTop: 10}} />
    </div>
  );
  return (
    <div style={{width: 1040, height: 600, borderRadius: 28, background: '#F6F6F9', overflow: 'hidden', boxShadow: '0 40px 110px rgba(0,0,0,0.55)', transform: 'perspective(2400px) rotateY(-9deg) rotateX(4deg) rotateZ(-1.2deg)'}}>
      <div style={{padding: '50px 130px', transform: `translateY(${-y}px)`}}>
        <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 34, color: C.ink}}>出片时挑的，就是这些组件</div>
        <div style={{height: 10, width: 520, borderRadius: 5, background: '#DCDCE3', margin: '22px 0 30px'}} />
        <div style={{height: 50, width: 360, borderRadius: 12, background: C.violet, marginBottom: 34}} />
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22}}>{Array.from({length: 15}).map((_, i) => cell(i))}</div>
      </div>
    </div>
  );
};

const ShotMeta: React.FC = () => (
  <Stage tone="dark">
    <CardWall dim={0.55} blur={14} speed={0.6} />
    <Rise at={9.2} out={16.85} outDur={0.25} style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: 96, top: 178, lineHeight: 1.14}}>
        <div>
          <CharDrop text={[{t: '这期也是 ', color: C.white}, {t: '剪辑 Skill', color: C.lilac}]} at={9.48} per={0.09} style={{fontFamily: F.display, fontSize: 82}} />
        </div>
        <div>
          <CharDrop text="全自动输出" at={10.88} per={0.1} style={{fontFamily: F.display, fontSize: 82, color: C.white}} />
        </div>
      </div>
      <CommentPill at={11.84} word="Fred" style={{position: 'absolute', left: 96, top: 404}} />
      <BarNote at={13.88} line1="下面直接拆开对比" line2="我介入多久 · AI 干活多久" style={{position: 'absolute', left: 96, top: 574}} />
      <Rise at={9.3} dy={50} dur={0.6} style={{position: 'absolute', left: 900, top: 110}}>
        <GalleryPanel />
      </Rise>
      <Rise at={9.7} dy={30} style={{position: 'absolute', left: 920, top: 706, display: 'flex', gap: 22}}>
        {[0, 1].map((i) => (
          <div key={i} style={{width: 350, height: 196, borderRadius: 18, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>
            <Media label="作品缩略图" hue={i ? 280 : 240} />
          </div>
        ))}
      </Rise>
    </Rise>
  </Stage>
);

// ---------- 镜头 D：第一步，白底 + 两个指标 + 窗口 ----------
const ShotStep1: React.FC = () => {
  const t = useSec();
  const swap = ramp(t, 29.6, 0.4);
  return (
    <Stage tone="light">
      <CornerMark at={18.6} index={1} total={5} title="选题和写稿" />
      <BigStat at={18.7} label="我介入" value="3" unit="分钟" sub="发一段字定好要求" valueColor={C.lilac} dim={swap} style={{position: 'absolute', left: 76, top: 206}} />
      <BigStat at={18.9} label="AI 干活" value="5-8" unit="分钟" sub="查资料 · 核数据 · 出全稿" valueColor={C.ink} barColor={C.ink} dim={1 - swap} style={{position: 'absolute', left: 76, top: 530}} />
      <WindowMock at={18.8} title="AI 做片工作台 · 真实操作逻辑" tag={t < 29.6 ? '第 1 步 · 发一段需求' : 'AI 自动执行中'} style={{position: 'absolute', left: 710, top: 158}}>
        <Rise at={18.8} out={29.5} dy={0} style={{position: 'absolute', inset: 0}}>
          <Rise at={19.05} dy={24}>
          <TypeBox at={21.3} end={29.2} label="我发给 AI 的一段话" note="语音转文字 · 仅 1 段" text="这期参考上一期开头，讲用 AI 做一期视频到底要多久。把我介入的时间和 AI 干活的时间一步步对比，控制在 3 分钟以内，用黑白紫风格做。" style={{position: 'absolute', left: 42, top: 42, right: 42, height: 292}} />
          </Rise>
          <Rise at={19.3} dy={24} style={{position: 'absolute', left: 42, top: 430, display: 'flex', alignItems: 'center', gap: 30}}>
            <div style={{width: 420, height: 220, borderRadius: 18, overflow: 'hidden', boxShadow: '0 16px 40px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.08)'}}>
              <Media src={staticFile('ref/broll-hands.jpg')} />
            </div>
            <div style={{fontFamily: F.display, fontSize: 46, lineHeight: 1.22}}>
              <div style={{color: C.white}}>发完这一段字</div>
              <div style={{color: C.lilac}}>我的活就干完了</div>
            </div>
          </Rise>
        </Rise>
        <Rise at={29.7} dy={0} style={{position: 'absolute', inset: 0}}>
          <div style={{position: 'absolute', left: 42, right: 42, top: 26, height: 64, borderRadius: 16, background: 'rgba(255,255,255,0.05)', borderLeft: `5px solid ${C.lilac}`, display: 'flex', alignItems: 'center', padding: '0 28px', fontFamily: F.body, fontWeight: 900, fontSize: 27, color: C.white}}>我发了一段话：“讲用 AI 做一期视频到底要多久，人跟 AI 时间一步步对比…”</div>
          <Rise at={30.2} style={{position: 'absolute', left: 42, top: 146, width: 512, height: 340, borderRadius: 24, overflow: 'hidden', background: '#F4F2EC', boxShadow: '0 18px 44px rgba(0,0,0,0.45)'}}>
            <Media label="录屏素材位" hue={40} style={{opacity: 0.25}} />
            <div style={{position: 'absolute', left: 18, top: 18}}>
              <Tag color="#26262C" size={28}>
                AI 自动查资料写稿
              </Tag>
            </div>
          </Rise>
          <Rise at={30.5} style={{position: 'absolute', left: 578, top: 146, width: 512, height: 340, borderRadius: 24, overflow: 'hidden', background: '#131317', boxShadow: '0 18px 44px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.08)'}}>
            <Media label="成片素材位" />
            <div style={{position: 'absolute', left: 34, top: 24, fontFamily: F.body, fontWeight: 900, fontSize: 28, color: C.white}}>后续直接产出成片</div>
          </Rise>
          <div style={{position: 'absolute', left: 42, right: 42, top: 540, height: 100, borderRadius: 20, background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', padding: '0 32px'}}>
            <CheckRow items={['查资料', '核数据', '完整逐字稿']} itemAt={[31.5, 32.1, 33.9]} />
          </div>
        </Rise>
      </WindowMock>
    </Stage>
  );
};

export const ReplicaV3Open: React.FC = () => {
  const t = useSec();
  return (
    <Film random={false}>
    <AbsoluteFill style={{background: C.dark}}>
      {t < 5.9 ? <ShotHook /> : null}
      {t >= 5.55 && t < 9.5 ? (
        <AbsoluteFill style={{opacity: ramp(t, 5.55, 0.3)}}>
          <ShotTwist />
        </AbsoluteFill>
      ) : null}
      {t >= 9.2 && t < 17.1 ? (
        <AbsoluteFill style={{opacity: ramp(t, 9.2, 0.3)}}>
          <ShotMeta />
        </AbsoluteFill>
      ) : null}
      {t >= 18.3 ? <ShotStep1 /> : null}
      <ChapterCard variant="flip" index={1} lead="第一步" title="选题和写稿" at={16.9} out={18.35} />
      <Brand text="LOGO 位" tone={t >= 18.6 ? 'light' : 'dark'} />
      <Subtitle cues={CUES} />
    </AbsoluteFill>
    </Film>
  );
};
