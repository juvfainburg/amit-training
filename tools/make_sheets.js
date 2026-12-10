// Builds 3x3 contact sheets of the exercise photos (start on top, end below).
// sheets/sheet-N.html = clean (goes to Gemini), sheets/sheet-N-labeled.html = numbered for review.
const fs=require('fs');
eval(fs.readFileSync('info.js','utf8').replace('const INFO','global.INFO'));
const seen=new Map();for(const [he,v] of Object.entries(INFO)){if(v[1]&&!seen.has(v[1]))seen.set(v[1],he)}
const list=[...seen].map(([f,he])=>({f,he}));
const map=[];
for(let s=0;s*9<list.length;s++){
  const items=list.slice(s*9,s*9+9);
  for(const lab of [false,true]){
    const cells=items.map((x,i)=>`<div class="c"><img src="../img/${x.f}/0.jpg"><img src="../img/${x.f}/1.jpg">${lab?`<b>${s*9+i+1}</b><i>${x.he}</i>`:''}</div>`).join('');
    fs.writeFileSync(`sheets/sheet-${s+1}${lab?'-labeled':''}.html`,`<!doctype html><html dir="ltr"><head><meta charset="utf-8"><style>
html,body{margin:0;background:#fff;width:1350px;height:1800px;overflow:hidden}
.g{display:grid;grid-template-columns:repeat(3,450px);grid-template-rows:repeat(3,600px)}
.c{position:relative;display:flex;flex-direction:column;border:${lab?'1px solid #ccc':'0'};box-sizing:border-box}
.c img{width:100%;height:300px;object-fit:contain;display:block}
b{position:absolute;top:6px;left:8px;font:700 28px Helvetica;color:#C9A44C;background:#111;padding:0 8px;border-radius:4px}
i{position:absolute;bottom:6px;right:8px;font:normal 600 22px Heebo,Arial;color:#fff;background:rgba(17,18,20,.85);padding:2px 8px;border-radius:4px;direction:rtl}
</style></head><body><div class="g">${cells}</div></body></html>`);
  }
  items.forEach((x,i)=>map.push({sheet:s+1,cell:i+1,row:Math.floor(i/3)+1,col:i%3+1,folder:x.f,name:x.he}));
}
fs.writeFileSync('sheets/map.json',JSON.stringify(map,null,1));
console.log('sheets',Math.ceil(list.length/9),'exercises',list.length);
