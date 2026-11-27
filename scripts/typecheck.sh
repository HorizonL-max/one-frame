#!/bin/bash
# 类型检查：bash scripts/typecheck.sh
# 库装在本机 ~/.kit-runtime（不在仓库里），tsconfig.json 里不能写死某台电脑的路径，
# 所以每次在运行环境里现写一份带路径的配置（继承仓库的 tsconfig.json），用它来查。没有输出 = 通过。
set -e
kit="$(cd "$(dirname "$0")/.." && pwd)"
RT="${KIT_RUNTIME:-$HOME/.kit-runtime}"
[ -x "$RT/node_modules/.bin/tsc" ] || { echo "没找到 $RT/node_modules/.bin/tsc，先跑 bash scripts/setup.sh"; exit 1; }
cat > "$RT/tsconfig.kit.json" <<JSON
{
  "extends": "$kit/tsconfig.json",
  "compilerOptions": {"baseUrl": "$RT/node_modules", "paths": {"*": ["@types/*", "*"]}, "typeRoots": ["$RT/node_modules/@types"]},
  "include": ["$kit/src/**/*.ts", "$kit/src/**/*.tsx"]
}
JSON
"$RT/node_modules/.bin/tsc" --noEmit -p "$RT/tsconfig.kit.json"
