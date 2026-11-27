#!/bin/bash
# 用法：bash batch.sh 输出名 合成1 合成2 ...   逐个渲染并拼成一条
out=$1; shift; n=$#; i=0; : > out/_list.txt
for id in "$@"; do echo "PROGRESS $i/$n 渲染 $id"; node render.mjs "$id" "out/_$id.mp4" > /dev/null || exit 1; echo "file '_$id.mp4'" >> out/_list.txt; i=$((i+1)); done
ffmpeg -v error -y -f concat -safe 0 -i out/_list.txt -c copy "out/$out" && for id in "$@"; do rm -f "out/_$id.mp4"; done; rm -f out/_list.txt
find . -name "._*" -delete; echo "PROGRESS $n/$n 完成"
