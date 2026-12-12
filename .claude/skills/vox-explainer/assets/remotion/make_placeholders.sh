#!/usr/bin/env bash
# Generate stand-in images in public/demo/ so the sample world renders before real documents
# and photos are sourced. Replace every one of them for a real film (see archives-and-ethics.md).
set -euo pipefail
d="${1:-public/demo}"; mkdir -p "$d"
ff() { ffmpeg -v error -y "$@"; }

# Text-like grey bars for a document page.
page() { # out w h seed
  local out=$1 w=$2 h=$3 seed=$4
  local chain="" y=0 i=0
  chain="drawbox=x=$((w/8)):y=$((h/14)):w=$((w*3/4)):h=$((h/26)):c=0x2a2a2a:t=fill"
  y=$((h/14 + h/12))
  chain="$chain,drawbox=x=$((w/4)):y=$y:w=$((w/2)):h=$((h/60)):c=0x6a6a6a:t=fill"
  y=$((y + h/14))
  while [ $y -lt $((h - h/10)) ]; do
    i=$((i+1))
    local len=$(( (w*3/4) - ( (i*seed*37) % (w/4) ) ))
    if [ $(( (i+seed) % 9 )) -eq 0 ]; then y=$((y + h/40)); fi
    chain="$chain,drawbox=x=$((w/8)):y=$y:w=$len:h=$((h/110+2)):c=0x8d8b86:t=fill"
    y=$((y + h/40))
  done
  ff -f lavfi -i "color=c=0xf2efe6:s=${w}x${h}" -frames:v 1 -vf "noise=alls=6:allf=t,$chain" "$out"
}
page "$d/paper_page.jpg" 760 980 3
page "$d/doc1.jpg" 640 830 5
page "$d/doc2.jpg" 640 830 7
page "$d/doc3.jpg" 640 830 11

# Strip: night-blue field with rows of small lights (a data center, a city, a crowd of screens).
ff -f lavfi -i "color=c=0x0f2b44:s=1500x560" -frames:v 1 -vf "format=rgb24,geq=r='if(lt(mod(X,46),5)*lt(mod(Y,40),5)*gt(Y,120),90,15+Y/30)':g='if(lt(mod(X,46),5)*lt(mod(Y,40),5)*gt(Y,120),230,43+Y/25)':b='if(lt(mod(X,46),5)*lt(mod(Y,40),5)*gt(Y,120),226,68+Y/20)'" "$d/strip.jpg"

# Ghost: faint outline of a paper page, overlaid on the strip as foreshadowing.
ff -f lavfi -i "color=c=white:s=1500x560" -frames:v 1 -vf "format=rgba,geq=r=255:g=255:b=255:a='255*(between(X,600,900)*between(Y,40,520)*(lt(X,608)+gt(X,892)+lt(Y,48)+gt(Y,512)+between(Y,90,104)*between(X,640,860)+lt(mod(Y-140,26),5)*between(Y,140,500)*between(X,640,850)))'" "$d/ghost.png"

# Speech-bubble cut-out (alpha).
ff -f lavfi -i "color=c=0xf6f4ee:s=300x240" -frames:v 1 -vf "format=rgba,geq=r='if(lt(hypot((X-150)/140,(Y-100)/95),1),246,40)':g='if(lt(hypot((X-150)/140,(Y-100)/95),1),244,40)':b='if(lt(hypot((X-150)/140,(Y-100)/95),1),238,40)':a='255*(lt(hypot((X-150)/140,(Y-100)/95),1)+between(Y,150,235)*between(X,70+(Y-150)*0.2,120-(Y-150)*0.45))'" "$d/bubble.png"

# Chat window stand-in.
ff -f lavfi -i "color=c=0x1d232c:s=520x546" -frames:v 1 -vf "drawbox=x=30:y=40:w=300:h=70:c=0x3b4654:t=fill,drawbox=x=190:y=140:w=300:h=110:c=0x5d6b7c:t=fill,drawbox=x=30:y=280:w=340:h=90:c=0x3b4654:t=fill,drawbox=x=150:y=400:w=340:h=60:c=0x5d6b7c:t=fill,drawbox=x=30:y=486:w=460:h=40:c=0x2a313b:t=fill" "$d/chat.jpg"

# Group stand-in: eight heads in two rows.
heads=""; for cx in 70 190 310 430; do for cy in 170 360; do heads="$heads+lt(hypot(X-$cx,Y-$cy),48)+gt(Y,$cy+40)*lt(Y,$cy+120)*lt(abs(X-$cx),62)"; done; done
ff -f lavfi -i "color=c=0x777777:s=500x520" -frames:v 1 -vf "format=gray,geq=lum='if(gt(0$heads,0),55,150+Y/12)'" "$d/people.jpg"

ls -1 "$d"
