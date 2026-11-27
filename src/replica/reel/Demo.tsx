// 斜向胶卷验证片：原模板的 35 秒样片（红米 K100 跌破 3000），用 kit 里的组件重拼。
// 它也是「一条片子怎么写」的例子：数据在上面，11 个镜头在中间，最下面交给 <ReelFilm>。
// 仓库里不放真人：人物片窗用占位的像素小人（host={null}），口播是机器音（系统语音逐句合成、按原样片的逐句时间对齐，所以个别句子语速偏快）。
// 真做片时换成 staticFile('film/f00x/host.mp4') 和自己的人声。
import React from 'react';
import {Img, staticFile} from 'remotion';
import {makeWords} from '../../core/film';
import type {SfxCue} from '../../core/film';
import {
  BIG, Battery, C, Chip, FONT, FilmFrame, Gate, Gem, GemLine, GemText, GemX, Hit, HostRow, Leader, Mono, NAME, NUM, OFF, PUNCH, Pad, PriceChart, REEL, ReelFilm,
  ReelStrip, Ruler, Screen, Store, VaporChamber, WIDE, WIN_BR, Wipe, advStyle, charsToWords, draw, inOut3, power2Out, roll, snapStyle, splitCues, tw,
} from '../../reel';
import timing from './timing.json';

export const RL_DEMO_SECONDS = 35.52;
// 样片的时间表是老格式（字级 timing.json），先转成 kit 的逐句对齐格式；新片子直接用 scripts/timestamps_cpu.py 出的 timestamps.json
const ts = charsToWords(timing);
const {W} = makeWords(ts, {far: 12});

// —— 数据 ——
/** 每镜起点（HUD 镜号用） */
const SHOT_IN = [0, 2.64, 6.0, 8.96, 12.12, 13.96, 16.96, 18.6, 22.56, 30.52, 33.08];
/** 人物片窗：全片只换 5 次，以右下为主；不出镜的段直接退场 */
const ROWS: HostRow[] = [
  [0, WIN_BR],
  [6.0, OFF(WIN_BR)], // 「不是二手 / 野店」退场
  [8.96, REEL, 'cut'], // 转场胶卷盖住时切进来
  [13.96, WIN_BR],
  [16.96, PUNCH], // 窗不动，只推近
  [22.56, OFF(WIN_BR), 'cut'], // 跳格时退场（参数段 8 秒）
  [30.52, WIN_BR],
];
/** 整屏震 3 处：2968 砸定 / 冲 / 三千不到 */
const SHAKES: Hit[] = [
  {t: W('二九六八', 3) - 0.04, amp: 12},
  {t: W('冲', 16.9) - 0.04, amp: 15},
  {t: W('三千', 33) - 0.05, amp: 12},
];
/** 两次转场用不同的式 */
const WIPES: Wipe[] = [{at: 8.96, kind: 'sweep'}, {at: 22.56, kind: 'slip'}];
/** 背景胶卷亮度：信息密的镜压暗 */
const DIMS: [number, number][] = [[0, 1], [2.64, 0.6], [6.0, 0.8], [8.96, 0.85], [12.12, 0.55], [13.96, 0.8], [16.96, 0.9], [18.6, 0.6], [22.56, 0.42], [30.52, 0.8], [33.08, 0.8]];
/** 字幕重点词（口播原词）和读音 → 写法 */
const HL = ['八月十一号', '二九六八', '二手', '野店', '旗舰店', '全扒', '三千块钱', '冲', '别等了', '至尊版', '独显芯片', '一百八十五赫兹', '九千零七十毫安', '冷泵散热', '不觉得坑', '三千不到'];
const DISPLAY: Record<string, string> = {
  八月十一号: '8月11号', 四四九九: '4499', 二九六八: '2968', 双十一: '双11', 三千块钱: '3000块钱', 八至尊版: '8至尊版', D二: 'D2',
  六点九寸: '6.9寸', 一百八十五赫兹: '185赫兹', 九千零七十毫安: '9070毫安', 六千三百平方毫米: '6300平方毫米', 三千不到: '3000不到',
};
/** 音效：只配有物理动作的地方（砸定、盖叉、换格），真实拟音，35 秒 9 处 */
const SFX: SfxCue[] = [
  {t: W('二九六八', 3) - 0.05, f: 'fs-683031-trim', v: 0.32},
  {t: W('二手', 6) + 0.2, f: 'fs-470710-stamp', v: 0.3},
  {t: W('补贴', 7) + 0.1, f: 'fs-470710-stamp', v: 0.3},
  {t: 8.96 - 0.79, f: 'fs-569532-stop', v: 0.3, clip: 1.2}, // 咔哒落在转场峰值
  {t: W('冲', 16.9) - 0.06, f: 'fs-683031-trim', v: 0.36},
  {t: 22.56 - 0.05, f: 'fs-254713-slide', v: 0.3},
  {t: W('九千', 25) - 0.6, f: 'fs-254713-slide', v: 0.28},
  {t: W('六千三', 27.5) - 0.55, f: 'fs-254713-slide', v: 0.28},
  {t: W('三千', 33) - 0.06, f: 'fs-683031-trim', v: 0.34},
];

