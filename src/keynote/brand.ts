/**
 * 品牌设置：换成你自己的账号。只改这一个文件，Logo、作品墙、像素 IP、品牌色都跟着变。
 * 详见 src/keynote/README.md「换成自己的品牌」。
 */
export const BRAND = {
  /** 右上角标的字：两段，第一段墨色、第二段品牌色（例：['AI', '小站']）。只要一段就把第二段写 '' */
  name: ['示例', '频道'] as [string, string],
  /** 作品墙第 13 格写的账号名 */
  wall: '示例频道',
  /** 品牌色：p 主色、pD 深一档（按下 / 字）、pL 很浅的底、pM 中间（细线）。默认紫 */
  color: {p: '#6C4DFF', pD: '#4B2FD6', pL: '#EEEAFF', pM: '#C9BDFF'},
  /**
   * 品牌标图形：在 30×30 的 viewBox 里画白色图形的 SVG path（d 属性）。默认是一道闪电。
   * 有自己的 logo：把 logo 的 SVG path 贴进来；或者改 layers.tsx 的 Logo，直接放 <Img src={staticFile('brand/logo.png')} />。
   */
  glyph: 'M17 3L7 17h7l-2 10 11-15h-7l1-9z',
  /**
   * 像素 IP：12 列 × 18 行，每格一个字符，'.' 是透明；字符对应的颜色写在 pixelColors。
   * 默认是一个通用小机器人。想照本人画：黑头发用 H、皮肤 S、眼镜 G、衣服 W……自己定字符和颜色即可。
   * 眨眼：pixelBlink 里的字符在眨眼那几帧换成 pixelBlinkTo 的颜色。
   */
  pixel: [
    '.....AA.....',
    '......A.....',
    '..HHHHHHHH..',
    '.HHHHHHHHHH.',
    '.HVVVVVVVVH.',
    '.HVEEVVEEVH.',
    '.HVVVVVVVVH.',
    '.HHHHMMHHHH.',
    '..HHHHHHHH..',
    '....NNNN....',
    '..BBBBBBBB..',
    '.BBBBPPBBBB.',
    'BBBBBPPBBBBB',
    'BB.BBBBBB.BB',
    'HH.BBBBBB.HH',
    '...BBBBBB...',
    '...NN..NN...',
    '..KKK..KKK..',
  ],
  pixelColors: {A: '#6C4DFF', H: '#C9CDD8', V: '#1C1C24', E: '#7CF0C8', M: '#C9BDFF', N: '#8E92A0', B: '#E4E6EE', P: '#6C4DFF', K: '#2A2A34'} as Record<string, string>,
  pixelBlink: 'E',
  pixelBlinkTo: '#1C1C24',
};
