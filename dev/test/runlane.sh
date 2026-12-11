#!/bin/bash
# 시험 전부를 두 줄로(두 줄 = 두 코어): /tmp/runlane.sh 1 8771 v411.py … &  /tmp/runlane.sh 2 8772 v410.py … & — 줄마다 /tmp/lane<번호>.log에 끝줄만(v4.11.3부터 저장소에 둠 · 쓸 때는 /tmp로 베껴 돌림)
# 쓰임: runlane.sh <줄 번호> <포트> <시험 파일들…> — 저장소를 /tmp/lane<번호>로 베껴 하나씩 돌리고 끝줄만 모음
L=$1; P=$2; shift 2
rm -rf /tmp/lane$L && cp -r /home/claude/yeongsangham /tmp/lane$L && rm -rf /tmp/lane$L/.git
cd /tmp/lane$L/dev/test
: > /tmp/lane$L.log
for f in "$@"; do
  s=$(date +%s)
  VBOX_PORT=$P timeout 1500 python3 $f > /tmp/lane$L-$f.out 2>&1; rc=$?
  echo "$f rc=$rc $(( $(date +%s) - s ))s | $(tail -1 /tmp/lane$L-$f.out) | PASS $(grep -c '^PASS' /tmp/lane$L-$f.out) FAIL $(grep -c '^FAIL' /tmp/lane$L-$f.out)" >> /tmp/lane$L.log
done
echo DONE >> /tmp/lane$L.log
