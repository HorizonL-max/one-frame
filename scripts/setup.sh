#!/bin/bash
# 安装 / 恢复 kit 的独立运行环境，换电脑或环境坏了就跑一次：
#   bash scripts/setup.sh
# 依赖清单在 kit 里（package.json、package-lock.json、requirements.txt），库装在本机 ~/.kit-runtime：
#   ~/.kit-runtime/node_modules   Remotion、React 等（移动盘是 exFAT，建不了软链、读小文件慢，所以不放盘上）
#   ~/.kit-runtime/venv           Python 3.12 + librosa、numpy
# 位置可用环境变量 KIT_RUNTIME 改，render.mjs 和 scripts/*.mjs 读同一个变量。
set -e
kit="$(cd "$(dirname "$0")/.." && pwd)"
RT="${KIT_RUNTIME:-$HOME/.kit-runtime}"
mkdir -p "$RT"

echo "PROGRESS 0/2 安装 Node 依赖 → $RT"
cp "$kit/package.json" "$RT/package.json"
if [ -f "$kit/package-lock.json" ]; then
  cp "$kit/package-lock.json" "$RT/package-lock.json"
  (cd "$RT" && npm ci --no-audit --no-fund)          # 有锁文件：按锁文件装，版本和上次一模一样
else
  (cd "$RT" && npm install --no-audit --no-fund)     # 第一次：装好后把锁文件存回 kit
  cp "$RT/package-lock.json" "$kit/package-lock.json"
fi

echo "PROGRESS 1/2 安装 Python 环境 → $RT/venv"
PY="${KIT_PYTHON:-$(command -v python3.12 || true)}"
[ -n "$PY" ] || { echo "找不到 python3.12（brew install python@3.12）"; exit 1; }
[ -x "$RT/venv/bin/python" ] || "$PY" -m venv "$RT/venv"
"$RT/venv/bin/pip" install -q --disable-pip-version-check -r "$kit/requirements.txt"

M="$HOME/.cache/koubo/sherpa-onnx-fire-red-asr2-ctc-zh_en-int8-2026-02-25"
[ -f "$M/model.int8.onnx" ] || echo "注意：逐句对齐的模型不在 $M（767MB），从旧电脑把这个文件夹拷过来，或用 timestamps_cpu.py --model-dir 指路"

find "$kit" -name "._*" -delete 2>/dev/null || true
echo "PROGRESS 2/2 完成"
echo "Node：$RT/node_modules   Python：$RT/venv/bin/python"
