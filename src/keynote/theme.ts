import {continueRender, delayRender, staticFile} from 'remotion';

/** 发布会白卡（keynote）色板：纯白画布 + 一个品牌色，其余只用中性灰和红绿两个结论色。换品牌色改 brand.ts 的 color */
import {BRAND} from './brand';

export const C = {
  bg: '#FFFFFF',
  ink: '#15151C',
  sub: '#6B6B7B',
  mute: '#A3A3B2',
  line: '#ECECF2',
  well: '#F5F5F9',
  p: BRAND.color.p, // 品牌色（默认紫 #6C4DFF）
  pD: BRAND.color.pD,
  pL: BRAND.color.pL,
  pM: BRAND.color.pM,
  green: '#16A34A',
  greenL: '#DCFCE7',
  red: '#EF4444',
  redL: '#FEE4E2',
  term: '#0E0E12',
};
/** 柔和悬浮投影（两层：远处大柔影 + 近处小硬影） */
export const SH = '0 24px 60px rgba(32,22,72,0.10), 0 4px 14px rgba(32,22,72,0.06)';
export const SH_S = '0 10px 28px rgba(32,22,72,0.10), 0 2px 6px rgba(32,22,72,0.06)';

/**
 * 字体（随包，SIL OFL 1.1，许可文件在 public/fonts/）：
 *   KNNum = Poppins Black（数字、英文、拉丁字母的粗几何体）
 *   KNHei = Noto Sans SC 可变字体（中文；700 / 900 两档用得最多）
 * 只用 url()，不用 local()：本机装的同名字体版本不一，Chrome 的 OTS 校验不过时会**静默回退**到系统字体。
 * 加载用 FontFace API：哪个字体没加载成功会记进 FONT_STATUS，Demo-KN-Layers 之类的预览里字重不对时先查它。
 */
export const FONT = {
  num: '"KNNum", "KNHei", sans-serif',
  body: '"KNHei", "PingFang SC", "Microsoft YaHei", sans-serif',
  mono: '"SF Mono", "Menlo", "Consolas", "KNHei", monospace',
};
const FACES: {family: string; file: string; weight: string}[] = [
  {family: 'KNNum', file: 'fonts/Poppins-Black.ttf', weight: '100 900'},
  {family: 'KNHei', file: 'fonts/NotoSansSC.ttf', weight: '100 900'},
];
export const FONT_STATUS: Record<string, 'loading' | 'ok' | 'fail'> = {};
if (typeof document !== 'undefined' && !(globalThis as {__knFonts?: boolean}).__knFonts) {
  (globalThis as {__knFonts?: boolean}).__knFonts = true;
  const h = delayRender('keynote-fonts');
  Promise.all(
    FACES.map(async ({family, file, weight}) => {
      FONT_STATUS[family] = 'loading';
      try {
        const ff = new FontFace(family, `url("${staticFile(file)}")`, {weight, display: 'block'});
        await ff.load();
        (document.fonts as unknown as {add: (x: FontFace) => void}).add(ff);
        FONT_STATUS[family] = 'ok';
      } catch (e) {
        FONT_STATUS[family] = 'fail';
        console.error(`字体 ${family}（${file}）加载失败，会回退到系统字体：`, e);
      }
    }),
  ).then(() => continueRender(h));
}
