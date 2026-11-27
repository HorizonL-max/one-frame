/**
 * 斜向胶卷（reel）统一入口。场景里一行引入：
 *   import {ReelFilm, Gate, Gem, GemText, Battery, ReelStrip, advStyle, tw} from '../../reel';
 * 按类查件看 README.md 的组件表，或 node render.mjs Reel-Gallery 出的画廊图。
 * 零件按批次放在 cards/parts～parts6，这里只做汇总导出；新零件写进 parts6 或新开 parts7（新开要在这里加一行）。
 */
export * from './brand';
export * from './theme';
export * from './lib';
export * from './kit';
export * from './stage';
export * from './strip';
export * from './host';
export * from './subs';
export * from './film';
export * from './cards/parts';
export * from './cards/parts2';
export * from './cards/parts3';
export * from './cards/parts4';
export * from './cards/parts5';
export * from './cards/parts6';
