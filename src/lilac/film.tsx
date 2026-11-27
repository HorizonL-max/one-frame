// 片子骨架在 src/core/film.tsx（各套风格共用），这里原样转出，老片子的引用不用改。
// lilac 自己多一样：立体镜头卡 SceneCard3D。
import React from 'react';
export * from '../core/film';
import {SceneBody} from '../core/film';
import {Pose, ShotCard3D} from './components7';
import {Clip as WbClip, useWbGate} from '../wb';

// =====================================================================
// 立体镜头 SceneCard3D
// =====================================================================
/**
 * 一个镜头做成一张立体镜头卡（components7 的 ShotCard3D）：from 时刻飞进来，to 时刻飞走，飞走的那一小段和下一张卡飞进来重叠。
 * 整条片子都用它时，最外层垫一个 Space3D；相邻镜头的 side 一左一右错开（比如按镜头号奇偶）。
 * host = 人像镜头：角度和慢转都收小，人脸不变形。lead = 提前多少秒飞进来（片子第一个镜头给 1，开头就已经落定）。
 */
type Card3DProps = {
  from: number;
  to: number;
  id: string;
  side?: 1 | -1;
  host?: boolean;
  lead?: number;
  scale?: number; // 卡是整屏的多少倍
  rest?: Pose; // 落定后的姿态，给了就盖过默认
  children: React.ReactNode;
};
/** 飞进飞出也跟着工作台改过的入出点走 */
const Card3DGate: React.FC<Card3DProps> = ({from, to, id, side, host = false, lead = 0, scale = 0.84, rest, children}) => {
  const [a, b] = useWbGate(from, to);
  return (
    <SceneBody from={a} to={b} fade={0} tail={0.45} id={id}>
      <ShotCard3D at={a - lead} out={b} side={side} rest={rest ?? (host ? {ry: 4 * (side ?? 1), rx: 3} : undefined)} drift={host ? 1.2 : undefined} scale={scale}>
        {children}
      </ShotCard3D>
    </SceneBody>
  );
};
export const SceneCard3D: React.FC<Card3DProps> = (p) => (
  <WbClip id={p.id}>
    <Card3DGate {...p} />
  </WbClip>
);
