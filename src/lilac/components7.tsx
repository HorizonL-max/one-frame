// 第七批：立体透视。把一个镜头做成一张悬在空间里的大卡（有厚度、有投影、会飞进飞出、慢慢转），底下是一片带纵深的空间。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp01, inOutCubic, lerp, ramp, spring, useSec, useVary} from './base';
import {C} from './theme';

// =====================================================================
// 38. 空间背景 Space3D
// =====================================================================
/**
 * 立体镜头卡后面的空间：近黑底、两团慢慢漂的紫光、一块伸向远处的网格地面。整条片子放一个，垫在所有镜头下面。
 */
export const Space3D: React.FC<{
  glow?: number; // 紫光的强度 0–1
  grid?: number; // 网格地面的明显程度 0–1，0 = 不画
  speed?: number; // 网格往前流动的快慢（每秒走几格）
  horizon?: number; // 地平线离画面顶部多远（占画面高度）
}> = ({glow = 1, grid = 1, speed = 0.35, horizon = 0.58}) => {
  const t = useSec();
  const cell = 120;
  const flow = (t * speed * cell) % cell;
  const gx = 50 + 14 * Math.sin(t * 0.21);
  const gy = 30 + 8 * Math.cos(t * 0.17);
  return (
    <AbsoluteFill style={{background: '#0C0C12', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(52% 44% at ${gx}% ${gy}%, rgba(124,84,230,${0.34 * glow}) 0%, rgba(124,84,230,0) 100%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(40% 36% at ${100 - gx}% ${84 - gy * 0.4}%, rgba(201,184,246,${0.14 * glow}) 0%, rgba(201,184,246,0) 100%)`}} />
      {grid > 0 ? (
        <AbsoluteFill style={{perspective: 900, perspectiveOrigin: `50% ${horizon * 100}%`}}>
          <div
            style={{
              position: 'absolute',
              left: '-100%',
              right: '-100%',
              top: `${horizon * 100}%`,
              height: '260%',
              transformOrigin: '50% 0%',
              transform: 'rotateX(78deg)',
              backgroundImage: `linear-gradient(rgba(201,184,246,${0.22 * grid}) 2px, transparent 2px), linear-gradient(90deg, rgba(201,184,246,${0.22 * grid}) 2px, transparent 2px)`,
              backgroundSize: `${cell}px ${cell}px`,
              backgroundPosition: `0px ${flow}px`,
              maskImage: 'linear-gradient(180deg, transparent 0%, #000 16%, #000 60%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 16%, #000 60%, transparent 100%)',
            }}
          />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.5) 100%)'}} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 39. 立体镜头卡 ShotCard3D
// =====================================================================
export type Pose = {rx?: number; ry?: number; rz?: number; x?: number; y?: number; z?: number};
/**
 * 把一整个镜头（按整屏尺寸做的内容）放到一张悬空的大卡上：从远处带着大角度飞进来，落成一个微微侧着的姿态，
 * 之后一直很慢地转和推近；镜头结束时往后退着飞走。卡有厚度（侧边）、底下有投影、面上有一道随角度移动的高光。
 *
 * 里面的内容照旧按整屏（1440×1080）摆；画面最底下 crop 那一条本来就留给字幕，不放进卡里。
 * side 不给时由片子种子决定朝左还是朝右侧，同一条片子里各镜头不一样；相邻镜头想错开就手动给。
 * 人像镜头也可以放进来，角度小一点（rest 里的 ry 给 4 左右）人脸不会变形。
 */
export const ShotCard3D: React.FC<{
  at: number; // 飞进来的时刻
  out?: number; // 开始飞走的时刻；不给 = 不飞走
  scale?: number; // 卡是整屏的多少倍
  crop?: number; // 整屏底部不放进卡的高度（字幕那一条）
  top?: number; // 卡顶离画面顶部多远；不给 = 在字幕上方居中
  side?: 1 | -1; // 朝哪边侧：1 = 右边远，-1 = 左边远
  rest?: Pose; // 落定后的姿态（度 / 像素）
  from?: Pose; // 飞进来的起点姿态
  away?: Pose; // 飞走的终点姿态
  drift?: number; // 落定后慢慢转的幅度（度），0 = 不动
  push?: number; // 每秒推近多少（0.01 = 每秒放大 1%）
  thick?: number; // 卡的厚度（像素）
  radius?: number;
  perspective?: number; // 透视距离，越小透视越夸张
  inDur?: number; // 飞进来的快慢：弹簧频率，越大越快
  edge?: string; // 侧边的颜色
  glare?: number; // 高光的强度 0–1
  children: React.ReactNode;
}> = ({at, out, scale = 0.82, crop = 130, top, side: sideP, rest, from, away, drift: driftP, push = 0.006, thick = 22, radius = 40, perspective = 1700, inDur = 9, edge = '#3B2F6B', glare = 1, children}) => {
  const t = useSec();
  const v = useVary('ShotCard3D');
  const side = sideP ?? v.pick('side', [1, -1] as (1 | -1)[], 1);
  const drift = driftP ?? v.range('drift', 1.6, 2.8, 2.2);
  const ph = v.range('phase', 0, 6.28, 0);
  const R: Required<Pose> = {rx: 5, ry: 8 * side, rz: -0.8 * side, x: 0, y: 0, z: 0, ...rest};
  const F: Required<Pose> = {rx: 22, ry: -46 * side, rz: 5 * side, x: 520 * side, y: 260, z: -1500, ...from};
  const A: Required<Pose> = {rx: -8, ry: 40 * side, rz: -3 * side, x: -420 * side, y: -120, z: -1300, ...away};
  const e = spring(t - at, inDur, 0.82);
  const o = out === undefined ? 0 : ramp(t, out, 0.42, inOutCubic);
  const u = Math.max(0, t - at);
  const mix = (k: keyof Pose) => lerp(lerp(F[k], R[k], e), A[k], o);
  const rx = mix('rx') + Math.cos(u * 0.43 + ph) * drift * 0.6;
  const ry = mix('ry') + Math.sin(u * 0.55 + ph) * drift;
  const rz = mix('rz');
  const W = 1440 * scale;
  const H = (1080 - crop) * scale;
  const y0 = top ?? (1080 - crop - H) / 2 + 12;
  const s = 1 + u * push;
  const opacity = clamp01(e * 2.4) * (1 - o);
  if (t < at || opacity <= 0) return null;
  const layers = Math.max(1, Math.round(thick / 2));
  // 高光跟着左右角度走
  const gpos = 50 - ry * 4.2;
  return (
    <AbsoluteFill style={{perspective, perspectiveOrigin: '50% 44%'}}>
      <div style={{position: 'absolute', left: (1440 - W) / 2, top: y0, width: W, height: H, opacity, transformStyle: 'preserve-3d', transform: `translate3d(${mix('x')}px, ${mix('y')}px, ${mix('z')}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`}}>
        {/* 落在地上的影子 */}
        <div style={{position: 'absolute', left: '4%', right: '4%', top: '18%', bottom: '-14%', borderRadius: radius * 2, background: 'rgba(0,0,0,0.6)', filter: 'blur(60px)', transform: 'translateZ(-140px)'}} />
        {/* 厚度：往后叠几层侧边 */}
        {Array.from({length: layers}).map((_, i) => (
          <div key={i} style={{position: 'absolute', inset: 0, borderRadius: radius, background: i === layers - 1 ? '#1A1433' : edge, transform: `translateZ(${-(i + 1) * 2}px)`}} />
        ))}
        {/* 卡面 */}
        <div style={{position: 'absolute', inset: 0, borderRadius: radius, overflow: 'hidden', background: C.dark, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.16)'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1440, height: 1080, transformOrigin: '0 0', transform: `scale(${scale})`}}>{children}</div>
          {glare > 0 ? <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: `linear-gradient(105deg, rgba(255,255,255,0) ${gpos - 22}%, rgba(255,255,255,${0.13 * glare}) ${gpos}%, rgba(255,255,255,0) ${gpos + 22}%)`}} /> : null}
          <div style={{position: 'absolute', inset: 0, borderRadius: radius, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.14), inset 0 2px 0 rgba(255,255,255,0.35)'}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 40. 立体小屏 Screen3D
// =====================================================================
/**
 * 一块有厚度的屏（放视频、截图），可以朝里或朝外转一个角度；两块摆在一起各朝里转，就是「两边对比」。
 * ry 可以每帧给不同的值（比如揭晓时转正）。位置用 left / top，按整屏坐标。
 */
export const Screen3D: React.FC<{
  left: number;
  top: number;
  width: number;
  height: number;
  at?: number; // 飞进来的时刻
  ry?: number; // 左右转多少度（正 = 右边远）
  rx?: number;
  z?: number; // 往前（正）或往后（负）多少
  fromX?: number; // 从横向多远飞进来
  thick?: number;
  radius?: number;
  border?: string; // 屏的描边
  edge?: string;
  perspective?: number;
  children: React.ReactNode;
}> = ({left, top, width, height, at = 0, ry = 0, rx = 0, z = 0, fromX = 0, thick = 18, radius = 26, border = 'rgba(255,255,255,0.16)', edge = '#3B2F6B', perspective = 1700, children}) => {
  const t = useSec();
  const e = spring(t - at, 10, 0.8);
  if (t < at) return null;
  const layers = Math.max(1, Math.round(thick / 2));
  return (
    <AbsoluteFill style={{perspective, perspectiveOrigin: '50% 44%'}}>
      <div style={{position: 'absolute', left, top, width, height, opacity: clamp01(e * 2.4), transformStyle: 'preserve-3d', transform: `translate3d(${(1 - e) * fromX}px, ${(1 - e) * 160}px, ${lerp(-1200, z, e)}px) rotateX(${rx + (1 - e) * 20}deg) rotateY(${ry + (1 - e) * Math.sign(fromX || 1) * 50}deg)`}}>
        <div style={{position: 'absolute', left: '4%', right: '4%', top: '22%', bottom: '-16%', borderRadius: radius * 2, background: 'rgba(0,0,0,0.6)', filter: 'blur(50px)', transform: 'translateZ(-120px)'}} />
        {Array.from({length: layers}).map((_, i) => (
          <div key={i} style={{position: 'absolute', inset: 0, borderRadius: radius, background: i === layers - 1 ? '#1A1433' : edge, transform: `translateZ(${-(i + 1) * 2}px)`}} />
        ))}
        <div style={{position: 'absolute', inset: 0, borderRadius: radius, overflow: 'hidden', background: '#000', boxShadow: `inset 0 0 0 3px ${border}`}}>
          {children}
          <div style={{position: 'absolute', inset: 0, borderRadius: radius, pointerEvents: 'none', boxShadow: `inset 0 0 0 3px ${border}, inset 0 2px 0 rgba(255,255,255,0.3)`}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