// —— 镜头 ——
// 写法：每个元素挂词锚 W('词', 从第几秒找)；入场 = 进片 advStyle / 定格砸入 snapStyle / 线画出 draw。
// 人在右侧时信息放左（x 84–820），人在左下时信息放右（x 620–1380）。
const PHONE = staticFile('reel/gallery/phone.png');

// G01 0–2.64：兄弟们 / 八月十一号才发的旗舰（人 WIN_BR）
const S01: React.FC = () => (
  <Gate id="开场日期" IN={0} OUT={2.64}>
    {(t) => {
      const a = W('八月', 0), b = W('才发', 0), c = W('旗舰', 0);
      return (
        <>
          <div style={advStyle(t, 0.15, 120)}><Mono x={96} y={142}>01 / RELEASE DATE</Mono></div>
          <div style={{position: 'absolute', left: 88, top: 170, ...snapStyle(t, a - 0.08, '0 50%')}}><GemText size={250} font='"DIN Condensed"'>8.11</GemText></div>
          <Ruler x={96} y={420} w={470} p={draw(t, a + 0.2, 0.6)} />
          <div style={{position: 'absolute', left: 560, top: 96, width: 260, ...advStyle(t, b - 0.15, 180, true)}}>
            <Img src={PHONE} style={{width: 260, transform: 'rotate(-8deg)', filter: 'drop-shadow(0 30px 40px #000)'}} />
          </div>
          <div style={{position: 'absolute', left: 92, top: 470, ...BIG, fontSize: 112, ...advStyle(t, b, 160)}}>才发的<span className="gemt" style={{marginLeft: 6}}>旗舰</span></div>
          <div style={advStyle(t, c + 0.1, 100)}><Mono x={98} y={612} color={C.sv2} size={16}>REDMI K100 · 2026.08.11</Mono></div>
        </>
      );
    }}
  </Gate>
);

