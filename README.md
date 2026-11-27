# 一帧 · 自建剪辑组件库

> **这是一个组件库，不是 skill。** 用法是 `git clone` 下来，在仓库里面开工（自己做或让智能体做）。想在任何文件夹都能叫智能体「用一帧剪」，另外装仓库里附带的薄 skill 入口 [`skills/one-frame`](skills/one-frame/SKILL.md)，它只负责找到或拉取本仓库，再按这里的说明干活。

第一次拿到这个仓库：先看 [使用说明.md](使用说明.md)（装环境、看效果、做一条自己的片子、给智能体的话）。

对标视频拆出来的动效和卡片，用 Remotion 写成组件，按风格分文件夹存放。做片时先选一套风格，再只从这套风格里挑组件拼装。

## 公开版说明

这个仓库是作者自用组件库的公开版：代码、三套风格、组件预览、开源字体（思源黑体、Poppins）和 CC0 音效都在；**商用字体、配乐、第三方背景视频、作者本人出镜的素材不在**（原因和补法见 [使用说明.md](使用说明.md)「许可」）。

许可：整体 **PolyForm Noncommercial 1.0.0**，非商业用途免费，见 [LICENSE](LICENSE)。发布会白卡等部分是在 [video-talkcraft](https://github.com/Vincentwei1021/video-talkcraft)（同为 PolyForm Noncommercial）基础上改写的，版权声明保留在 LICENSE 和各风格的 NOTICE.md 里。

## 风格目录

点预览进入这套风格的全部内容（规则、组件表、源码）。

<table>
  <tr>
    <td width="33%" valign="top">
      <a href="src/lilac/"><img src="src/lilac/preview.webp" alt="紫白卡片风预览"></a><br>
      <b><a href="src/lilac/">紫白卡片风 lilac</a></b><br>
      白底黑底交替，黑白灰加一个紫，信息装在圆角卡片里。适合讲流程、数字、前后对比的口播片。
    </td>
    <td width="33%" valign="top">
      <a href="src/keynote/"><img src="src/keynote/preview.webp" alt="发布会白卡预览"></a><br>
      <b><a href="src/keynote/">发布会白卡 keynote</a></b><br>
      纯白画布加圆角悬浮卡，一个品牌色，右侧固定人物竖卡，像素小人冒气泡。适合工具实测、横评、方案对比。只做 4:3。
    </td>
    <td width="33%" valign="top">
      <a href="src/reel/"><img src="src/reel/preview.webp" alt="斜向胶卷预览"></a><br>
      <b><a href="src/reel/">斜向胶卷 reel</a></b><br>
      石墨黑底，背景是斜着滚动的灰胶卷，银白金属强调件加轻科技细线，人缩在角落的片窗里。适合数码讲解、价格、参数、观点。只做 4:3。
    </td>
  </tr>
</table>

## 加一套新风格

每套风格是 `src/<风格名>/` 一个文件夹，做完一套放一套。一套风格要有这几样才算完成：

| 文件 | 内容 |
|---|---|
| `theme.ts` | 配色、字体、阴影 |
| 组件文件 | 这套风格的地基和组件 |
| `README.md` | 开头放预览动图，下面写规则、组件表、还没做的 |
| `preview.webp` | 预览动图：10 秒左右、宽 640、每秒 15 帧、1 MB 上下，挑最有代表性的几个组件连播 |
| 组件预览 | 每个组件一条几秒的预览合成，登记在 `src/demos/` |

然后在上面的风格目录里加一格。

预览动图的做法（先用 `batch.sh` 把几条组件预览拼成一条样片，再截几段）：

```bash
ffmpeg -ss 7.5 -t 3 -i out/样片.mp4 -ss 17 -t 3 -i out/样片.mp4 \
  -filter_complex "[0:v][1:v]concat=n=2:v=1:a=0,fps=15,scale=640:-2:flags=lanczos[v]" \
  -map "[v]" -c:v libwebp -loop 0 -q:v 55 -an src/<风格名>/preview.webp
```

各套风格共用的东西在 `src/core/`：`base.tsx`（时间与缓动、画布、种子随机）和 `film.tsx`（逐句时间表、词级锚点、镜头、配乐、音效、首帧封面）。lilac 的 `base.tsx`、`film.tsx` 把它们原样转出，老片子的引用不用改；新风格直接从 `src/core/` 引。
逐字落入、入场退场、素材位这些带 lilac 配色和字体的还留在 `src/lilac/`，等第三套风格也要用时再搬。

每套风格有自己的规矩（镜头怎么摆、人像放哪、怎么换章），写在各自的 README 里。下面「做片的几条规矩」里讲立体镜头卡、人像卡的几条是 lilac 的；发布会白卡按 `src/keynote/README.md`。

## 目录

```
render.mjs            渲染入口
batch.sh              把几条合成逐个渲染并拼成一条
package.json          Node 依赖清单（版本钉死）+ package-lock.json 锁文件
requirements.txt      Python 依赖清单
src/core/             各套风格共用：时间工具、种子随机、片子骨架、词级锚点、音效
src/lilac/            风格：紫白卡片风（说明在文件夹里的 README.md）
src/keynote/          风格：发布会白卡（说明在文件夹里的 README.md）
src/reel/             风格：斜向胶卷（说明在文件夹里的 README.md）
src/demos/demos.tsx   lilac 每个组件一条几秒的预览；keynote.tsx 是发布会白卡的（Demo-KN-*），reel.tsx 是斜向胶卷的（Demo-RL-*）
src/films/<片号>/     每条片子：Film.tsx（镜头）+ timing.ts（逐句时间表，脚本生成）
src/replica/          验证片：用组件照着对标拼一段，和原片并排比
scripts/              做片用的脚本：粗剪、生成时间表、批量静帧、组件截图、背景音乐筛鼓点
public/fonts/         字体文件
public/sfx/           音效：17 条 Freesound CC0 拟音（清单在 来源.md），用 `<Sfx>` 放
public/bgm/           背景音乐（来源和许可写在 来源.md）
public/broll/         虚化背景用的实拍素材（来源写在 来源.md）
public/film/cards/、comps/   卡片墙和组件预览用的小图
```

不在仓库里、只在本机的：

```
public/film/<片号>/   每条片子的人声、人像、封面
public/ref/           对比用的对标原片片段和截图，只用于验证，不进成片
out/                  渲染结果
work/                 每条片子的工作文件
```

所以从仓库拉下来能渲所有组件预览，但渲不了 F001、F002 和验证片（缺上面这些素材）。

## 运行环境（独立，不依赖任何技能）

- 清单在本目录：`package.json` + `package-lock.json`（Remotion 4.0.547、React 19.2.8，版本钉死）、`requirements.txt`（librosa、numpy；逐句对齐用的 sherpa-onnx 等）。
- 逐句对齐脚本 `scripts/timestamps_cpu.py` 是从 video-talkcraft 复制来的，之后在这里独立维护。它要的识别模型（767 MB）放在 `~/.cache/koubo/sherpa-onnx-fire-red-asr2-ctc-zh_en-int8-2026-02-25/`，不在任何技能文件夹里；换电脑要把这个文件夹一起拷过去。
- 库装在本机 `~/.kit-runtime`：`node_modules`（约 220 MB）和 `venv`（Python 3.12，约 500 MB）。移动盘是 exFAT，建不了软链、读小文件慢，所以库不放在盘上。
- 换电脑或环境坏了：`bash scripts/setup.sh`，按锁文件装回一模一样的版本。Chrome 无头浏览器在 `.remotion/`，字体在 `public/fonts/`，都已在本目录。
- 想换位置：设环境变量 `KIT_RUNTIME`（render.mjs、scripts/*.mjs、setup.sh 都读它）。
- 升级 Remotion：改 `package.json` 里全家的版本号（同号），删掉 `package-lock.json` 再跑 setup.sh；升级前后各渲几帧比对。
- Remotion 许可：个人或 3 人以内团队免费商用，4 人以上（含合作方人数合计）要买公司授权。

## 常用命令

```bash
node render.mjs --list                                   # 列出所有合成
node render.mjs Demo-BigStat out/demo-bigstat.mp4        # 只渲一个组件的预览
node render.mjs Demo-BigStat out/x.png --still 75        # 出一张静帧
prog -l "渲染" -- node render.mjs Replica-V3Open out/replica-v3open.mp4
```

## 片子骨架和脚本

片子骨架（`src/core/film.tsx`；`SceneCard3D` 是 lilac 自己的，在 `src/lilac/film.tsx`），每条片子都用：

| 名称 | 作用 |
|---|---|
| `makeTiming` | 逐句时间表 → `L(镜头, 第几句)` 开口时刻、`S` / `E` 镜头起止、`CUES` 字幕。`timing.ts` 由脚本生成，里面就是一句 `makeTiming(LINES, …)` |
| `SceneAt` | 一个镜头：到点淡入盖住上一个，结束后卸载；自成一层，zIndex 不串到别的镜头；镜头名传给种子随机 |
| `Bgm` | 背景音乐：开头淡入、最后一句说完稍微抬起来、片尾淡出。选鼓点稀的，音量在人声下面约 15 dB（见文件里的说明） |
| `CoverFrame` | 把封面盖在第一帧（平台取首帧当封面），不挪时间轴 |
| `makeWords` | 词级锚点：`W('直接发', 8)` = 8 秒附近说到这个词的时刻，`WE` = 这个词说完的时刻，`cues()` 出一句一条的字幕。数据是逐句对齐结果 `timestamps.json`。要卡到一句话中间的某个词时用；找不到或离得太远直接报错 |
| `Sfx` | 一串音效按秒落在动作上，文件在 `public/sfx/`。20 秒 6–8 处，电平 0.33 以下 |
| `SceneCard3D` | 一个镜头做成一张立体镜头卡：到点飞进来、结束时飞走，和下一张重叠一小段。整条片子都用时最外层垫 `Space3D`，相邻镜头 `side` 一左一右；`host` 给人像镜头用（角度收小） |

脚本（scripts/，用法都写在各自文件开头）：

| 脚本 | 作用 |
|---|---|
| `roughcut.py` | 按剪切表粗剪原片，同时出 `voice.wav`（响度统一到 -16 LUFS）和方形人像代理片 `host.mp4`，两者同一条时间轴 |
| `timing_from_ts.py` | 逐句对齐结果 + 镜头表 → `timing.ts` |
| `stills.mjs` | 一次打包连续渲多张静帧，检查画面用（在哪个目录跑都行） |
| `thumbs.mjs` | 给一批合成各截一张图，比如给每个组件的演示片截缩略图 |
| `drums.py` | 背景音乐候选量鼓点密度和前奏，挑口播片能用的（Mixkit 编号直接读网上的流，不存文件） |
| `typecheck.sh` | 类型检查。库装在本机运行环境里，所以由它现写一份带路径的配置再查；没有输出就是通过 |
| `timing_gap.py` | 口播中间要停下来插一段别的东西（放实测片等）时，生成带空档的 `timing.ts`（多导出 `CUT`、`GAP`）；片子里怎么配合写在脚本开头，F002 是例子 |

做片的几条规矩（F002 之后定的）：
- 画面不靠文字：不做「白底 + 大字 / 清单」的镜头，一句话先想能画成什么；文字交给底部字幕。人像旁边也放示意动画，不放复述口播的大字。
- 默认每个镜头是一张立体镜头卡（`SceneCard3D` + `Space3D`）。平铺的小卡片没有冲击力。
- 重录多的原片，转写会把咳嗽、清嗓子认成字。挑哪一遍时优先用「一口气说完整句」的那遍，接缝放在句子之间的停顿上，不要半句半句地拼。
- 配乐不随仓库，自己选授权清楚的曲子放进 `public/bgm/`（作者自己用的是 `sing-it-loud-2.mp3`）。片子里有带原声的片段时，那一段配乐让开。
- 封面：和剪辑同时做，不要等成片出来再做；大字标题放画面正中，挡住人也行。出图后放到 `public/film/<片号>/cover.png`，用 `CoverFrame` 盖在第一帧。
- 渲染耗时：立体卡的片子每帧多了 3D 变换和大模糊，3 分钟的片子约 18–20 分钟（平铺版约 8 分钟）。先用 `stills.mjs` 抽帧看够了再渲。

做一条口播片的顺序（F001 走下来的）：
1. `roughcut.py` 粗剪 → 2. 逐句对齐 + `timing_from_ts.py` → 3. `Film.tsx` 里每个镜头从库里挑组件，时间写成 `L(镜头, 第几句)` →
4. `stills.mjs` 抽帧检查 → 5. 渲染 → 6. 配乐（`drums.py` 挑曲，`Bgm`）→ 7. 封面放第一帧（`CoverFrame`）。

## 画布比例

- 成片默认 4:3（1440×1080）。组件最初照 16:9 的对标做，尺寸按 1920×1080 写。
- `useCanvas()` 给出画布宽高和类型（wide / std / tall）。
- 按横屏排开的宽组件（清单表、对比双栏、总账表、进度条对比、时间线、波形卡、三栏对比、关键词三连）
  在窄画布上用 `<Fit width={设计宽度}>` 包住，会等比缩到刚好放下。
- `Std-*` 这组合成是把各组件预览放进 4:3 画布，用来检查溢出：`node render.mjs Std-Ledger out/x.png --still 150`。
  其中 BigStat、StepNav、CommentCTA、PhoneMock、CoverWall、CardWallSeeds 这几条预览的摆位是按 1920 写的，
  在 4:3 下会错位，这是预览的摆法问题，组件本身没问题；做 4:3 的片子时直接按 1440 摆。
- 竖屏和 3:4 还没适配：横排的组件需要另做竖排版式，等有片子要做时再改。

## 参数和随机

- 运动相关的量（速度、方向、角度、幅度）都做成带默认值的参数，不传就是已验收的默认效果。
- 每条片子最外层包一个 `<Film seed="日期或标题">`，每个镜头包一个 `<Shot id="镜头名">`。
  组件里没被明确指定的「风味」参数由 种子 + 镜头名 + 组件名 推算，只在安全范围内取值：
  不同片子不同，同一片子的不同镜头不同，同一片子重渲和返修永远不变。
- 明确传了参数的，以传的为准。
- 验证片用 `<Film random={false}>` 关掉随机，才能和原片逐帧比。
- 版式位置和卡口播的时间点不参与随机。
- 目前接入随机的：`CardWall`（快慢、倾斜方向、哪排更快、整体漂移方向）、`Float`（幅度、起始相位）、`RingClock`（刻度偏角）、`PhoneMock`（侧倾朝向）、`CoverWall`（弹出顺序）。
  看效果：`Demo-CardWallSeeds`。

## 许可

- Remotion：个人或 3 人以内团队免费商用，4 人以上要买公司授权。
- 字体：汉仪旗黑 X4-55W 和胡晓波男神体不随仓库分发，lilac 没有它们时退回思源黑体，见「公开版说明」。
- 字体 Noto Sans SC、Poppins Black：SIL OFL 1.1，许可文件在 `public/fonts/`。
- 音效：`public/sfx/` 全部 Freesound CC0，不要求署名，清单在 `public/sfx/来源.md`。
- 发布会白卡（`src/keynote/`）：模板在 video-talkcraft（PolyForm Noncommercial 1.0.0）的基础上改写而来，说明见 `src/keynote/NOTICE.md`。
- 背景音乐和实拍素材的来源、许可见各自文件夹里的 `来源.md`。

## 接剪辑工作台

kit 已经接上剪辑工作台（`~/剪辑工作台`）。打开：工作台首页 http://localhost:5280 里 kit 那一行点「打开」（已登记在 `~/VideoProjects/_tools/workbench/hub.json` 的 extra；首页给它标的「人物视频已清」是误报，kit 的人像在 `public/film/<片号>/host.mp4`，首页只认 `public/host/`）。工作台一次只开一条片子，现在是 F002。

- 能做的：实时预览、画面批注、让 AI 看帧改代码（改动可审阅、可撤回）、渲染成片、人脸安全区；预览画面上点中一个镜头 / 字幕 / 章节卡，直接拖位置、拖四角改大小；AI 用工作台工具关镜头、挪镜头时间、删段，不改代码。
- 改动存在 `src/wb.json`，只对工作台当前那条片子生效（`src/wbfilm.tsx` 挡着别的片子）。`{}` = 没改动，渲出来和没接工作台时逐像素一样（2026-11-26 用 F001、F002 各十几帧比对过）。
- 骨架已经接好：`SceneAt` / `SceneCard3D` 的每个镜头就是工作台里的一张卡（id = 镜头名），`Bgm` 删段后自动换算时间。新片子不用管这些。
- 换片子（三处）：`src/wb.adapter.ts` 顶上的 import、`package.json` 的 `"wb": {"composition": …}`、`src/wb.json` 清成 `{}`。新片子的 Film.tsx 要照 F002：导出 `SCENE_IDS`（镜头名单），各部分包 `<Layer id>`（voice / music / bg / scenes / chapters / subs / cover）。
- `src/wb.tsx` 是工作台的运行时，别手改；工作台升级后在工作台目录跑 `npm run init -- <kit 路径> --composition F00x` 覆盖。
