# 给智能体

这是「一帧」Remotion 口播剪辑组件库。开工前先读 [使用说明.md](使用说明.md)，再读 [README.md](README.md) 和所选风格的说明（`src/lilac/README.md`、`src/keynote/README.md` 或 `src/reel/README.md`）。

- 装环境：`bash scripts/setup.sh`；验证：`node render.mjs Replica-KeynoteDemo out/keynote-demo.mp4`。
- 一条片子只用一套风格的组件，按那套风格 README 里的规则摆。
- 时间点从对齐结果里查（`L()` / `W()`），不手敲秒数。
- 先抽帧（`scripts/stills.mjs`）看过，再渲整条。
