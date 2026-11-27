// 发布会白卡 · 版式：用主体件拼好的一整块，直接摆进舞台区（x 40–1068、y 120–900）。
// 每期至少 3–5 种新的包装形式：这里是起点，讲到能画的东西就新画一个，做好后收进来。
import React from 'react';
import {EASE, R, abs, clamp01, rs, shake, sp, useT} from './motion';
import {Bar, Card, Ico, Phone, Pill, TLine, Terminal, Verdict, Window} from './parts';
import {C, FONT, SH_S} from './theme';

/**
 * 选手卡：图标 + 名字 + 小标 + 打分条 + 结论标签。两三张并排就是「横评」。
 * 主角 lead=true 用品牌色，陪衬用灰。揭晓用双拍：先各自出分，最后再贴结论。
 */
export const ContestantCard: React.FC<{
  x: number;
  y: number;
  at: number;
  out?: number;
  name: string;
  tag?: string; // 名字下面的小标
  icon?: number; // Ico 的编号
  lead?: boolean;
  from?: 'up' | 'left' | 'right';
  w?: number;
  h?: number;
  score?: {at: number; v: number; unit?: string; dur?: number};
  verdict?: {at: number; ok: boolean; text: string; size?: number; rot?: number};
  tagDelay?: number;
  children?: React.ReactNode; // 卡里再加别的（坐标相对卡左上角）
}> = ({x, y, at, out, name, tag, icon = 4, lead = false, from = 'up', w = 440, h = 520, score, verdict, tagDelay = 0.25, children}) => (
  <Card x={x} y={y} w={w} h={h} at={at} out={out} from={from}>
    <div style={{...abs(36, 36, 96, 96), borderRadius: 26, background: lead ? C.pL : C.well, display: 'grid', placeItems: 'center'}}>
      <Ico k={icon} c={lead ? C.p : C.sub} s={56} />
    </div>
    <div style={{...abs(156, 44), fontFamily: FONT.body, fontSize: 64, fontWeight: 900, color: C.ink, lineHeight: 1.2, whiteSpace: 'nowrap'}}>{name}</div>
    {tag && <Pill x={36} y={160} at={at + tagDelay} text={tag} tone={lead ? 'soft' : 'grey'} size={24} />}
    {score && <Bar x={36} y={250} w={w - 72} at={score.at} v={score.v} col={lead ? C.p : C.mute} h={30} unit={score.unit ?? '分'} dur={score.dur} />}
    {verdict && <Verdict x={60} y={360} at={verdict.at} ok={verdict.ok} text={verdict.text} size={verdict.size ?? 38} rot={verdict.rot} />}
    {children}
  </Card>
);

/**
 * 双画幅同屏：横屏窗口卡先上，竖屏手机第二个上场时，窗口让到一边、缩到 0.86。
 * 同时展示两种交付物（横屏成片 + 竖屏短视频，桌面端 + 手机端）。wide / tall 里放真录屏或截图；不给就画会动的示意。
 * badge 是窗口右上角的胶囊，倍速片一定要写「N× 倍速」。
 */
export const DualFrame: React.FC<{
  at: number; // 窗口上场
  tallAt: number; // 手机上场
  out: number;
  x?: number;
  y?: number;
  winW?: number;
  winH?: number;
  phoneW?: number;
  phoneX?: number;
  phoneY?: number;
  give?: number; // 窗口让位时缩掉多少（0.14 = 缩到 0.86）
  shift?: number; // 让位时往左挪多少
  badge?: string | null;
  winBg?: string;
  phoneBg?: string;
  wide?: React.ReactNode;
  tall?: React.ReactNode;
}> = ({at, tallAt, out, x = 90, y = 230, winW = 660, winH = 420, phoneW = 250, phoneX = 720, phoneY = 170, give = 0.14, shift = 40, badge = '4× 倍速', winBg = '#1B1B22', phoneBg = C.bg, wide, tall}) => {
  const t = useT();
  const g = Math.min(1, sp(t, tallAt, 18, 180)); // 让位缩放不过冲
  const s = 1 - give * g;
  const pIn = Math.min(1, sp(t, tallAt, 16, 170));
  const pOut = rs(t, out, 0.28, EASE.inQ);
  if (t < at) return null;
  return (
    <>
      <div style={{...abs(x - R(shift * g), y), transformOrigin: '0% 50%', transform: s === 1 ? undefined : `scale(${s.toFixed(3)})`}}>
        <Card x={0} y={0} w={winW} h={winH} at={at} out={out}>
          <Window w={winW} h={winH} inner={winBg}>
            {wide ?? <FakeClip w={winW - 20} h={winH - 50} />}
          </Window>
          {badge && <Pill x={winW - 160} y={58} at={at + 0.3} text={badge} size={22} font="num" />}
        </Card>
      </div>
      {t >= tallAt && pOut < 1 && (
        <div style={{...abs(phoneX, phoneY + R((1 - pIn) * 60)), opacity: clamp01(pIn * 1.6) * (1 - pOut)}}>
          <Phone w={phoneW} screen={phoneBg}>
            {tall ?? <FakeFeed from={tallAt} w={phoneW} />}
          </Phone>
        </div>
      )}
    </>
  );
};

