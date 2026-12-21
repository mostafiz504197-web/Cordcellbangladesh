#!/usr/bin/env bash
# Builds nub-theory-short.mp4 from frames/s*.png (run render.js first).
set -euo pipefail
cd "$(dirname "$0")"
D=(5 6 7 8 7 7 5 5); X=0.5; N=${#D[@]}
in=""; f=""
for ((i=0;i<N;i++)); do
  frames=$(python3 -c "print(int((${D[$i]}+$X)*30))")
  in="$in -i frames/s$((i+1)).png"
  f="$f[$i:v]zoompan=z='1+0.0005*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=$frames:s=1080x1920:fps=30,format=yuv420p,setsar=1[v$i];"
done
off=0; prev=v0
for ((i=1;i<N;i++)); do
  off=$(python3 -c "print($off+${D[$((i-1))]})")
  f="$f[$prev][v$i]xfade=transition=fade:duration=$X:offset=$off[x$i];"; prev=x$i
done
ffmpeg -v error -y $in -f lavfi -i anullsrc=r=44100:cl=stereo -filter_complex "${f%;}" \
  -map "[$prev]" -map $N:a -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -shortest -movflags +faststart nub-theory-short.mp4
