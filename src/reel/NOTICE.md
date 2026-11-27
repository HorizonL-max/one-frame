# 来源与许可说明

## 代码
`src/reel/` 的组件来自自己做的模板「风格G 斜向胶卷」（2026-11-10 起，原工程 `~/VideoProjects/_kit/风格G/`），2026-11-26 收进 kit 时改了骨架（品牌、词锚、人物片窗、字幕、片子骨架改成参数），零件原样带过来。

原工程是在 [video-talkcraft](https://github.com/Vincentwei1021/video-talkcraft)（PolyForm Noncommercial 1.0.0）的运行环境和流程上做的，部分写法参考了 [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)（Apache-2.0）的镜头卡。这套组件里有多少算 video-talkcraft 的衍生，收库时没有逐文件核对；**把这套风格拿去商用或对外分发前，先核这一点**，拿不准就按非商用处理（和 `src/keynote/NOTICE.md` 一致）。

## 随库的素材
| 素材 | 来源 | 许可 |
|---|---|---|
| `public/sfx/reel/` 8 条音效 | Freesound（逐条作者、页面、裁剪记录见同目录 `FREESOUND-CREDITS.md`） | 全部 CC0 1.0 |
| `public/reel/gallery/phone.png` | 自己画的示意手机（透明底） | 自有 |
| `public/reel/gallery/shot.jpg`、`clip.mp4` | 验证片 `Replica-ReelDemo` 的截图和片段 | 自有，人物是占位的像素小人 |
| `public/reel/demo/voice.mp3` | 验证片的口播：macOS 自带语音（婷婷）逐句合成，按原样片的逐句时间对齐 | 机器音，不含真人声音 |

仓库里**不含任何真人画面和真人声音**：验证片和组件预览里的人物都是代码画的像素小人。验证片的口播稿讲的是一台手机降价，只是示例，价格和参数不要当真。

## 不进仓库、要自己准备的
| 素材 | 说明 |
|---|---|
| 字体 | 汉仪旗黑 X2-95W / Y4-95W、字魂 143 号正酷超级黑、李旭科毛笔行书，都是商用或个人授权字体。本机装了就用本机的；`public/fonts/reel/` 里那份只留在本机（已写进 `.gitignore`） |
| 每期的人声、人像、产品图、截图 | 放 `public/film/<片号>/`，来源写进那一期的说明 |