// G02 2.64–6.0：三个月不到 / 4499 直接干到 2968（人 WIN_TR）
const S02: React.FC = () => (
  <Gate id="价格跳水" IN={2.64} OUT={6.0}>
    {(t) => {
      const m = W('三个月', 2.6), p0 = W('四四九九', 3), d = W('直接', 3), p1 = W('二九六八', 3);
      const v = t < d ? 4499 : roll(t, d + 0.05, 4499, 2968, p1 - d - 0.1);
      const strike = draw(t, d - 0.05, 0.3);
      return (
        <>
          <div style={advStyle(t, 2.7, 120)}><Mono x={96} y={130}>02 / PRICE DROP</Mono></div>
          <div style={{position: 'absolute', left: 92, top: 160, ...WIDE, fontSize: 72, ...advStyle(t, m - 0.1, 160)}}>三个月不到</div>
          <div style={{opacity: tw(t, m, 0.2)}}>
            <Ruler x={96} y={262} w={720} n={24} p={draw(t, m, 0.7)} />
            <Mono x={92} y={296} size={16} color={C.sv2}>8.11</Mono>
          </div>
          {/* 原价：白字，被宝石线划掉后压暗 */}
          <div style={{position: 'absolute', left: 92, top: 360, ...NUM, fontSize: 190, color: C.ink, opacity: (t < p0 - 0.1 ? 0 : 1) * (1 - 0.6 * tw(t, d + 0.2, 0.3)), ...advStyle(t, p0 - 0.1, 140)}}>4499</div>
          <GemLine x={80} y={440} w={400} h={10} p={strike} style={{transform: 'rotate(-8deg)', opacity: strike > 0 ? 1 : 0}} />
          <div style={{opacity: tw(t, d, 0.1)}}><Mono x={96} y={560} size={16}>NOW ▸</Mono></div>
          {/* 计数器：4499 滚到 2968 砸定 */}
          <div style={{position: 'absolute', left: 88, top: 590, opacity: t < d ? 0 : 1, ...(t >= p1 - 0.04 ? snapStyle(t, p1 - 0.04, '0 50%') : {})}}>
            <GemText size={300} font='"DIN Condensed"'>{v}</GemText>
          </div>
        </>
      );
    }}
  </Gate>
);

// G03 6.0–8.96：而且还不是二手 / 不是百亿补贴的野店（人 WIN_BL）
const S03: React.FC = () => (
  <Gate id="不是野店" IN={6.0} OUT={8.96} fadeOut={false}>
    {(t) => {
      const a = W('二手', 6), b = W('百亿', 7), c = W('补贴', 7);
      return (
        <>
          <div style={advStyle(t, 6.05, 120)}><Mono x={430} y={120}>03 / NOT FROM</Mono></div>
          {/* 人物退场后先把第一格胶片送进来（空格），「二手」按口播填进去，开镜不空台 */}
          <div style={advStyle(t, 6.15, 220, true)}>
            <FilmFrame x={430} y={150} w={460} h={250} rot={-5} edge="AI起子哥 ▸ 21   ▸ 21A">
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...WIDE, fontSize: 96, opacity: tw(t, a - 0.08, 0.12)}}>二手</div>
              <div style={{position: 'absolute', inset: 0, ...snapStyle(t, a + 0.25)}}><GemX cx={222} cy={125} L={330} th={14} /></div>
            </FilmFrame>
          </div>
          <div style={{opacity: tw(t, a + 0.3, 0.12)}}><Mono x={930} y={250} size={16}>✕ REJECT</Mono></div>
          <div style={advStyle(t, b - 0.35, 220, true)}>
            <FilmFrame x={600} y={480} w={600} h={250} rot={-5} edge="AI起子哥 ▸ 22   ▸ 22A">
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...WIDE, fontSize: 64}}>百亿补贴的野店</div>
              <div style={{position: 'absolute', inset: 0, ...snapStyle(t, c + 0.15)}}><GemX cx={326} cy={125} L={430} th={14} /></div>
            </FilmFrame>
          </div>
          <div style={{opacity: tw(t, c + 0.2, 0.12)}}><Mono x={990} y={830} size={16}>✕ REJECT</Mono></div>
        </>
      );
    }}
  </Gate>
);

