import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  Backdrop, FilmStrip, SweepWipe, GateSlip, SpliceWipe, LightTable, tableOn,
  Hud, Mono, Bracket, Ruler, Leader, TimeTag, Tags, StepBadge,
  Gem, GemText, GemLine, GemChip, GemX, Tick, Stamp, NumCard,
  FilmFrame, ReelStrip, EvFrame, Hang, DryLine, Pic, Clip, Shot, NoiseFrame, Viewfinder, FigureView,
  Screen, Phone, Monitor, PhoneShot, AppWin, AppIcon, AppShot, Term, Crash, Keys, Timeline, MdPage, LineLift, Cartridge,
  Chip, Pad, Store, Battery, VaporChamber, MemberCard, Paper, Receipt, Doc, Calendar, Bubble, Envelope, RoadMap, Hurdle, DayRing,
  PriceChart, Meter, Dots, Probe,
  Dev, DevImg, Loupe, PenCircle, PenLine, PenTick, PenCross, PenNe, PenArrow, PenText, BlackTape, EditLine,
  BIG, WIDE, C, FONT, NAME,
  useT,
} from '../reel';

/**
 * 斜向胶卷（reel）组件预览：每件一条，1440×1080。
 *   node render.mjs --list            看 Demo-RL-* 有哪些
 *   node render.mjs Demo-RL-Battery out/x.mp4      只渲一件（改组件时用）
 *   node scripts/reel_gallery.mjs                  每件一帧的画廊图 + 总览拼图，出在 out/reel-gallery/
 * 格式固定一行一件：it('组件名', '分类', '所在文件', '一句话说明', 冻结秒, (t) => 画法)。冻结秒 = 入场动画都落定的时刻，画廊截这一帧，预览片放到它之后 1 秒。
 * 示例图在 public/reel/gallery/：shot.jpg（540×405 截图）、phone.png（473×580 透明底）、clip.mp4（480×360）。
 */
export type Item = {name: string; cat: string; file: string; desc: string; T: number; draw: (t: number) => React.ReactNode};
const it = (name: string, cat: string, file: string, desc: string, T: number, draw: (t: number) => React.ReactNode): Item => ({name, cat, file, desc, T, draw});

const SHOT = 'reel/gallery/shot.jpg';
const SW = 540, SH = 405;
const PROD = 'reel/gallery/phone.png';
const dim = () => 1;

