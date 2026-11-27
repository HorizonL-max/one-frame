// 第五批：真人出镜。口播人像和动画穿插时用。
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, useVideoConfig} from 'remotion';
import {Rise, useSec, useVary} from './base';
import {SH, Tone} from './theme';

// =====================================================================
// 27. 真人口播镜头 HostShot
// =====================================================================
/**
 * 人像视频铺满所在的容器（整屏，或者放进一张卡片里），上面可以再叠组件（children）。
 *
 * 素材约定：人像素材先按人声粗剪好，和片子用同一条时间轴（第 N 秒的画面 = 片子第 N 秒），
 * 这样镜头在片子任何位置出现，嘴型都是对的，不用算偏移。素材不是这样剪的，就用 srcAt 指定从素材第几秒播。
 * 素材比画面多留一圈（比如方形素材放进 4:3），才有余量调构图和切近景。
 *
 * 默认不要整屏用：人会显得太大。平时用下面的 HostCard，把人像裁成 3:4 或 4:3 的卡片放在一侧。
 *
 * 用在哪：对着观众说的话（开场钩子、「你现在看到的这条」、反问后的回答、结尾求评论）。
 * 不用在：讲过程、讲数字、讲对比的句子，那些交给动画。
 * 一个人像镜头 2–5 秒；超过 3 秒的在换句的地方切一次近景（cuts），画面才不僵。
 */