// G04 8.96–12.12：是红米自己天猫旗舰店的双十一直播间（人 REEL）
const S04: React.FC = () => (
  <Gate id="官方旗舰店" IN={8.96} OUT={12.12}>
    {(t) => {
      const r = W('红米', 8.9), s = W('自己', 8.9), tm = W('天猫', 9), d = W('双十一', 9), z = W('直播间', 10);
      const blink = t > z ? 0.55 + 0.45 * Math.cos((t - z) * 7) : 1;
      return (
        <>
          <div style={advStyle(t, 9.05, 120)}><Mono x={780} y={118}>04 / OFFICIAL STORE</Mono></div>
          <div style={advStyle(t, r - 0.2, 160, true)}>
            <Store x={780} y={150} w={580} p={tw(t, r - 0.2, 0.9, power2Out)} sign="红米 · 天猫旗舰店" />
          </div>
          <Gem x={1180} y={118} w={170} h={64} r={8} style={snapStyle(t, s - 0.05)}>
            <span style={{...WIDE, fontSize: 36, color: '#2a1300'}}>自己的</span>
          </Gem>
          <div style={{opacity: tw(t, tm + 0.1, 0.2)}}><Mono x={812} y={440} size={16} color={C.sv2}>TMALL · FLAGSHIP · 官方</Mono></div>
          <Gem x={800} y={560} w={540} h={132} r={14} style={snapStyle(t, d - 0.05)}>
            <span style={{...WIDE, fontSize: 60, color: '#2a1300', display: 'flex', alignItems: 'center', gap: 22}}>
              <i style={{width: 22, height: 22, borderRadius: 11, background: '#2a1300', opacity: blink}} />双11直播间
            </span>
          </Gem>
          <div style={{opacity: tw(t, z, 0.15)}}><Mono x={806} y={712} size={18}>● LIVE · 11.11</Mono></div>
        </>
      );
    }}
  </Gate>
);

// G05 12.12–13.96：我把这几天的价格全扒了一遍（人 WIN_BR）
const S05: React.FC = () => (
  <Gate id="价格全扒" IN={12.12} OUT={13.96}>
    {(t) => {
      const p = W('价格', 12), q = W('全扒', 12);
      return (
        <>
          <div style={advStyle(t, 12.15, 120)}><Mono x={96} y={120}>05 / PRICE LOG</Mono></div>
          <div style={{opacity: tw(t, 12.2, 0.2)}}>
            <PriceChart x={120} y={190} w={660} h={240} p={draw(t, p - 0.3, 1.0)} vals={[4499, 2968]} labels={['8.11', '双11']} />
          </div>
          <div style={{position: 'absolute', left: 790, top: 600, ...BIG, fontSize: 112, ...advStyle(t, q - 0.1, 160)}}><span className="gemt">全扒</span>了一遍</div>
        </>
      );
    }}
  </Gate>
);

// G06 13.96–16.96：先把话撂到这儿 / 三千块钱的预算 / 主要打游戏的（人 WIN_BL）
const S06: React.FC = () => (
  <Gate id="预算" IN={13.96} OUT={16.96}>
    {(t) => {
      const a = W('先把话', 13.9), b = W('三千块钱', 14.5), g = W('打游戏', 15.5);
      return (
        <>
          <div style={advStyle(t, a, 120)}><Mono x={96} y={120}>06 / BUDGET</Mono></div>
          <div style={{position: 'absolute', left: 92, top: 150, ...WIDE, fontSize: 56, ...advStyle(t, a, 160)}}>先把话撂到这儿</div>
          <div style={{position: 'absolute', left: 84, top: 236, ...snapStyle(t, b - 0.08, '0 50%')}}><GemText size={270} font='"DIN Condensed"'>3000</GemText></div>
          <div style={{position: 'absolute', left: 96, top: 506, ...WIDE, fontSize: 52, ...advStyle(t, b + 0.3, 140)}}>块钱的预算</div>
          <div style={advStyle(t, b + 0.7, 180, true)}><Pad x={640} y={300} w={280} p={tw(t, b + 0.7, 0.6)} /></div>
          <div style={{position: 'absolute', left: 92, top: 640, ...BIG, fontSize: 90, ...advStyle(t, g - 0.1, 140)}}>主要<span className="gemt">打游戏</span>的</div>
        </>
      );
    }}
  </Gate>
);

