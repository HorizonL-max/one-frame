// 「紫白卡片风」风格地基：配色、字体、阴影。所有组件只从这里取值。
export const C = {
  dark: '#16161A', // 深色底
  darkCard: '#1E1E23', // 深色卡
  darkCard2: '#2A2A31',
  darkLine: 'rgba(255,255,255,0.10)',
  white: '#FFFFFF',
  ink: '#141417', // 白底上的正文黑
  lightLine: 'rgba(20,20,23,0.08)',
  lightFill: '#F3F3F6',
  gray: '#8C8C95',
  grayDim: '#C8C8CF',
  lilac: '#C9B8F6', // 深色底上的强调紫（浅）
  violet: '#7C54E6', // 白底上的强调紫（深）
  red: '#E5484D', // 只用于否定、划掉
  green: '#1FA971', // 只用于通过、打勾
};

export const F = {
  display: '"LilacDisplay","Noto Sans SC",sans-serif', // 标题和大数字：胡晓波男神体
  body: '"Noto Sans SC","PingFang SC",sans-serif', // 说明文字：思源黑体 700/900
  sub: '"LilacSub","Noto Sans SC",sans-serif', // 字幕：汉仪旗黑 X4-55W
};

export const SH = {
  // 多层阴影：贴地的一圈 + 近处 + 远处带一点紫的环境影，卡片才像浮着
  card: '0 1px 1px rgba(22,16,56,0.05), 0 8px 18px rgba(22,16,56,0.06), 0 28px 56px rgba(22,16,56,0.10), 0 70px 130px rgba(60,40,140,0.14)',
  dark: '0 2px 4px rgba(0,0,0,0.3), 0 20px 44px rgba(0,0,0,0.38), 0 60px 130px rgba(0,0,0,0.5)',
  darkOnLight: '0 2px 3px rgba(12,8,36,0.18), 0 14px 30px rgba(12,8,36,0.20), 0 40px 80px rgba(24,14,70,0.26), 0 90px 160px rgba(70,44,170,0.20)',
};

export type Tone = 'light' | 'dark';
export const ink = (tone: Tone) => (tone === 'dark' ? C.white : C.ink);
export const accent = (tone: Tone) => (tone === 'dark' ? C.lilac : C.violet);

/** 卡片表面：渐变底 + 细描边 + 顶部一条高光。onLight = 这张卡放在白底上 */
export const surface = (tone: Tone, onLight = tone === 'light'): Record<string, string> =>
  tone === 'light'
    ? {background: 'linear-gradient(180deg, #FFFFFF 0%, #FAFAFD 100%)', border: '1px solid rgba(30,22,70,0.07)', boxShadow: `${onLight ? SH.card : SH.dark}, inset 0 1px 0 #FFFFFF`}
    : {background: 'linear-gradient(180deg, #25252C 0%, #19191E 100%)', border: '1px solid rgba(255,255,255,0.07)', boxShadow: `${onLight ? SH.darkOnLight : SH.dark}, inset 0 1px 0 rgba(255,255,255,0.12)`};
