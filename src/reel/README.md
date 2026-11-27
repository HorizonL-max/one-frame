# 斜向胶卷（reel）

![预览](preview.webp)

深色石墨底，背景是 6 条斜着滚动的灰胶卷，帧里印账号名。信息用银白金属强调件和轻科技细线来画，人缩在角落的「片窗」里，或者干脆退场。

- 来源：自己做的模板「风格G 斜向胶卷」（原工程在 `~/VideoProjects/_kit/风格G/`），2026-11-26 整套收进 kit。来源与许可见 [NOTICE.md](NOTICE.md)。**以后新零件只加在这里，原工程不再更新。**
- 画布：只做 4:3（1440×1080），版面坐标按这个尺寸写死。
- 组件预览：`node render.mjs --list` 里 `Demo-RL-*` 开头的合成，共 77 条；一张图看全部见下面的[组件总览](#组件总览)。
- 验证片：`Replica-ReelDemo`（原模板的 35 秒样片，用 kit 里的组件重拼）。它也是「一条片子怎么写」的例子，见 `src/replica/reel/Demo.tsx`。

**适合**：数码讲解、价格、参数、观点类口播；想要深色、有质感、不吵，人又不想占满屏的片子。

**不适合**：需要大量真实网页证据的；两台机器逐项对比的；情绪特别炸的。

## 和另外两套不一样的地方

| | lilac | keynote | reel |
|---|---|---|---|
| 底 | 白底近黑底交替 | 纯白画布 | 石墨黑 + 滚动胶卷，全片不换底 |
| 镜头 | 每镜一张立体镜头卡 | 白底平铺悬浮卡 | 信息直接摆在胶卷背景上，`Gate` 按秒开关 |
| 人像 | 3:4 卡，左右交替 | 右侧窄竖卡，全片不动 | 右下片窗为主，换位很少；不出镜就整个滑出画面 |
| 入场 | 卡片弹入 | 卡片弹入 | 沿胶卷 -20° 方向滑进来（`advStyle`），数字和金属牌定格砸入（`snapStyle`） |
| 换章 | 章节卡滑走 | 左上角章节标 | 胶卷转场三式：斜扫 / 跳格 / 剪接 |
| 卡点 | 卡到第几句 | 卡到词 | 卡到词（`W('二九六八', 3)`） |
| 字幕 | 底部黑色胶囊 | 底部白卡 | 底部白字，无底板，重点词银色下划线 |

「画面不靠文字」在这套里同样成立：画面上只出现口播里说过的数和词，其余用物件（电池、芯片、小票、走势线）来画。

## 文件

```
brand.ts      品牌：账号名、胶卷里的大字、卷号、字体文件夹
theme.ts      配色、字体、强调件 CSS（.gem / .gemt / .gems / .gemline）
lib.tsx       时间与缓动（tw / lerp / power2Out…）、vis、demote、线稿图标 Icon + IC
kit.tsx       动作（adv / snap / draw / roll / shakeAt）、金属强调件、细线件、HUD
stage.tsx     Gate 场景门控（同时是剪辑工作台里的一张卡）
strip.tsx     FilmStrip 单条胶卷、Backdrop 背景、SweepWipe / GateSlip 两种转场
host.tsx      人物片窗 Host 和五种形态
subs.tsx      字幕 Subs、拆句 splitCues
film.tsx      片子骨架 ReelFilm，dimOf / shotNoOf / charsToWords
cards/        零件，按做出来的批次放在 parts.tsx ～ parts6.tsx
index.ts      汇总入口，场景里统一 import {…} from '../../reel'
gallery.jpg   组件总览图
NOTICE.md     来源与许可
```

## 换成自己的品牌（先做这一步）

只改 `brand.ts`：

| 字段 | 管什么 |
|---|---|
| `name` | 账号名。背景胶卷的帧里、片边码、HUD 左上、人物片窗角标、跳格转场上都印它 |
| `mark` | 胶卷里隔几格印的一个大字 |
| `reel` | HUD 左上的卷号 |
| `fontDir` | 字体文件夹（见下面「字体」） |

## 画面系统

- **颜色**（`theme.ts` 的 `C`）：底 `#07080a`，片基 `#0a0b0d`，白字 `#f2f4f6`，银灰细线 `#c9d0d8`（另有 .55 和 .3 两档）。琥珀 `#ffb02e` 只做细线点缀（章节号、对位角、走势线、游标），不做大面积、不做字。不用亮蓝、霓虹、满屏发光。
- **强调件一律银白金属**，四个 CSS 类：
  - `.gem` 块面：拉丝银渐变 + 白色内描边，不发光。块里的字和图标用深色。
  - `.gemt` 大字：银白竖向渐变 + 一道 2px 黑投影。
  - `.gems` 字幕和正文里的重点词：纯白 + 银色下划线，一句最多一个。
  - `.gemline` 银线：两端暗中间亮。
- **字体**：`FONT.zh` 汉仪旗黑（标签）、`FONT.wide` 旗黑宽体（字幕、中号字）、`FONT.big` 字魂正酷超级黑（巨字）、`FONT.num` DIN Condensed（数字，macOS 系统自带）、`FONT.mono` Menlo（卷号、时码）；手写件用李旭科行书。样式常量 `BIG / WIDE / NUM` 直接展开用。
  - 这几款中文字体是商用或个人授权字体，**不进仓库**。本机装了就直接用本机的；没装时读 `public/{fontDir}/` 下的同名文件（本机这份已经放好）。换电脑要自己装字体或把这个文件夹拷过去，否则退回苹方，版面会变。
- **版面**：人在右下片窗时，信息放左边和上边（x 84–820）；人在左下时信息放右边（x 620–1380）。片窗外的角标和对位角也算人物区，别压上去。字幕在 y 972。

## 背景胶卷（`Backdrop`）

- 默认 6 条，角度各不相同（24° / -38° / 10° / -6° / -22° / 34°），相邻两条反向滚；远的细、虚、慢，近的粗、快。
- 亮度跟镜头走：`ReelFilm` 的 `dims={[[镜头起点, 亮度], …]}`。人物镜 0.8–1，信息密的镜 0.42–0.6。**只能更暗，不要更亮**，胶卷不能抢信息。
- 可调：`layers`（换一组胶卷，条数、角度、粗细、虚化、速度都能改，默认值是 `BACKDROP_LAYERS`）、`speed`（整体速度倍数）、`vignette`（四周压暗）。经 `ReelFilm` 的 `backdrop={{…}}` 传进去。
- 胶卷不用一直露着，镜头里的大件（看片台、整屏片框）可以盖住它。

## 人物片窗（`Host`）

人永远不满屏。全片一条连续的人像视频，不用抠像。

| 形态 | 样子 | 什么时候用 |
|---|---|---|
| `WIN_BR` | 右下片窗 492×369，顶上一排齿孔，下面「CAM A · LIVE」角标和琥珀对位角 | 默认，一条片子大部分时间在这 |
| `WIN_BL` / `WIN_TR` | 左下片窗 / 右上小片窗 | 信息必须占右下时偶尔用，能不用就不用 |
| `REEL` | 人在一格斜 -5° 的胶片里，左下角，两侧露出相邻空格 | 一条片子一次，配合转场硬切进来 |
| `PUNCH` | 右下窗原地不动，只在窗里推近 | 情绪最高的一句 |
| `OFF(形态)` | 片窗顺胶卷方向滑出画面 | 信息密的段落人退场，单次别超过 10 秒 |

- 写法：`rows={[[0, WIN_BR], [6, OFF(WIN_BR)], [8.96, REEL, 'cut'], …]}`，每行是 [秒, 形态]，默认 0.35 秒形变；`'cut'` 硬切只在转场盖住的那一刻用。
- **换位要少**：35 秒的样片只换 5 次。不出镜的段直接 `OFF`，不要换到另一个角落。
- 每期量一次 `hostFace`（人脸中心，源片像素坐标）；源片不是 2560×1440 时给 `hostSize`，并按比例改 `hostSpan`（默认 1240，是窗里露出的源画面宽，越小越近）。
- `host={null}` 画占位的像素小人，先看版式；`host={false}` 不出镜。

## 动作（`kit.tsx` / `lib.tsx`）

时间都是绝对秒，画法是 `(t) => …`：`Gate` 把当前秒 `t` 传进来，每个元素自己算进度。

| 函数 | 作用 | 规矩 |
|---|---|---|
| `advStyle(t, at, dist, back)` | 进片：沿胶卷 -20° 方向滑入，0.3 秒落定；`back` 从右上来 | 这套风格的基本入场，不要用缩放淡入代替 |
| `snapStyle(t, at, origin)` | 定格砸入：1.16 → 0.985 → 1 | 只给数字、金属牌、叉 |
| `draw(t, at, dur)` | 线画出 0 → 1 | 尺、折线、热管、引线 |
| `roll(t, at, a, b, dur)` | 数字滚动 | |
| `tw(t, t0, d, ease)` | 通用进度，配 `power1Out…power3Out / inOut3 / backOut()` | |
| `vis` / `demote` / `withOp` | 三段式可见度 / 讲完压暗留守 / 入场样式再乘透明度 | |
| `shakeAt` | 整屏震 | 交给 `ReelFilm` 的 `shakes`，全片不超过 3 处 |

落定即静：动作 0.35 秒内做完，之后不再动。画面的「活」由背景胶卷滚动和 `Gate` 的极缓推（1 → 1.03）负责。

## 组件总览

![组件总览](gallery.jpg)

重出这张图（约 1 分钟）：`node scripts/reel_gallery.mjs`，单张在 `out/reel-gallery/<组件名>.jpg`；再把 `总览.jpg` 缩一份盖掉这里的 `gallery.jpg`。

每件的预览合成是 `Demo-RL-<组件名>`，画法就是 `src/demos/reel.tsx` 里对应那一行，可以直接抄。

### 底与转场

| 组件 | 文件 | 用在哪 |
|---|---|---|
| `Backdrop` | `strip.tsx` | 6 条斜胶卷背景，分景深、相邻反向滚，dim(t) 控亮度 |
| `FilmStrip` | `strip.tsx` | 单条横胶卷（齿孔 + 帧 + 边码），offset 连续变 = 滚动 |
| `SweepWipe` | `strip.tsx` | 转场一：大胶卷 -20° 斜扫，at = 遮挡峰值 |
| `GateSlip` | `strip.tsx` | 转场二：片门跳格，黑帧线从下往上扫 |
| `SpliceWipe` | `cards/parts5.tsx` | 转场三：剪接，两段片头对角合上、贴接片胶带 |
| `LightTable` | `cards/parts5.tsx` | 发光看片台底板（tableOn 通电闪两下） |

### HUD 细线

| 组件 | 文件 | 用在哪 |
|---|---|---|
| `Hud` | `kit.tsx` | 四角对位框 + 卷号时码 + 刻度尺；chapter 章节行、noTR 让出右上 |
| `Mono` | `kit.tsx` | 等宽小字（卷号、编号、角标） |
| `Bracket` | `kit.tsx` | 对位角（四个拼成取景框） |
| `Ruler` | `kit.tsx` | 刻度尺 + 金属底线，p 画出进度 |
| `Leader` | `kit.tsx` | 引线标注：起点琥珀点，竖下再横出 |
| `TimeTag` | `cards/parts5.tsx` | 时间 / 来源小标签（金属菱形点） |
| `Tags` | `cards/parts4.tsx` | 章节标签行：正在讲的亮、讲过的压暗 |
| `StepBadge` | `cards/parts6.tsx` | 右上步进牌：5 孔齿孔带，当前孔亮、走过打勾 |

### 金属强调件

| 组件 | 文件 | 用在哪 |
|---|---|---|
| `Gem` | `kit.tsx` | 银白金属块面（标签牌、电量格、底条） |
| `GemText` | `kit.tsx` | 银白金属大字（数字、关键词） |
| `GemLine` | `kit.tsx` | 两端暗中间亮的银线，p 画出进度 |
| `GemChip` | `kit.tsx` | 小金属菱形指示灯（行首点缀） |
| `GemX` | `cards/parts.tsx` | 金属叉（否定、划掉） |
| `Tick` | `cards/parts2.tsx` | 金属圆 + 勾 |
| `Stamp` | `cards/parts4.tsx` | 斜盖印章（双框） |
| `NumCard` | `cards/parts4.tsx` | 编号卡 01/02/03：正在讲的亮；stack 竖排窄卡 |

### 胶片片框

| 组件 | 文件 | 用在哪 |
|---|---|---|
| `FilmFrame` | `cards/parts.tsx` | 单格胶片：上下齿孔带、两端渐隐，children 画在片框里 |
| `ReelStrip` | `cards/parts.tsx` | 逐格走片的长胶卷：pos 对准片门的格号，内容格间空一格 |
| `EvFrame` | `cards/parts5.tsx` | 真实截图冲成的底片（橙褐透光片基 + 齿孔） |
| `Hang` | `cards/parts5.tsx` | 晾片绳上夹着的一格（配 DryLine 绳子），悬着轻晃 |
| `Pic` | `cards/parts2.tsx` | 图片片框：银灰细边 + 角标，k 慢推 |
| `Clip` | `cards/parts2.tsx` | 视频片段片框（at 起播） |
| `Shot` | `cards/parts3.tsx` | 截图片框，blur 糊掉具体内容 |
| `NoiseFrame` | `cards/parts2.tsx` | 画面 + 噪点，n 0~1 噪点量（出图质量差） |
| `Viewfinder` | `cards/parts3.tsx` | 取景器：四角 + 十字 + REC |
| `FigureView` | `cards/parts2.tsx` | 人物线稿取景框：z 0 脸部特写 → 1 全身 |

### 设备与界面

| 组件 | 文件 | 用在哪 |
|---|---|---|
| `Screen` | `cards/parts.tsx` | 屏幕线稿，on 亮屏 |
| `Phone` | `cards/parts3.tsx` | 竖放手机线稿，children 画在屏里 |
| `Monitor` | `cards/parts3.tsx` | 显示器线稿（金属边框 + 底座） |
| `PhoneShot` | `cards/parts2.tsx` | 手机壳里放长截图，p 慢慢上滚 |
| `AppWin` | `cards/parts3.tsx` | 软件窗线稿：标题栏 + 面板格，lit 点亮几个 |
| `AppIcon` | `cards/parts3.tsx` | 真实软件图标（圆角 + 底色） |
| `AppShot` | `cards/parts3.tsx` | 真实软件截图窗：图标 + 名字，rects 高亮几块 |
| `Term` | `cards/parts2.tsx` | 终端窗：逐字打出的等宽行 |
| `Crash` | `cards/parts3.tsx` | 崩溃弹窗：⚠ + 标题 + 按钮 |
| `Keys` | `cards/parts3.tsx` | 键帽阵，on 点亮哪几个键 |
| `Timeline` | `cards/parts3.tsx` | 剪辑时间线：标尺 + 轨 + 片段 + 播放头 |
| `MdPage` | `cards/parts4.tsx` | 真实文档页：h1/h2/列表/表格，hl 高亮一块 |
| `LineLift` | `cards/parts6.tsx` | 录屏行抽出放大：从原位抬起，两端渐隐 |
| `Cartridge` | `cards/parts6.tsx` | 技能卡匣：顶上金手指触点（lit 点亮），正面标签窗 |

### 物件

| 组件 | 文件 | 用在哪 |
|---|---|---|
| `Chip` | `cards/parts.tsx` | 芯片（四边引脚） |
| `Pad` | `cards/parts.tsx` | 游戏手柄线稿，p 画出 |
| `Store` | `cards/parts.tsx` | 店铺门头线稿 + 招牌字 |
| `Battery` | `cards/parts.tsx` | 电池：fill 0~1 液面（金属格） |
| `VaporChamber` | `cards/parts.tsx` | 均热板（散热） |
| `MemberCard` | `cards/parts2.tsx` | 会员卡（线稿卡 / gem 金属卡） |
| `Paper` | `cards/parts2.tsx` | 纸条 / 提示词单（逐行打字） |
| `Receipt` | `cards/parts2.tsx` | 小票（锯齿底边，行自己画） |
| `Doc` | `cards/parts2.tsx` | 文档：折角 + 金属书签 + 画出的行 |
| `Calendar` | `cards/parts2.tsx` | 日历：金属日标走一个月，p 进度 |
| `Bubble` | `cards/parts2.tsx` | 对话气泡（左 / 右，gem 金属） |
| `Envelope` | `cards/parts5.tsx` | 信封（p 打开） |
| `RoadMap` | `cards/parts4.tsx` | 路书：线稿街区 + 金属路线 + 地图钉落下 |
| `Hurdle` | `cards/parts3.tsx` | 一道坎：竖栏，down 0~1 放倒 |
| `DayRing` | `cards/parts3.tsx` | 24 小时钟环，fill 点亮几格，中心放字 |

### 数据

| 组件 | 文件 | 用在哪 |
|---|---|---|
| `PriceChart` | `cards/parts.tsx` | 价格走势线（只放口播里的价格点） |
| `Meter` | `cards/parts3.tsx` | 及格线表：横条刻度 + 及格线 + 填充到 v |
| `Dots` | `cards/parts5.tsx` | 点阵（人数比例），lit 点亮几个 |
| `Probe` | `cards/parts5.tsx` | 探针 / 调查进度条（at 起走，停在 stop） |

### 查证标注

| 组件 | 文件 | 用在哪 |
|---|---|---|
| `DevImg` | `cards/parts5.tsx` | 显影：负片 → 正片，p 停半路 = 还没显出来 |
| `Dev` | `cards/parts5.tsx` | 显影包裹任意内容（latent / filter / dark） |
| `Loupe` | `cards/parts5.tsx` | 看片放大镜：圈里放大同一张图 |
| `PenCircle` | `cards/parts5.tsx` | 油性笔圈 |
| `PenLine` | `cards/parts5.tsx` | 油性笔划线（wave 波浪） |
| `PenTick` | `cards/parts5.tsx` | 油性笔勾 |
| `PenCross` | `cards/parts5.tsx` | 油性笔叉 |
| `PenNe` | `cards/parts5.tsx` | 油性笔 ≠ |
| `PenArrow` | `cards/parts5.tsx` | 油性笔弧形箭头 |
| `PenText` | `cards/parts5.tsx` | 手写字（李旭科毛笔行书） |
| `BlackTape` | `cards/parts5.tsx` | 遮光黑胶带：不聊的东西直接贴掉 |
| `EditLine` | `cards/parts4.tsx` | 改稿行：原句划掉，上方写改后的 |

画廊里没有、但也在库里的：`Gate`（场景门控）、`Host`、`Subs`、`ReelFilm`；小工具 `typed`（打字截断）、`along`（沿关键帧走位）、`setEv / markRect / markBox`（截图标记框）、`wipeCover / spliceCover`（转场遮挡度）、`liftP`、`tableOn`。

## 片子骨架（film.tsx）

```tsx
import ts from './timestamps.json';                        // scripts/timestamps_cpu.py 出的逐句对齐结果
const {W, WE} = makeWords(ts);                            // 词锚，src/core/film.tsx

<ReelFilm seed="2026-12-01 标题" total={TOTAL}
  voice={staticFile('film/f003/voice.wav')}
  host={staticFile('film/f003/host.mp4')} hostFace={[1353, 623]} rows={[[0, WIN_BR], [6, OFF(WIN_BR)], …]}
  cues={splitCues(ts)} hi={['二九六八']} display={{二九六八: '2968'}}
  shotIn={[0, 2.64, …]} dims={[[0, 1], [2.64, 0.6], …]}
  wipes={[{at: 8.96, kind: 'sweep'}]} shakes={[{t: W('冲', 16.9) - 0.04}]} sfx={[…]}>
  <Gate id="开场" IN={0} OUT={2.64}>{(t) => <>…</>}</Gate>
</ReelFilm>
```

- `Gate`：一个镜头。给了 `id` 就同时是剪辑工作台里的一张卡。被转场盖住切走的镜头写 `fadeOut={false}`。
- `under`：垫在人物片窗下面的镜头（画中画：大片框放成品图，人物片窗压在它右下角）。
- `wipes`：`sweep` 大胶卷斜扫 / `slip` 片门跳格 / `splice` 剪接贴胶带。`at` 是遮挡峰值，镜头在这一刻切。同一条片子里相邻两次不用同一式。
- `chapter`：HUD 第二行的章节字，`(t) => [换章时刻, 编号, 名字]`；右上角放了步进牌时加 `hudNoTR`。
- `cues`：`splitCues(ts)` 一句一条、去标点，一句里停顿超过 0.4 秒自动拆两条；`hi` 写口播原词，`display` 做读音到写法的映射（长词写前面）。
- 各层都包了工作台的 `<Layer>`：voice / music / sfx / bg / under / host / scenes / hud / wipes / subs / cover。接工作台时在 `src/wb.adapter.ts` 里按这些名字登记。
- 老片子的字级 `timing.json` 用 `charsToWords(timing)` 转一下就能给 `makeWords`，老场景里的 `W()` 不用改（见验证片）。

## 节奏和声音

- 物件至少比要配的那个词早 0.3 秒进片；镜尾 0.5 秒内不放新东西。
- 人物少换位（见上）；信息密的镜把背景压到 0.42–0.6。
- 整屏震全片不超过 3 处，给价格砸下、情绪最高的一个字、结论数。
- 音效用真实拟音，少而准：`public/sfx/reel/` 里 8 条（走片、停机咔哒、橡皮章、记号笔、幻灯机换片、拉杆、闷响、撕胶带），都是 Freesound CC0，来源和裁剪记在同目录的 `FREESOUND-CREDITS.md`。20 秒 6–8 处，只给有物理动作的地方配（盖、划、换片、落定），数字跳动、文字弹出不配。合成的界面提示音和科幻音效不用。
- 配乐：kit 默认曲 `bgm/sing-it-loud-2.mp3`，`bgmVol={0.5}`（比人声低约 15 dB）。换曲子要重新量响度。

## 种子随机

这套的零件目前没有接种子随机（原模板靠每期重新设计版式来避免雷同）。`Gate` 的 `id` 已经传给 `Shot`，以后给零件加 `useVary` 时可以直接用。

## 每期必核

1. `brand.ts` 是这条片子的账号。
2. `total` = 人声 / 人像的时长；`hostFace` 量过，脸在窗里偏上四成。
3. 画面上的数和词都是口播里说过的，没有自己编的（样片审片时抓到过编出来的「92 DAYS」「−34%」）。
4. 每期至少 3–5 种前几期没用过的版式或物件；新画的收进 `cards/parts6.tsx`（或新开 `parts7.tsx` 并在 `index.ts` 加一行），在 `src/demos/reel.tsx` 加一条 `it(...)`，重出总览图。
5. 抽帧看这几样：旋转的包裹 div 写了宽高（否则会转出画面）；单独放出来的一段胶片两端有渐隐；`.gem` 上没有写 `position: relative`（会盖掉绝对定位）；别写 `{opacity: x, ...advStyle()}`（后者会盖掉前者，用 `withOp`）。

## 还没搬的

- 原工程 `tools/` 里的 Python 检查脚本（版式多样性检查、静止检测、成片后检等 20 多个）没有搬，规矩写在上面，靠抽帧人工核。
- 原模板的配乐、旧的合成音效（`pk-*`）没有带过来。
- 人物层的「不出镜时字幕和 HUD 怎么让位」沿用原样，没有单独的宽版式。