// G07 16.96–18.6：现在就冲 / 别等了（人 PUNCH）
const S07: React.FC = () => (
  <Gate id="冲" IN={16.96} OUT={18.6}>
    {(t) => {
      const c = W('冲', 16.9), b = W('别等了', 17.5);
      return (
        <>
          <div style={{position: 'absolute', left: 96, top: 150, ...WIDE, fontSize: 68, ...advStyle(t, 16.98, 140)}}>现在就</div>
          <div style={{position: 'absolute', left: 70, top: 236, ...snapStyle(t, c - 0.04, '50% 50%')}}><GemText size={380}>冲</GemText></div>
          <div style={{opacity: tw(t, c, 0.1)}}><Mono x={500} y={280} size={20}>GO · GO · GO</Mono></div>
          <div style={{position: 'absolute', left: 96, top: 690, ...BIG, fontSize: 120, ...snapStyle(t, b - 0.04, '0 50%')}}>别等了</div>
        </>
      );
    }}
  </Gate>
);

// G08 18.6–22.56：那凭什么这么说呢 / 第五代骁龙8至尊版 / 还塞了两颗D2独显芯片（人 WIN_TR）
const S08: React.FC = () => (
  <Gate id="凭什么" IN={18.6} OUT={22.56} fadeOut={false}>
    {(t) => {
      const q = W('凭什么', 18.6), c = W('第五代', 19), d = W('两颗', 20.5), x = W('独显', 21);
      return (
        <>
          <div style={advStyle(t, 18.65, 120)}><Mono x={96} y={120}>08 / WHY</Mono></div>
          <div style={{position: 'absolute', left: 92, top: 150, ...WIDE, fontSize: 64, ...advStyle(t, q - 0.1, 160)}}>凭什么<GemText size={84} font='"DIN Condensed"' style={{marginLeft: 10, verticalAlign: -6}}>?</GemText></div>
          <div style={advStyle(t, c - 0.3, 200)}><Chip x={130} y={300} s={300} label="8" sub="ELITE · GEN 5" /></div>
          <div style={{position: 'absolute', left: 480, top: 330, ...advStyle(t, c, 140)}}>
            <div style={{...WIDE, fontSize: 46}}>第五代骁龙</div>
            <div style={{...WIDE, fontSize: 58, marginTop: 10}}><span className="gems">8至尊版</span></div>
          </div>
          <Leader x1={436} y1={450} x2={476} y2={450} p={draw(t, c + 0.1, 0.3)} />
          <div style={snapStyle(t, d - 0.06)}><Chip x={470} y={590} s={150} label="D2" /></div>
          <div style={snapStyle(t, d + 0.12)}><Chip x={660} y={590} s={150} label="D2" /></div>
          <div style={{position: 'absolute', left: 470, top: 790, display: 'flex', alignItems: 'center', gap: 16, ...advStyle(t, x - 0.1, 140)}}>
            <span style={{...WIDE, fontSize: 50}}>独显芯片</span>
            <GemText size={64} font='"DIN Condensed"'>×2</GemText>
          </div>
        </>
      );
    }}
  </Gate>
);

// G09 22.56–30.52：屏幕 / 电池 / 散热（人 OFF，三格规格胶片沿对角线排成台阶）
// 一条胶卷的走片时间表：[开始, 结束, 从第几格, 到第几格]。每格讲完再走下一格（11-10 用户）
const REEL_MOVES = (): [number, number, number, number][] => {
  const b0 = W('九千', 25), v0 = W('六千三', 27.5);
  return [
    [22.5, 23.18, -1.35, 0], // 跳格转场盖住时已在走，减速停在第一格（屏幕）
    // 内容格之间空一格（11-10 用户：三个胶卷中间空一个格子，不要连在一起）→ 每次走两格
    [b0 - 0.62, b0 - 0.04, 0, 2], // 「游戏屏幕」说完 → 电池
    [v0 - 0.56, v0 + 0.03, 2, 4], // 「电池」说完 → 散热
    [30.22, 30.9, 4, 4.9], // 收尾：带着速度切到下一镜
  ];
};
const reelPos = (t: number) => {
  const M = REEL_MOVES();
  let pos = M[0][2];
  for (const [t0, t1, a, b] of M) {
    if (t < t0) break;
    const d = t1 - t0, q = Math.min(1, (t - t0) / d);
    const e = t0 === 30.22 ? q * q : t0 === 22.5 ? power2Out(q) : inOut3(q);
    pos = a + (b - a) * e;
    // 落定时片门抓一下：极小过冲再回位
    if (q >= 1 && t0 !== 30.22) pos = b + 0.016 * Math.sin(Math.PI * Math.min(1, (t - t1) / 0.2)) * (b > a ? 1 : -1);
  }
  return pos;
};

