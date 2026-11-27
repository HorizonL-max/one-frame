> 这份说明是从原模板「风格J 发布会白卡」原样带过来的，里面的路径（`_kit/风格J/`、`_tools/`）指原模板工程。
> 收进 kit 后：组件在 `src/keynote/`，音效在 `public/sfx/`，字体在 `public/fonts/`。

# 许可与来源说明

## 本模板整体：非商用
`_kit/风格J/` 的 Remotion 组件和脚本、`_tools/` 的脚本，是在 [video-talkcraft](https://github.com/Vincentwei1021/video-talkcraft)（Copyright (c) 2026 Vincent Wei）的配方、组件和流程基础上改写、扩展出来的。video-talkcraft 采用 **PolyForm Noncommercial 1.0.0**（https://polyformproject.org/licenses/noncommercial/1.0.0/）：非商业用途免费，商业使用需事先取得原作者授权。

因此本模板**整体按 PolyForm Noncommercial 1.0.0 提供，标为非商用**，并保留上面的版权声明：
- 可以自由用于个人、学习、非商业创作，可以修改、再分享（再分享时保留本文件）。
- 用它做出来的视频归视频作者所有（与 video-talkcraft 的约定一致）。
- 模板本身用于商业用途（例如作为付费产品 / 服务的一部分分发、拿来接商单批量生产），请先联系 video-talkcraft 作者取得授权。

部分写法参考了 [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)（Apache-2.0）的镜头卡与审美准则。

## 随模板分发的素材
| 素材 | 来源 | 许可 |
|---|---|---|
| `_kit/风格J/remotion/public/sfx/` 17 条音效 | Freesound（逐条作者和页面见 `_kit/风格J/CREDITS.md`） | 全部 CC0 1.0，不要求署名 |
| `_kit/风格J/remotion/public/fonts/NotoSansSC.ttf` | Noto Sans SC（Google Fonts，© Adobe） | SIL Open Font License 1.1（`NotoSansSC-OFL.txt`） |
| `_kit/风格J/remotion/public/fonts/Poppins-Black.ttf` | Poppins（Google Fonts，© The Poppins Project Authors） | SIL Open Font License 1.1（`Poppins-OFL.txt`） |

## 不随模板分发、需要自己准备的
| 素材 | 说明 |
|---|---|
| 配乐 | 自己选授权清楚的曲子，放进每期的 `remotion/public/bgm.mp3`，来源写进期目录 `SOURCE.md`（`_kit/风格J/README.md`「声音」） |
| 品牌标、像素 IP | 模板里是虚构的「示例频道」和通用小机器人，换成自己的见 `_kit/风格J/README.md`「换成自己的品牌」 |
| 官方截图、官方视频、产品图、公司 logo | 按各自来源的使用条款用，出处写进 `SOURCE.md`，画面上用 `SourceTag` 标出处 |

## 模型（安装时下载）
FunASR（paraformer-zh / fsmn-vad / ct-punc，ModelScope）、YuNet 人脸检测（OpenCV Zoo），各按其原许可使用。

## Demo 内容
- 模板 Demo 的口播文字是为模板新写的虚构示例，「甲」「乙」两个工具、分数、报错都是编的，不指任何真实产品。
- 模板里**不含任何真人画面**：Demo 和冒烟测试里的人物都是代码画的色块。