/** 示意录屏：几条横条在动、底下一条进度线。还没有真录屏时占位，也可以当「正在生成」的示意 */
export const FakeClip: React.FC<{w: number; h: number; rows?: number; speed?: number}> = ({w, h, rows = 6, speed = 1}) => {
  const t = useT() * speed;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {Array.from({length: rows}).map((_, i) => {
        const p = (t * 0.9 + i * 0.17) % 1;
        return <div key={i} style={{...abs(30, 30 + i * 52, (w - 60) * (0.35 + 0.6 * Math.abs(Math.sin(i * 1.7 + t * 1.2))), 30), borderRadius: 8, background: i === 2 ? C.p : `rgba(255,255,255,${(0.12 + 0.1 * p).toFixed(2)})`}} />;
      })}
      <div style={{...abs(30, h - 26, (w - 60) * ((t * 0.25) % 1), 6), borderRadius: 3, background: C.pM}} />
    </div>
  );
};
/** 示意竖屏信息流：卡片一直往上滚 */
export const FakeFeed: React.FC<{from?: number; w?: number; speed?: number}> = ({from = 0, w = 250, speed = 60}) => {
  const t = useT();
  const y = -R(((t - from) * speed) % 160);
  return (
    <div style={{position: 'absolute', inset: 0, background: C.well}}>
      {Array.from({length: 6}).map((_, i) => (
        <div key={i} style={{...abs(14, 60 + y + i * 160, w - 48, 140), borderRadius: 16, background: i % 2 ? C.bg : C.pL, boxShadow: SH_S}} />
      ))}
    </div>
  );
};

/**
 * 事故证据卡：终端一行行打出来，红字是证据，hitAt 落点时整张卡震一下。
 * 把缺点做成看得见的证据，别嘴上带过。lines 的 t 是成片时间（和 at 同一把尺）。
 */
export const Incident: React.FC<{
  at: number;
  out: number;
  hitAt: number; // 震的时刻（一般是红字那行开打后 0.2 秒）
  lines: TLine[];
  title?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  amp?: number; // 震多大（像素）
  shakeDur?: number;
  cursorFrom?: number;
  size?: number;
}> = ({at, out, hitAt, lines, title, x = 110, y = 220, w = 840, h = 440, amp = 10, shakeDur = 0.4, cursorFrom, size}) => {
  const t = useT();
  const [dx, dy] = shake(t, hitAt, amp, shakeDur);
  return (
    <Card x={x} y={y} w={w} h={h} at={at} out={out} r={20} shadow="none" bg="transparent">
      <div style={{transform: dx || dy ? `translate(${R(dx)}px, ${R(dy)}px)` : undefined}}>
        <Terminal w={w} h={h} title={title} lines={lines} cursorFrom={cursorFrom} size={size} />
      </div>
    </Card>
  );
};

/**
 * 流水线：一排节点逐个点亮，连线跟着涨，最后可以贴一个结论标签。
 * 节点只画图标不配字（配字容易编内容）。「七个步骤」「全自动跑完」。
 */
export const Pipeline: React.FC<{
  at: number;
  out?: number;
  n?: number;
  icons?: number[]; // 每个节点的 Ico 编号，不给就 0、1、2…
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  step?: number; // 节点间距
  node?: number; // 节点大小
  inset?: number; // 第一个节点离卡左边多远；不给 = 整排居中
  lightDelay?: number; // 卡出来后多久开始点亮
  lightGap?: number; // 相邻节点差多久
  lineDur?: number; // 连线涨满用多久
  verdict?: {at: number; ok: boolean; text: string; x?: number; y?: number; size?: number; rot?: number};
}> = ({at, out, n = 7, icons, x = 60, y = 300, w = 950, h = 300, step = 136, node = 92, inset, lightDelay = 0.2, lightGap = 0.15, lineDur = 1.0, verdict}) => {
  const t = useT();
  const x0 = inset ?? R((w - (n - 1) * step - node) / 2) + 4;
  const cy = 120;
  return (
    <Card x={x} y={y} w={w} h={h} at={at} out={out}>
      <div style={{...abs(x0 + node / 2 - 12, cy - 2, (n - 1) * step, 6), borderRadius: 3, background: C.well}} />
      <div style={{...abs(x0 + node / 2 - 12, cy - 2, (n - 1) * step * rs(t, at + lightDelay, lineDur, EASE.out), 6), borderRadius: 3, background: C.p}} />
      {Array.from({length: n}).map((_, i) => {
        const on = rs(t, at + lightDelay + i * lightGap, 0.2) > 0.5;
        return (
          <div key={i} style={{...abs(x0 + i * step - 4, cy - node / 2, node, node), borderRadius: 26, background: on ? C.p : C.bg, border: `3px solid ${on ? C.p : C.line}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', boxShadow: SH_S}}>
            <Ico k={icons?.[i] ?? i} c={on ? '#fff' : C.mute} s={R(node * 0.52)} />
          </div>
        );
      })}
      {verdict && <Verdict x={verdict.x ?? R(w / 2) - 115} y={verdict.y ?? 200} at={verdict.at} ok={verdict.ok} text={verdict.text} size={verdict.size ?? 36} rot={verdict.rot ?? -3} />}
    </Card>
  );
};