export const ITEMS: Item[] = [
  // —— 底与转场 ——
  it('Backdrop', '底与转场', 'strip.tsx', '6 条斜胶卷背景，分景深、相邻反向滚，dim(t) 控亮度', 2, () => <Backdrop dim={dim} />),
  it('FilmStrip', '底与转场', 'strip.tsx', '单条横胶卷（齿孔 + 帧 + 边码），offset 连续变 = 滚动', 2, () => (
    <div style={{position: 'absolute', left: 0, top: 400, width: 1440, height: 260}}><FilmStrip len={1440} thick={260} offset={300} /></div>
  )),
  it('SweepWipe', '底与转场', 'strip.tsx', '转场一：大胶卷 -20° 斜扫，at = 遮挡峰值', 2.1, () => <><Backdrop dim={dim} /><SweepWipe at={2.2} /></>),
  it('GateSlip', '底与转场', 'strip.tsx', '转场二：片门跳格，黑帧线从下往上扫', 2, () => <><Backdrop dim={dim} /><GateSlip at={2} /></>),
  it('SpliceWipe', '底与转场', 'cards/parts5.tsx', '转场三：剪接，两段片头对角合上、贴接片胶带', 2, (t) => <><Backdrop dim={dim} /><SpliceWipe at={2} t={t} /></>),
  it('LightTable', '底与转场', 'cards/parts5.tsx', '发光看片台底板（tableOn 通电闪两下）', 2, (t) => <LightTable on={tableOn(t, 0.5)} />),

  // —— HUD 细线 ——
  it('Hud', 'HUD 细线', 'kit.tsx', '四角对位框 + 卷号时码 + 刻度尺；chapter 章节行、noTR 让出右上', 12, () => <Hud shotNo={() => 'SC 04'} fps={30} total={30} chapter={() => [0, '02', '先把工具装好']} />),
  it('Mono', 'HUD 细线', 'kit.tsx', '等宽小字（卷号、编号、角标）', 2, () => <><Mono x={420} y={480} size={28}>09 / SPEC SHEET · 01 / 03</Mono><Mono x={420} y={540} size={20} color={C.sv2}>REEL 07 · SC 12 · 00:00:31:12</Mono></>),
  it('Bracket', 'HUD 细线', 'kit.tsx', '对位角（四个拼成取景框）', 2, () => <>
    <Bracket x={520} y={340} h="left" v="top" L={60} /><Bracket x={860} y={340} h="right" v="top" L={60} />
    <Bracket x={520} y={680} h="left" v="bottom" L={60} /><Bracket x={860} y={680} h="right" v="bottom" L={60} />
  </>),
  it('Ruler', 'HUD 细线', 'kit.tsx', '刻度尺 + 金属底线，p 画出进度', 2, () => <Ruler x={320} y={520} w={800} n={40} p={0.8} />),
  it('Leader', 'HUD 细线', 'kit.tsx', '引线标注：起点琥珀点，竖下再横出', 2, () => <><Leader x1={520} y1={360} x2={980} y2={640} /><Mono x={990} y={626} size={24} color={C.ink}>均热板 5000mm²</Mono></>),
  it('TimeTag', 'HUD 细线', 'cards/parts5.tsx', '时间 / 来源小标签（金属菱形点）', 2, () => <TimeTag x={520} y={510} text="2026.11.14 · 官方公告" size={30} />),
  it('Tags', 'HUD 细线', 'cards/parts4.tsx', '章节标签行：正在讲的亮、讲过的压暗', 2, () => <Tags x={220} y={500} items={['写周报', '回邮件', '做表格', '查资料', '改简历']} cur={2} done={2} />),
  it('StepBadge', 'HUD 细线', 'cards/parts6.tsx', '右上步进牌：5 孔齿孔带，当前孔亮、走过打勾', 2, (t) => (
    <div style={{position: 'absolute', left: 575, top: 470, width: 290, height: 96, transform: 'scale(1.6)', transformOrigin: '50% 50%'}}>
      <StepBadge t={t} states={[{at: 0, no: '03', name: '跟它交代', cur: 2, done: 2}]} pulls={[]} />
    </div>
  )),

  // —— 金属强调件 ——
  it('Gem', '金属强调件', 'kit.tsx', '银白金属块面（标签牌、电量格、底条）', 2, () => <Gem x={470} y={460} w={500} h={140} r={14}><span style={{...WIDE, fontSize: 60, color: '#15171b'}}>到手价</span></Gem>),
  it('GemText', '金属强调件', 'kit.tsx', '银白金属大字（数字、关键词）', 2, () => <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center'}}><GemText size={260}>2999</GemText></div>),
  it('GemLine', '金属强调件', 'kit.tsx', '两端暗中间亮的银线，p 画出进度', 2, () => <><GemLine x={270} y={480} w={900} h={6} /><GemLine x={270} y={560} w={900} h={3} p={0.6} /></>),
  it('GemChip', '金属强调件', 'kit.tsx', '小金属菱形指示灯（行首点缀）', 2, () => <div style={{position: 'absolute', left: 520, top: 500, ...WIDE, fontSize: 44}}><GemChip size={22} />金属指示灯</div>),
  it('GemX', '金属强调件', 'cards/parts.tsx', '金属叉（否定、划掉）', 2, () => <GemX cx={720} cy={540} L={320} th={44} />),
  it('Tick', '金属强调件', 'cards/parts2.tsx', '金属圆 + 勾', 2, () => <Tick x={660} y={480} s={120} />),
  it('Stamp', '金属强调件', 'cards/parts4.tsx', '斜盖印章（双框）', 2, () => <Stamp x={560} y={460} text="违规" size={110} />),
  it('NumCard', '金属强调件', 'cards/parts4.tsx', '编号卡 01/02/03：正在讲的亮；stack 竖排窄卡', 2, () => <>
    <NumCard x={170} y={480} no="01" name="写周报" on={0} /><NumCard x={570} y={480} no="02" name="回邮件" on={1} /><NumCard x={970} y={480} no="03" name="做表格" on={0} />
  </>),

  // —— 胶片片框 ——
  it('FilmFrame', '胶片片框', 'cards/parts.tsx', '单格胶片：上下齿孔带、两端渐隐，children 画在片框里', 2, () => (
    <FilmFrame x={370} y={300} w={700} h={420} rot={-4} edge={`${NAME} ▸ 31`}><div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BIG, fontSize: 120}}>片框</div></FilmFrame>
  )),
  it('ReelStrip', '胶片片框', 'cards/parts.tsx', '逐格走片的长胶卷：pos 对准片门的格号，内容格间空一格', 2, () => (
    <ReelStrip cx={720} cy={540} fw={620} fh={380} rot={-6} pos={1} vel={0} first={-2} last={5} gateOp={1}
      label={(i) => `${NAME} ▸ ${31 + i}`} frame={(i) => <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BIG, fontSize: 110, color: i === 1 ? C.ink : 'rgba(230,235,240,.2)'}}>{i % 2 ? `格 ${i}` : ''}</div>} />
  )),
  it('EvFrame', '胶片片框', 'cards/parts5.tsx', '真实截图冲成的底片（橙褐透光片基 + 齿孔）', 2, () => (
    <EvFrame x={420} y={300} w={600} h={450} edge="EV ▸ 01"><DevImg src={SHOT} w={600} srcW={SW} srcH={SH} p={1} /></EvFrame>
  )),
  it('Hang', '胶片片框', 'cards/parts5.tsx', '晾片绳上夹着的一格（配 DryLine 绳子），悬着轻晃', 2, (t) => <>
    <DryLine x1={120} x2={1320} y={300} sag={40} />
    <Hang x={560} y={318} w={320} h={400} t={t} at={0.5}><Pic src={SHOT} x={0} y={0} w={320} h={400} /></Hang>
  </>),
  it('Pic', '胶片片框', 'cards/parts2.tsx', '图片片框：银灰细边 + 角标，k 慢推', 2, () => <Pic src={SHOT} x={360} y={270} w={720} h={540} label="SRC · 官网截图" />),
  it('Clip', '胶片片框', 'cards/parts2.tsx', '视频片段片框（at 起播）', 2, () => <Clip src="reel/gallery/clip.mp4" at={0} x={360} y={270} w={720} h={540} label="REC · 录屏" />),
  it('Shot', '胶片片框', 'cards/parts3.tsx', '截图片框，blur 糊掉具体内容', 2, () => <><Shot src={SHOT} x={150} y={330} w={540} h={405} label="原图" /><Shot src={SHOT} x={750} y={330} w={540} h={405} blur={8} label="blur=8" /></>),
  it('NoiseFrame', '胶片片框', 'cards/parts2.tsx', '画面 + 噪点，n 0~1 噪点量（出图质量差）', 2, () => <NoiseFrame id="g1" x={360} y={270} w={720} h={540} n={0.7} label="NOISE 0.7"><Pic src={SHOT} x={0} y={0} w={720} h={540} /></NoiseFrame>),
  it('Viewfinder', '胶片片框', 'cards/parts3.tsx', '取景器：四角 + 十字 + REC', 2, () => <Viewfinder x={360} y={270} w={720} h={540}><Pic src={SHOT} x={0} y={0} w={720} h={540} /></Viewfinder>),
  it('FigureView', '胶片片框', 'cards/parts2.tsx', '人物线稿取景框：z 0 脸部特写 → 1 全身', 2, () => <><FigureView x={240} y={260} w={420} h={560} z={0} label="z=0" /><FigureView x={780} y={260} w={420} h={560} z={1} shoe={1} label="z=1" /></>),

  // —— 设备与界面 ——
  it('Screen', '设备与界面', 'cards/parts.tsx', '屏幕线稿，on 亮屏', 2, (t) => <Screen x={420} y={260} w={600} t={t} on={1} />),
  it('Phone', '设备与界面', 'cards/parts3.tsx', '竖放手机线稿，children 画在屏里', 2, () => <Phone x={590} y={190} w={260} label="iPhone"><Pic src={SHOT} x={0} y={0} w={260} h={560} /></Phone>),
  it('Monitor', '设备与界面', 'cards/parts3.tsx', '显示器线稿（金属边框 + 底座）', 2, () => <Monitor x={320} y={220} w={800}><Pic src={SHOT} x={0} y={0} w={800} h={450} /></Monitor>),
  it('PhoneShot', '设备与界面', 'cards/parts2.tsx', '手机壳里放长截图，p 慢慢上滚', 2, () => <PhoneShot src={SHOT} x={590} y={190} w={260} h={560} imgH={900} p={0.4} />),
  it('AppWin', '设备与界面', 'cards/parts3.tsx', '软件窗线稿：标题栏 + 面板格，lit 点亮几个', 2, () => <AppWin x={300} y={260} w={840} h={520} name="剪映专业版" lit={3} />),
  it('AppIcon', '设备与界面', 'cards/parts3.tsx', '真实软件图标（圆角 + 底色）', 2, () => <AppIcon src={PROD} x={620} y={440} s={200} r={44} bg="#1c1f24" />),
  it('AppShot', '设备与界面', 'cards/parts3.tsx', '真实软件截图窗：图标 + 名字，rects 高亮几块', 2, () => <AppShot x={300} y={250} w={840} h={560} src={SHOT} icon={PROD} name="某软件" lit={1} rects={[[0.1, 0.2, 0.5, 0.45]]} />),
  it('Term', '设备与界面', 'cards/parts2.tsx', '终端窗：逐字打出的等宽行', 2, () => <Term x={300} y={300} w={840} h={420} title="zsh — claude" lines={[{s: '$ claude "剪掉气口"', p: 1}, {s: '✓ 删掉 23 处停顿', p: 1, c: C.ink}, {s: '✓ 导出 rough.mp4', p: 0.6}]} />),
  it('Crash', '设备与界面', 'cards/parts3.tsx', '崩溃弹窗：⚠ + 标题 + 按钮', 2, () => <Crash x={470} y={380} w={500} title="程序无响应" />),
  it('Keys', '设备与界面', 'cards/parts3.tsx', '键帽阵，on 点亮哪几个键', 2, () => <Keys x={380} y={420} k={110} rows={[['⌘', 'C', 'V'], ['⇧', 'B', 'K']]} on={['⌘', 'B']} />),
  it('Timeline', '设备与界面', 'cards/parts3.tsx', '剪辑时间线：标尺 + 轨 + 片段 + 播放头', 2, () => <Timeline x={170} y={340} w={1100} clips={[{track: 0, a: 0.02, b: 0.4, gem: true, label: '口播'}, {track: 0, a: 0.42, b: 0.9}, {track: 1, a: 0.1, b: 0.3, label: 'B-roll'}, {track: 2, a: 0, b: 0.95, label: 'BGM'}]} p={1} ph={0.45} title="TIMELINE" />),
  it('MdPage', '设备与界面', 'cards/parts4.tsx', '真实文档页：h1/h2/列表/表格，hl 高亮一块', 2, () => <MdPage x={320} y={200} w={800} h={680} file="周报.md" blocks={[{k: 'h1', s: '本周工作'}, {k: 'li', s: '完成剪辑工作台 v1.5'}, {k: 'li', s: '交付三期口播'}, {k: 'h2', s: '数据'}, {k: 'table', head: ['期', '时长'], rows: [['AI剪视频', '117s'], ['三个人的活', '118s']], w: [300, 200]}]} hl={[{i: 1, p: 1}]} />),
  it('LineLift', '设备与界面', 'cards/parts6.tsx', '录屏行抽出放大：从原位抬起，两端渐隐', 2, () => <><Shot src={SHOT} x={200} y={300} w={540} h={405} /><LineLift src={SHOT} sw={SW} sh={SH} from={{x: 200, y: 400, w: 540}} to={{x: 560, y: 520, w: 800}} p={1} /></>),
  it('Cartridge', '设备与界面', 'cards/parts6.tsx', '技能卡匣：顶上金手指触点（lit 点亮），正面标签窗', 2, () => <Cartridge x={560} y={300} w={320} h={420} label="剪辑 Skill" lit={[0, 1, 2]} />),

  // —— 物件 ——
  it('Chip', '物件', 'cards/parts.tsx', '芯片（四边引脚）', 2, () => <Chip x={570} y={390} s={300} label="骁龙" sub="8 Gen 5" />),
  it('Pad', '物件', 'cards/parts.tsx', '游戏手柄线稿，p 画出', 2, () => <Pad x={420} y={300} w={600} p={1} />),
  it('Store', '物件', 'cards/parts.tsx', '店铺门头线稿 + 招牌字', 2, () => <Store x={420} y={260} w={600} p={1} sign="官方旗舰店" />),
  it('Battery', '物件', 'cards/parts.tsx', '电池：fill 0~1 液面（金属格）', 2, () => <Battery x={470} y={420} w={500} fill={0.72} />),
  it('VaporChamber', '物件', 'cards/parts.tsx', '均热板（散热）', 2, () => <VaporChamber x={420} y={330} w={600} p={1} />),
  it('MemberCard', '物件', 'cards/parts2.tsx', '会员卡（线稿卡 / gem 金属卡）', 2, () => <><MemberCard x={280} y={430} name="基础版" sub="¥69 / 月" /><MemberCard x={780} y={430} name="高级版" sub="¥199 / 月" gem /></>),
  it('Paper', '物件', 'cards/parts2.tsx', '纸条 / 提示词单（逐行打字）', 2, () => <Paper x={420} y={250} w={600} h={560} title="提示词" rot={-3} lines={[{s: '一只橘猫', p: 1}, {s: '坐在窗台上', p: 1}, {s: '胶片质感', p: 1, gem: true}]} />),
  it('Receipt', '物件', 'cards/parts2.tsx', '小票（锯齿底边，行自己画）', 2, () => <Receipt x={560} y={220} w={320} h={600} title="RECEIPT"><div style={{position: 'absolute', left: 30, top: 120, ...WIDE, fontSize: 30, color: C.ink}}>会员 × 1<br />¥199</div></Receipt>),
  it('Doc', '物件', 'cards/parts2.tsx', '文档：折角 + 金属书签 + 画出的行', 2, () => <Doc x={520} y={260} w={400} h={540} title="方案.docx" p={1} />),
  it('Calendar', '物件', 'cards/parts2.tsx', '日历：金属日标走一个月，p 进度', 2, () => <Calendar x={420} y={260} w={600} p={0.6} head="2026 · 11" />),
  it('Bubble', '物件', 'cards/parts2.tsx', '对话气泡（左 / 右，gem 金属）', 2, () => <><Bubble x={240} y={360} w={560} h={130}>帮我剪掉气口</Bubble><Bubble x={640} y={560} w={560} h={130} side="right" gem>好的，删掉 23 处</Bubble></>),
  it('Envelope', '物件', 'cards/parts5.tsx', '信封（p 打开）', 2, () => <Envelope x={520} y={400} w={400} p={1} />),
  it('RoadMap', '物件', 'cards/parts4.tsx', '路书：线稿街区 + 金属路线 + 地图钉落下', 2, () => <RoadMap x={270} y={220} w={900} h={640} p={1} n={4} />),
  it('Hurdle', '物件', 'cards/parts3.tsx', '一道坎：竖栏，down 0~1 放倒', 2, () => <><Hurdle x={300} y={360} w={340} h={320} label="门槛" down={0} /><Hurdle x={800} y={360} w={340} h={320} label="门槛" down={1} /></>),
  it('DayRing', '物件', 'cards/parts3.tsx', '24 小时钟环，fill 点亮几格，中心放字', 2, () => <DayRing cx={720} cy={540} r={260} fill={0.33}><span style={{...BIG, fontSize: 110}}>8h</span></DayRing>),

  // —— 数据 ——
  it('PriceChart', '数据', 'cards/parts.tsx', '价格走势线（只放口播里的价格点）', 2, () => <PriceChart x={220} y={260} w={1000} h={560} p={1} vals={[3499, 3299, 2999]} labels={['首发', '双十一', '现在']} />),
  it('Meter', '数据', 'cards/parts3.tsx', '及格线表：横条刻度 + 及格线 + 填充到 v', 2, () => <Meter x={270} y={500} w={900} v={0.72} line={0.6} label="出片率" />),
  it('Dots', '数据', 'cards/parts5.tsx', '点阵（人数比例），lit 点亮几个', 2, () => <Dots x={420} y={300} cols={20} n={200} lit={46} cell={30} />),
  it('Probe', '数据', 'cards/parts5.tsx', '探针 / 调查进度条（at 起走，停在 stop）', 2, (t) => <Probe x={420} y={500} w={600} t={t} at={0.5} label="董事会 · 独立调查" />),

  // —— 查证标注 ——
  it('DevImg', '查证标注', 'cards/parts5.tsx', '显影：负片 → 正片，p 停半路 = 还没显出来', 2, () => <>
    <div style={{position: 'absolute', left: 150, top: 330}}><DevImg src={SHOT} w={540} srcW={SW} srcH={SH} p={0.45} /></div>
    <div style={{position: 'absolute', left: 750, top: 330}}><DevImg src={SHOT} w={540} srcW={SW} srcH={SH} p={1} /></div>
  </>),
  it('Dev', '查证标注', 'cards/parts5.tsx', '显影包裹任意内容（latent / filter / dark）', 2, () => <div style={{position: 'absolute', left: 420, top: 340}}><Dev p={0.5} w={600} h={400}><div style={{width: 600, height: 400, background: '#ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', ...BIG, fontSize: 100, color: '#111'}}>显影中</div></Dev></div>),
  it('Loupe', '查证标注', 'cards/parts5.tsx', '看片放大镜：圈里放大同一张图', 2, () => <><Shot src={SHOT} x={450} y={340} w={540} h={405} /><Loupe src={SHOT} srcW={SW} srcH={SH} ix={450} iy={340} iw={540} cx={760} cy={480} r={150} z={2.4} /></>),
  it('PenCircle', '查证标注', 'cards/parts5.tsx', '油性笔圈', 2, () => <><span style={{position: 'absolute', left: 560, top: 490, ...WIDE, fontSize: 60}}>重点在这</span><PenCircle x={560} y={490} w={320} h={70} p={1} /></>),
  it('PenLine', '查证标注', 'cards/parts5.tsx', '油性笔划线（wave 波浪）', 2, () => <><PenLine x1={420} y1={480} x2={1020} p={1} /><PenLine x1={420} y1={600} x2={1020} p={1} wave={1} /></>),
  it('PenTick', '查证标注', 'cards/parts5.tsx', '油性笔勾', 2, () => <PenTick x={620} y={440} s={200} p={1} />),
  it('PenCross', '查证标注', 'cards/parts5.tsx', '油性笔叉', 2, () => <PenCross x={620} y={440} w={200} p={1} />),
  it('PenNe', '查证标注', 'cards/parts5.tsx', '油性笔 ≠', 2, () => <PenNe cx={720} cy={540} s={200} p={1} />),
  it('PenArrow', '查证标注', 'cards/parts5.tsx', '油性笔弧形箭头', 2, () => <PenArrow x1={420} y1={700} x2={1000} y2={380} p={1} />),
  it('PenText', '查证标注', 'cards/parts5.tsx', '手写字（李旭科毛笔行书）', 2, () => <PenText x={480} y={460} size={110} p={1}>悬而未决</PenText>),
  it('BlackTape', '查证标注', 'cards/parts5.tsx', '遮光黑胶带：不聊的东西直接贴掉', 2, (t) => <><Shot src={SHOT} x={450} y={340} w={540} h={405} /><BlackTape x={420} y={500} w={600} h={90} t={t} at={0.5} label="不聊" /></>),
  it('EditLine', '查证标注', 'cards/parts4.tsx', '改稿行：原句划掉，上方写改后的', 2, () => <EditLine x={300} y={520} segs={[{s: '帮我'}, {s: '写一篇', del: true, ins: '改成三条'}, {s: '周报'}]} size={60} p={1} q={1} />),
];

