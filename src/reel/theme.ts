import {continueRender, delayRender, staticFile} from 'remotion';
import {BRAND} from './brand';

/**
 * 风格G · 斜向胶卷 + 银白金属强调（2026-11-10 静帧四轮定稿时是琥珀宝石；11-14 用户嫌琥珀宝石字太跳，强调件改成银白金属）
 * 底：石墨黑；背景是 6 条不同角度、不同景深、相邻反向滚动的灰胶卷，帧里印账号名「AI起子哥」，压暗不抢信息。
 * 包装：细线科技（四角对位框、等宽卷号时码、刻度尺、引线标注），白字 + 银灰细线；强调件（大字 / 重点字 / 块面）一律银白金属。琥珀 C.amber 只剩细线点缀（章节号、描边流光、走势线），11-14 起暂留。
 * 用色纪律：不用亮蓝、不用霓虹；强调只给数字、关键词、电量格、标签牌；满屏不发光。
 */
export const C = {
  bg: '#07080a',
  ink: '#f2f4f6', // 白字
  sv: '#c9d0d8', // 银灰细线
  sv2: 'rgba(201,208,216,.55)',
  sv3: 'rgba(201,208,216,.3)',
  amber: '#ffb02e',
  amberDk: '#b35a00',
  film: '#0a0b0d', // 胶片片基
};
/** 账号名：胶卷帧、HUD、片窗角标上印的字。改 brand.ts，不要改这里 */
export const NAME = BRAND.name;

/** 画布 4:3（1440×1080） */
export const CW = 1440;
export const CH = 1080;

/**
 * 字体（本机已装，local PostScript 名优先，退回 public/fonts）：
 *  QH  汉仪旗黑 X2-95W：标注、字幕      QHW 汉仪旗黑 Y4-95W：宽体标签 / 字幕
 *  ZH  字魂 143 正酷超级黑：巨字（自费、冲）  DIN Condensed（系统字体）：数字   Menlo：等宽小字（卷号、时码、刻度）
 */
export const FONT = {
  zh: 'QH, "PingFang SC", sans-serif',
  wide: 'QHW, "PingFang SC", sans-serif',
  big: 'ZH, "PingFang SC", sans-serif',
  num: '"DIN Condensed", "DIN Alternate", sans-serif',
  mono: 'Menlo, ui-monospace, monospace',
};
const FACES: [string, string, string][] = [
  ['QH', 'HYQiHeiX2-IEW', 'HYQiHeiX2-95W.otf'],
  ['QHW', 'HYQiHeiY4-IEW', 'HYQiHeiY4-95W.otf'],
  ['ZH', 'zihun143-zhengkuchaojihei', 'ZH.ttf'],
];

/**
 * 强调件：2026-11-14 起由「琥珀宝石」改为「银白金属」（用户：琥珀宝石字颜色太跳脱；静帧四选一选了银白金属）。
 * 类名沿用 gem*，所有组件不用改：
 *  .gem 块面 = 拉丝银竖向渐变 + 白色内描边 + 底部暗边，不发光、无刻面
 *  .gemt 大字 = 银白竖向渐变（亮顶—暗腰—亮底），只带一道 2px 黑投影，不发光
 *  .gems 字幕重点字 = 纯白 + 银色下划线（一句最多一个）
 *  .gemline 线 = 两端暗中间亮的银线
 * 旧的琥珀宝石 CSS 存在 _kit/风格G/README「强调件改版（2026-11-14）」一节，要找回就从那里抄。
 */
const GEM_CSS = `
.gem{overflow:hidden;background:linear-gradient(160deg,#f2f4f6 0%,#b5bcc4 42%,#e2e6ea 62%,#8b939d 100%);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.6),inset 0 -2px 0 rgba(0,0,0,.25),0 6px 14px #000b}
.gemt{background:linear-gradient(180deg,#ffffff 0%,#eef1f4 34%,#a2aab4 50%,#dde2e7 66%,#ffffff 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 rgba(0,0,0,.9))}
.gems{color:#fff;text-decoration:underline;text-decoration-color:rgba(201,208,216,.9);text-decoration-thickness:3px;text-underline-offset:9px}
.gemline{background:linear-gradient(90deg,#5d646d,#e6eaee 50%,#5d646d)}
`;

if (typeof document !== 'undefined' && !document.getElementById('reel-fonts')) {
  const st = document.createElement('style');
  st.id = 'reel-fonts';
  st.textContent = FACES.map(([n, ps, f]) => `@font-face{font-family:${n};src:local("${ps}"),url("${staticFile(BRAND.fontDir + '/' + f)}");font-display:block}`).join('\n') + GEM_CSS;
  document.head.appendChild(st);
  const h = delayRender('fonts');
  // 商用字体没装、文件也不在时，document.fonts.load 可能一直不返回；最多等 4 秒，超时就用回退字体（苹方等）
  const settle = <T,>(p: Promise<T>) => Promise.race([p, new Promise<void>((r) => setTimeout(r, 4000))]);
  settle(Promise.all([...FACES.map(([n]) => document.fonts.load(`40px ${n}`, '一条8')), document.fonts.load('40px "DIN Condensed"', '8000')]))
    .then(() => continueRender(h))
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
}
