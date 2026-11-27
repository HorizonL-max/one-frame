---
name: one-frame
description: 用「一帧 one-frame」组件库（Remotion）把中文口播素材剪成 4:3 成片，有三套风格：紫白卡片 lilac、发布会白卡 keynote、斜向胶卷 reel。用户说「用一帧剪」「用 one-frame 做」「用 lilac / keynote / reel 风格剪这条口播」「发布会白卡风格」「斜向胶卷风格」时使用，在任何文件夹都能用。这个 skill 只是入口：负责找到或拉取组件库仓库，再按仓库里的说明干活。
---

# 一帧 one-frame（入口）

「一帧」是一个 Remotion 组件库仓库，不是 skill 本身。组件、规则和脚本都在仓库里，这份文件只说怎么找到仓库、怎么进去开工。**规则以仓库里的文件为准**，这里不重复写，免得两边对不上。

仓库：https://github.com/HorizonL-max/one-frame

## 1. 找到仓库

按顺序找，找到第一个就用：

1. 当前目录或它的上级目录就是这个仓库（根目录有 `AGENTS.md`，并且 `src/` 下有 `lilac/`、`keynote/`、`reel/`）。
2. 环境变量 `ONE_FRAME_DIR` 指向的目录。
3. `~/one-frame`。

都没有：先问用户放在哪（默认 `~/one-frame`），**得到同意后**再拉：

```bash
git clone https://github.com/HorizonL-max/one-frame.git ~/one-frame
```

仓库已经在本机时，不要自动 `git pull`；用户要更新时再拉。

## 2. 装环境（只装一次）

检查 `${KIT_RUNTIME:-$HOME/.kit-runtime}/node_modules/remotion` 在不在：

- 在：跳过。
- 不在：告诉用户要在仓库根目录跑 `bash scripts/setup.sh`（5–10 分钟；Node 依赖约 220 MB，Python 环境约 500 MB，装在 `~/.kit-runtime`，不装进仓库），**同意后再跑**，放后台跑。
- 剪自己的口播还要一个 767 MB 的语音对齐模型，只看预览用不到。下载地址在 `scripts/timestamps_cpu.py` 开头，真用到时再提。

装完用 `node render.mjs Replica-KeynoteDemo out/keynote-demo.mp4` 验证，能出片就说明环境没问题。

## 3. 进仓库开工

后面所有工作都在仓库目录里做，片子写在仓库的 `src/films/<片号>/`，不要写进 skill 目录。依次读：

1. `AGENTS.md`
2. `使用说明.md`（重点是「四、做一条自己的片子」和「五、给智能体的话」）
3. `README.md`
4. 选定风格的 `src/<风格>/README.md`。**规则比组件重要。**

用户没指定风格时，用一两句话介绍三套风格，让用户选，别替用户定。

## 4. 许可

仓库整体是 PolyForm Noncommercial 1.0.0，非商业用途免费。用户提到接单、给客户做、商用时，提醒一次：商用要先找作者授权。只提一次。
