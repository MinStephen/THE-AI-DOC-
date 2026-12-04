#!/usr/bin/env bash
# Generate stand-in images in public/demo/ so the sample composition renders before real
# archives are sourced. Replace every one of them for a real film.
set -euo pipefail
d="${1:-public/demo}"; mkdir -p "$d"
S=1080x1920
ff() { ffmpeg -v error -y "$@"; }
grid="drawgrid=w=90:h=110:t=6:c=0x1a140e@1"
ff -f lavfi -i "gradients=s=$S:c0=0x6b5a44:c1=0x1d1711:x0=0:y0=0:x1=1080:y1=1920,format=rgb24" -frames:v 1 \
   -vf "drawbox=x=120:y=160:w=840:h=560:c=0xd9c7a3@0.9:t=fill,$grid" "$d/room.jpg"
ff -f lavfi -i "color=c=0x3b2b1c:s=$S" -frames:v 1 -vf "noise=alls=25:allf=t,drawbox=x=140:y=420:w=520:h=380:c=0xe8dcc4:t=fill,drawbox=x=420:y=980:w=520:h=380:c=0xe8dcc4:t=fill,drawbox=x=470:y=1030:w=420:h=280:c=0xb3262e:t=fill,drawbox=x=190:y=470:w=420:h=280:c=0xd07a2a:t=fill" "$d/desk.jpg"
ff -f lavfi -i "color=c=black:s=$S" -frames:v 1 -vf "format=rgb24,geq=r='if(lt(abs(hypot(X-540,Y-1080)-300),40),200,if(lt(hypot(X-540,Y-1080),90),160,if(lt(abs(hypot(X-540,Y-1080)-200),25),216,20)))':g='if(lt(abs(hypot(X-540,Y-1080)-300),40),200,if(lt(hypot(X-540,Y-1080),90),160,if(lt(abs(hypot(X-540,Y-1080)-200),25),50,20)))':b='if(lt(abs(hypot(X-540,Y-1080)-300),40),205,if(lt(hypot(X-540,Y-1080),90),165,if(lt(abs(hypot(X-540,Y-1080)-200),25),60,22)))'" "$d/object.jpg"
ff -f lavfi -i "color=c=0xe9dfc8:s=$S" -frames:v 1 -vf "format=rgb24,geq=r='if(lt(abs(hypot(X-540,Y-980)-180),4)+lt(abs(hypot(X-540,Y-620)-150),4)+lt(abs(hypot(X-540,Y-1380)-220),4)+lt(abs(X-540),3),40,233)':g='if(lt(abs(hypot(X-540,Y-980)-180),4)+lt(abs(hypot(X-540,Y-620)-150),4)+lt(abs(hypot(X-540,Y-1380)-220),4)+lt(abs(X-540),3),35,223)':b='if(lt(abs(hypot(X-540,Y-980)-180),4)+lt(abs(hypot(X-540,Y-620)-150),4)+lt(abs(hypot(X-540,Y-1380)-220),4)+lt(abs(X-540),3),30,200)'" "$d/blueprint.jpg"
ff -f lavfi -i "gradients=s=$S:c0=0xc9925a:c1=0x3a2414:x0=540:y0=700:x1=540:y1=1900" -frames:v 1 "$d/witness.jpg"
ff -f lavfi -i "gradients=s=$S:c0=0x141a26:c1=0x050608:x0=540:y0=0:x1=540:y1=1920" -frames:v 1 \
   -vf "drawbox=x=260:y=120:w=560:h=110:c=0xd8323c:t=fill,drawbox=x=120:y=520:w=220:h=140:c=0xe9a54b@0.7:t=fill,drawbox=x=740:y=520:w=220:h=140:c=0xe9a54b@0.7:t=fill" "$d/night.jpg"
ff -f lavfi -i "gradients=s=$S:c0=0x8a7658:c1=0x2a221a:x0=0:y0=1920:x1=1080:y1=0" -frames:v 1 \
   -vf "drawbox=x=0:y=1000:w=1080:h=120:c=0xd9a441@0.8:t=fill,drawbox=x=0:y=1450:w=1080:h=470:c=0x1d1711@0.9:t=fill" "$d/group.jpg"
ff -f lavfi -i "color=c=0x4a4a48:s=$S" -frames:v 1 -vf "noise=alls=30:allf=t,drawbox=x=150:y=0:w=24:h=1920:c=white@0.85:t=fill,drawbox=x=900:y=0:w=24:h=1920:c=white@0.85:t=fill,drawbox=x=300:y=520:w=480:h=260:c=0xe06a1c:t=fill" "$d/asphalt.jpg"
person() { # transparent silhouette (head + shoulders) as a stand-in cut-out
  ff -f lavfi -i "color=c=0x2a2520:s=$S" -frames:v 1 -vf "format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lt(hypot(X-540,Y-900),190)+gt(Y,1080)*lt(abs(X-540),330+(Y-1080)*0.25),255,0)'" "$1"
}
person "$d/person_a.png"; person "$d/person_b.png"
ls -1 "$d"
