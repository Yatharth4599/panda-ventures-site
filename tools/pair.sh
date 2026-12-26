#!/bin/bash
# pair.sh <id> : desktop + phone full-section capture side by side
cd "$(dirname "$0")/.."; S=out; mkdir -p $S
node tools/look.mjs "http://localhost:8123/site/index.html#$1" $S/p1.png 1440 900 full & node tools/look.mjs "http://localhost:8123/site/index.html#$1" $S/p2.png 390 844 full & wait
python3 -c "
from PIL import Image
a=Image.open('$S/p1.png').convert('RGB');b=Image.open('$S/p2.png').convert('RGB');print(a.size,b.size)
h=1500;aw=min(1440,int(a.width*h/a.height));ah=int(a.height*aw/a.width);bw=int(b.width*h/b.height)
W=Image.new('RGB',(aw+bw+20,h),'#555');W.paste(a.resize((aw,ah)),(0,0));W.paste(b.resize((bw,h)),(aw+20,0));W.save('$S/pair-$1.png')"