export type HostProps = {
  src: string;
  at?: number; // 这个镜头从片子第几秒开始（缓推从这一刻算起）
  srcAt?: number; // 镜头开始时对应素材的第几秒；不给 = 素材和片子同一条时间轴
  focusX?: number; // 取景中心（0–1，占素材宽），素材比画面宽时决定露出哪一段
  focusY?: number; // 取景中心（0–1，占素材高），调小 = 画面往上取，人往下坐
  faceX?: number; // 脸在画面里的位置（0–1），放大和缓推都围着这一点
  faceY?: number;
  zoom?: number; // 基础放大倍数，1 = 刚好铺满
  push?: number; // 每秒缓推多少（0.01 = 每秒放大 1%），负数 = 缓拉，0 = 不动；不给时快慢由片子种子决定
  cuts?: {at: number; zoom: number; faceY?: number}[]; // 到这一刻硬切成另一个景别（切近景强调一句话）
  bright?: number; // 提亮
  contrast?: number;
  saturate?: number;
  shade?: number; // 底部压暗的程度 0–1，给字幕和叠在下半部的组件垫底
  vignette?: number; // 四角压暗的程度 0–1
  style?: React.CSSProperties;
  children?: React.ReactNode;
};
export const HostShot: React.FC<HostProps> = ({src, at = 0, srcAt, focusX = 0.5, focusY = 0.48, faceX = 0.5, faceY = 0.36, zoom = 1, push: pushP, cuts = [], bright = 1, contrast = 1, saturate = 1, shade = 0.35, vignette = 0.28, style, children}) => {
  const {fps} = useVideoConfig();
  const now = useSec();
  const v = useVary('HostShot');
  const push = pushP ?? v.range('push', 0.007, 0.014, 0.01);
  // 当前景别：最后一个已经到点的 cut
  const cut = [...cuts].reverse().find((c) => now >= c.at);
  const since = cut ? cut.at : at;
  const z = (cut ? cut.zoom : zoom) + Math.max(0, now - since) * push;
  const fy = cut?.faceY ?? faceY;
  const grade = bright !== 1 || contrast !== 1 || saturate !== 1 ? `brightness(${bright}) contrast(${contrast}) saturate(${saturate})` : undefined;
  const video = (
    <OffthreadVideo
      src={src}
      muted
      trimBefore={srcAt === undefined ? undefined : Math.round(srcAt * fps)}
      style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${focusX * 100}% ${focusY * 100}%`, display: 'block', filter: grade}}
    />
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000', ...style}}>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${faceX * 100}% ${fy * 100}%`}}>
        {srcAt === undefined ? (
          video
        ) : (
          <Sequence from={Math.round(at * fps)} layout="none">
            {video}
          </Sequence>
        )}
      </AbsoluteFill>
      {vignette > 0 ? <AbsoluteFill style={{background: `radial-gradient(ellipse at ${faceX * 100}% ${fy * 100}%, rgba(0,0,0,0) 45%, rgba(0,0,0,${vignette}) 100%)`}} /> : null}
      {shade > 0 ? <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,0) 58%, rgba(0,0,0,${shade}) 100%)`}} /> : null}
      {children}
    </AbsoluteFill>
  );
};

// =====================================================================
// 28. 人像卡片 HostCard
// =====================================================================
/**
 * 把口播人像裁成一张圆角卡片，放在画面一侧；另一侧留给这句话的大字或组件。人像镜头默认用这个。
 * 位置用 style 摆（position / left / top）。左右两侧交替着放，相邻两个人像镜头不放同一边。
 * 4:3 画布上的常用尺寸：3:4 竖卡宽 585（高 780），卡片占画面宽度四成左右，另一侧留 600 宽给内容。
 */
export const HostCard: React.FC<{
  src: string;
  at?: number; // 卡片入场的时刻
  width?: number;
  ratio?: number; // 宽 / 高。3/4 = 竖卡（默认），4/3 = 横卡
  radius?: number; // 圆角
  tilt?: number; // 整张卡片歪一点的角度，0 = 摆正
  dy?: number; // 入场时从下方多远浮上来
  tone?: Tone; // 卡片所在的底：light = 白底上（紫调软阴影），dark = 深色底上（深阴影加一圈细亮边）
  host?: Partial<Omit<HostProps, 'src'>>; // 人像本身的构图、放大、缓推、切近景、调色，见 HostShot
  style?: React.CSSProperties;
  children?: React.ReactNode; // 叠在人像上的东西（角标、名字条）
}> = ({src, at = 0, width = 585, ratio = 3 / 4, radius = 36, tilt = 0, dy = 40, tone = 'light', host, style, children}) => (
  <Rise at={at} dy={dy} style={style}>
    <div
      style={{
        position: 'relative',
        width,
        height: width / ratio,
        borderRadius: radius,
        overflow: 'hidden',
        transform: tilt ? `rotate(${tilt}deg)` : undefined,
        boxShadow: tone === 'light' ? SH.card : `${SH.dark}, inset 0 0 0 1px rgba(255,255,255,0.12)`,
      }}
    >
      {/* 竖卡里上下没有多余画面，脸的位置就是素材里的位置（约 0.39），围着脸放大一点把头顶的空收掉 */}
      <HostShot src={src} at={at} faceY={0.39} zoom={1.18} shade={0.18} vignette={0.2} {...host}>
        {children}
      </HostShot>
    </div>
  </Rise>
);

// =====================================================================
// 29. 人像分栏 HostSplit
// =====================================================================
/**
 * 一侧人像卡片，另一侧一栏留给这句话的大字、标签、组件。人像镜头一般直接用这个。
 * children 放在文字栏里：栏的左上角是 (0, 0)，高度是整个画面，所以 top 写的还是离画面顶部多远。
 * 相邻两个人像镜头左右换着放（side）。4:3 画布上默认：卡宽 585、离边 90、和文字栏隔 70，文字栏约 600 宽。
 */
export const HostSplit: React.FC<{
  src: string;
  at?: number; // 卡片入场的时刻（一般就是镜头开始）
  side?: 'left' | 'right'; // 人像在哪一边
  width?: number; // 卡片宽
  ratio?: number; // 卡片宽 / 高，3/4 = 竖卡
  top?: number; // 卡片离画面顶部多远
  margin?: number; // 卡片和文字栏离画面左右边多远
  gap?: number; // 卡片和文字栏之间的空
  tone?: Tone;
  host?: Partial<Omit<HostProps, 'src'>>; // 人像构图、切近景等，见 HostShot
  card?: React.ReactNode; // 叠在人像卡上的东西
  children?: React.ReactNode; // 文字栏里的内容
}> = ({src, at = 0, side = 'left', width = 585, ratio = 3 / 4, top = 110, margin = 90, gap = 70, tone = 'light', host, card, children}) => {
  const {width: W, height: H} = useVideoConfig();
  const cardLeft = side === 'left' ? margin : W - margin - width;
  const colLeft = side === 'left' ? margin + width + gap : margin;
  const colW = W - margin * 2 - width - gap;
  return (
    <>
      <HostCard src={src} at={at} width={width} ratio={ratio} tone={tone} host={host} style={{position: 'absolute', left: cardLeft, top}}>
        {card}
      </HostCard>
      <div style={{position: 'absolute', left: colLeft, top: 0, width: colW, height: H}}>{children}</div>
    </>
  );
};