// G09 22.56–30.52：六点九寸 185Hz 游戏屏幕 / 9070mAh 电池 / 6300mm² 冷泵散热（人退场；一条胶卷逐格走片）
const S09: React.FC = () => (
  <Gate id="三格参数" IN={22.56} OUT={30.52} fadeOut={false} origin="50% 50%">
    {(t) => {
      const s1 = W('六点九寸', 22.5), s2 = W('一百八十五', 23), g1 = W('游戏屏幕', 23);
      const b1 = W('九千', 25), b2 = W('电池', 26), v1 = W('六千三', 27.5), v2 = W('冷泵', 28.5);
      const pos = reelPos(t), vel = (reelPos(t + 1 / 60) - reelPos(t - 1 / 60)) * 30;
      const cur = Math.max(0, Math.min(2, Math.round(pos / 2)));
      const land = REEL_MOVES().map((m) => m[1]);
      const LB: Record<number, string> = {0: 'SCREEN', 2: 'BATTERY', 4: 'COOLING'};
      const frame = (i: number) => {
        if (i === 0)
          return (
            <>
              <Screen x={40} y={44} w={330} t={t} on={tw(t, land[0] - 0.05, 0.3)} />
              <div style={{position: 'absolute', left: 408, top: 40, ...snapStyle(t, Math.max(s1 - 0.05, land[0]), '0 50%')}}><span style={{...NUM, fontSize: 120, color: C.ink}}>6.9<span style={{fontSize: 60}}>寸</span></span></div>
              <div style={{position: 'absolute', left: 38, top: 226, ...snapStyle(t, s2 - 0.05, '0 50%')}}><GemText size={150} font='"DIN Condensed"'>185<span style={{fontSize: 72}}>Hz</span></GemText></div>
              <div style={{position: 'absolute', left: 410, top: 286, opacity: tw(t, g1 - 0.05, 0.2), ...WIDE, fontSize: 58}}>游戏屏幕</div>
            </>
          );
        if (i === 2)
          return (
            <>
              <Battery x={44} y={46} w={540} fill={tw(t, land[1] - 0.05, b2 - land[1] + 0.35)} />
              <div style={{position: 'absolute', left: 44, top: 272, ...snapStyle(t, Math.max(b1 - 0.05, land[1]), '0 50%')}}><GemText size={132} font='"DIN Condensed"'>9070<span style={{fontSize: 64}}>mAh</span></GemText></div>
              <div style={{position: 'absolute', left: 470, top: 310, opacity: tw(t, b2 - 0.05, 0.2), ...WIDE, fontSize: 58}}>电池</div>
            </>
          );
        if (i === 4)
          return (
            <>
              <VaporChamber x={40} y={40} w={370} p={draw(t, land[2] - 0.05, 1.0)} />
              <div style={{position: 'absolute', left: 40, top: 276, ...snapStyle(t, Math.max(v1 - 0.05, land[2]), '0 50%')}}><span style={{...NUM, fontSize: 116, color: C.ink}}>6300<span style={{fontSize: 54}}>mm²</span></span></div>
              <div style={{position: 'absolute', left: 452, top: 70, ...snapStyle(t, v2 - 0.05)}}>
                <div style={{...WIDE, fontSize: 60, lineHeight: 1.2}}><span className="gems">冷泵<br />散热</span></div>
              </div>
            </>
          );
        return (
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.wide, fontSize: 84, color: 'rgba(230,235,240,.12)', whiteSpace: 'nowrap'}}>{NAME}</div>
        );
      };
      return (
        <>
          <div style={advStyle(t, 22.7, 120)}><Mono x={96} y={110}>{`09 / SPEC SHEET  ·  0${cur + 1} / 03`}</Mono></div>
          <ReelStrip cx={720} cy={480} fw={680} fh={420} rot={-6} pos={pos} vel={vel} first={-2} last={7}
            gateOp={tw(t, 22.95, 0.25)} label={(i) => `${NAME} ▸ ${31 + i}   ${LB[i] ?? (i < 0 ? 'LEADER' : '—')}`} frame={frame} />
        </>
      );
    }}
  </Gate>
);

