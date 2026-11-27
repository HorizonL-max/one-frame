/**
 * kit 接剪辑工作台的胶水（kit 自己的文件，不是工作台运行时；运行时是 src/wb.tsx，别手改那个）。
 *
 * 一个 kit 工程里有好几条片子，但改动表 wb.json 只有一份，工作台一次也只开一条片子。
 * 所以约定：wb.json 只属于 package.json 里 "wb.composition" 写的那条片子（工作台当前片子）。
 *  - 当前片子：Root 里包一层 <Cuts>（删段生效），时长减掉删掉的帧
 *  - 其他片子：包一层空改动表，wb.json 里有什么都不影响它们，渲出来和没接工作台时一模一样
 * 换片子：改 package.json 的 "wb.composition" 和 src/wb.adapter.ts 顶上那行 import。
 */
import React from 'react';
import {Cuts, WB_FILE, WbProvider, cutFrames} from './wb';
import pkg from '../package.json';

export const WB_TARGET: string | undefined = (pkg as {wb?: {composition?: string}}).wb?.composition;

const EMPTY = {};
/** 挡掉 wb.json：里面的组件读到的永远是空改动表 */
export const neutral = <P extends object>(C: React.FC<P>): React.FC<P> => {
  const N: React.FC<P> = (p) => (
    <WbProvider data={EMPTY} hidden={[]}>
      <C {...p} />
    </WbProvider>
  );
  return N;
};

/** 包删段外壳；free = 删段时不跟着跳的层（配乐） */
const withCuts = <P extends object>(C: React.FC<P>, free: string[]): React.FC<P> => {
  const W: React.FC<P> = (p) => (
    <Cuts free={free}>
      <C {...p} />
    </Cuts>
  );
  return W;
};

/**
 * Root 里登记一条片子，返回 <Composition> 要的 component 和 durationInFrames。
 * 要在模块顶层调用（不要放在组件函数里），组件引用才稳定。
 */
export const wbFilm = <P extends object>(id: string, C: React.FC<P>, frames: number, fps = 30, free = ['music']) =>
  id === WB_TARGET
    ? {component: withCuts(C, free), durationInFrames: frames - cutFrames(WB_FILE.cuts, fps)}
    : {component: neutral(C), durationInFrames: frames};
