import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Shot} from '../core/base';
import {Clip as WbClip, useWbGate} from '../wb';
import {useT, lerp, tw} from './lib';
import {shotVis} from './kit';

type GateProps = {
  IN: number;
  OUT: number;
  /** 被转场盖住切走的镜头写 false（不淡出，等转场盖住时硬切） */
  fadeOut?: boolean;
  origin?: string;
  /** 段内极缓推到多大，1 = 不推 */
  push?: number;
  children: (t: number) => React.ReactNode;
};
const GateBody: React.FC<GateProps> = ({IN, OUT, fadeOut = true, origin = '50% 45%', push = 1.03, children}) => {
  const t = useT();
  if (t < IN - 0.01 || t > OUT + 0.01) return null;
  const s = lerp(1, push, tw(t, IN, OUT - IN));
  return (
    <AbsoluteFill style={{opacity: fadeOut ? shotVis(t, IN, OUT) : shotVis(t, IN, 1e9), transform: `scale(${s.toFixed(4)})`, transformOrigin: origin}}>
      {children(t)}
    </AbsoluteFill>
  );
};
const GateWb: React.FC<GateProps> = ({IN, OUT, ...rest}) => {
  const [a, b] = useWbGate(IN, OUT);
  return <GateBody IN={a} OUT={b} {...rest} />;
};
/**
 * 场景门控：按绝对秒 IN / OUT 显示（入 0.08s / 出 0.12s），段内极缓推 1 → 1.03。
 * 给了 id：这个镜头同时是剪辑工作台里的一张卡（能整块挪、拉入出点、关掉），id 也是种子随机的镜头名。
 */
export const Gate: React.FC<GateProps & {id?: string}> = ({id, ...p}) =>
  id ? (
    <WbClip id={id}>
      <Shot id={id}>
        <GateWb {...p} />
      </Shot>
    </WbClip>
  ) : (
    <GateBody {...p} />
  );