// G10 30.52–33.08：这套东西卖四五千 / 我都不觉得坑（人 WIN_BR）
const S10: React.FC = () => (
  <Gate id="值不值" IN={30.52} OUT={33.08}>
    {(t) => {
      const a = W('这套', 30.5), m = W('四五千', 30.8), k = W('我都', 32);
      return (
        <>
          <div style={advStyle(t, 30.6, 120)}><Mono x={96} y={120}>10 / WORTH IT</Mono></div>
          <div style={{position: 'absolute', left: 90, top: 150, width: 300, ...advStyle(t, a - 0.1, 200, true)}}>
            <Img src={PHONE} style={{width: 300, transform: 'rotate(-6deg)', filter: 'drop-shadow(0 30px 40px #000)'}} />
          </div>
          <div style={{position: 'absolute', left: 420, top: 170, ...WIDE, fontSize: 52, ...advStyle(t, a, 140)}}>这套东西卖</div>
          <div style={{position: 'absolute', left: 412, top: 250, ...BIG, fontSize: 150, ...snapStyle(t, m - 0.06, '0 50%')}}>四五千</div>
          <Gem x={420} y={480} w={360} h={110} r={12} style={snapStyle(t, k - 0.06)}>
            <span style={{...WIDE, fontSize: 52, color: '#2a1300'}}>不觉得坑</span>
          </Gem>
        </>
      );
    }}
  </Gate>
);

// G11 33.08–35.52：但是现在只要三千不到了（人 WIN_BL）
const S11: React.FC = () => (
  <Gate id="现在三千" IN={33.08} OUT={35.52}>
    {(t) => {
      const n = W('现在', 33), s = W('三千', 33);
      return (
        <>
          <div style={advStyle(t, 33.12, 120)}><Mono x={96} y={120}>11 / NOW</Mono></div>
          <div style={{position: 'absolute', left: 92, top: 150, ...WIDE, fontSize: 60, ...advStyle(t, n - 0.1, 160)}}>现在只要</div>
          <div style={{position: 'absolute', left: 78, top: 230, ...snapStyle(t, s - 0.05, '0 50%')}}><GemText size={330} font='"DIN Condensed"'>3000</GemText></div>
          <div style={{position: 'absolute', left: 96, top: 560, ...BIG, fontSize: 130, ...advStyle(t, s + 0.35, 160)}}>不到了</div>
        </>
      );
    }}
  </Gate>
);

export const ReelDemo: React.FC = () => (
  <ReelFilm random={false} total={RL_DEMO_SECONDS} voice={staticFile('reel/demo/voice.mp3')} bgm={null} bgmVol={0.5}
    host={null} rows={ROWS} cues={splitCues(ts)} hi={HL} display={DISPLAY} shotIn={SHOT_IN} dims={DIMS} wipes={WIPES} shakes={SHAKES} sfx={SFX}>
    <S01 /><S02 /><S03 /><S04 /><S05 /><S06 /><S07 /><S08 /><S09 /><S10 /><S11 />
  </ReelFilm>
);
