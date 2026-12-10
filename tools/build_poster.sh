#!/bin/bash
# Builds poster.png (1170 px wide, phone size) from the plan inside index.html.
set -e
cd "$(dirname "$0")/.."
python3 - <<'PY'
s=open('index.html',encoding='utf-8').read()
a=s.index("const DAYS=");b=s.index("const KEY=")
t=open('tools/poster.tpl.html',encoding='utf-8').read().replace('/*DATA*/',s[a:b])
open('tools/poster.html','w',encoding='utf-8').write(t)
PY
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
H=$("$CH" --headless=new --disable-gpu --window-size=1170,6000 --virtual-time-budget=5000 --dump-dom "file://$PWD/tools/poster.html" 2>/dev/null | grep -o 'data-h="[0-9]*"' | grep -o '[0-9]*')
echo "height $H"
"$CH" --headless=new --disable-gpu --hide-scrollbars --window-size=1170,$H --virtual-time-budget=5000 \
  --screenshot="$PWD/poster.png" "file://$PWD/tools/poster.html" 2>/dev/null
sips -g pixelWidth -g pixelHeight poster.png | grep pixel