/** 画廊帧：深底 + 细网格（看得出组件的边界），底部一条标签 */
export const GalleryFrame: React.FC<{item: Item; idx: number; t: number}> = ({item, idx, t}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(201,208,216,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(201,208,216,.05) 1px, transparent 1px)', backgroundSize: '60px 60px'}} />
    {item.draw(t)}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: 'linear-gradient(transparent, rgba(0,0,0,.92) 40%)'}} />
    <div style={{position: 'absolute', left: 40, bottom: 30, display: 'flex', alignItems: 'baseline', gap: 22, whiteSpace: 'nowrap'}}>
      <span style={{fontFamily: FONT.mono, fontSize: 22, color: C.amber, fontWeight: 700}}>{String(idx + 1).padStart(2, '0')}</span>
      <span style={{fontFamily: FONT.mono, fontSize: 40, color: C.ink, fontWeight: 700}}>{item.name}</span>
      <span style={{fontFamily: FONT.zh, fontSize: 26, color: C.sv2}}>{item.cat} · {item.file}</span>
    </div>
  </AbsoluteFill>
);

/** 每件一条预览合成 */
export const RL_DEMOS = ITEMS.map((item, i) => {
  const Comp: React.FC = () => <GalleryFrame item={item} idx={i} t={useT()} />;
  return {id: `Demo-RL-${item.name}`, comp: Comp, sec: item.T + 1};
});

/** 画廊：第 i 帧 = 第 i 件，冻结在它的冻结秒 */
const Inner: React.FC<{i: number}> = ({i}) => <GalleryFrame item={ITEMS[i]} idx={i} t={useT()} />;
export const ReelGallery: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const i = Math.min(f, ITEMS.length - 1);
  return (
    <Freeze frame={Math.round(ITEMS[i].T * fps)}>
      <Inner i={i} />
    </Freeze>
  );
};
export const RL_COUNT = ITEMS.length;

