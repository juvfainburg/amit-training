/* AMZIN hype: streak, XP, levels, badges, shouts and the finish screen.
   Everything is worked out from what the app already saves (st.done / st.ticks / st.log / st.cre),
   so old workouts count from day one and unticking never leaves fake points behind. */

/* ---- the words. Add a line here and it is in the app ---- */
const HYPE={
  tick:['חיההההה!!!!','יאללה!','בום!','תותח!','אש!','ככה!','עוד אחד!','מכונה!!!','מפלץ','חתן!!','אין עליך!','תמשיך ככה!','קטלני!','איזה מלך!'],
  lift:['חיההההה!!!!','fuck ya i love ya','מכונה!!!','מפלץ','חתן!!','מטורף כמה שאתה מטורף','מפלצת!','הברזל מפחד ממך','איזה כוח!','הורס!','המשקל הזה? בקטנה','גבר על!','תן בראש!'],
  pr:['שיא חדש!!!','fuck ya i love ya','שברת שיא, חיה!!!','מי זה החזק הזה?!','שיא! אין לך גבול!'],
  sec:['החלק הזה גמור!','מחקת את זה!','סגרת פינה!','וואו, איזה קצב!'],
  cre:['אלוף! הקריאטין בפנים','השרירים אומרים תודה','יום אחרי יום. ככה בונים'],
  fin:['חיההההה!!!!','fuck ya i love ya','מטורף כמה שאתה מטורף','חתן!!','וואו, איזה חתיך אתה!','הרגת את זה!','אתה מפלצת!','איזה גוף, איזה ראש!','מלך העולם!'],
  finSub:['תסתכל במראה. מגיע לך.','עוד אימון שאף אחד לא ייקח לך.','אתה של לפני חודש היה מת להיות אתה.','תמשיך ככה, אתה קורע את זה.','היום ניצחת. מחר שוב.','הגוף הזה לא נבנה במקרה.'],
  day:['וואו, איזה חתיך אתה. עכשיו לאימון.','אתה חזק יותר ממה שהיית אתמול.','לא צריך מצב רוח. צריך להתחיל.','מישהו פה הולך להרוג את זה היום.','כל חזרה סופרת. כל יום סופר.','אתה לא מתאמן. אתה בונה חיה.','העמידת ידיים הזאת כבר כמעט שלך.','הגוף שלך מקשיב לך. תגיד לו משהו טוב.','תמשיך ככה, אתה הורס.','יש לך את זה. תמיד היה לך.','היום אתה עושה את זה בשביל עצמך.','נשימה, חיוך, ברזל.','גם אימון בינוני מנצח אימון שלא היה.','תזכור מאיפה התחלת. תראה איפה אתה.']
};
const LEVELS=['חימום','רעב','חיה','מפלצת','מכונה','טיל','תותח על','טיטאן','אגדה','AMZIN'];
const BADGES=[
  ['s3','3','ימים ברצף',s=>s.best>=3],['s7','7','ימים ברצף',s=>s.best>=7],['s14','14','ימים ברצף',s=>s.best>=14],
  ['s30','30','ימים ברצף',s=>s.best>=30],['s60','60','ימים ברצף',s=>s.best>=60],['s100','100','ימים ברצף',s=>s.best>=100],
  ['t1','1','אימון ראשון',s=>s.total>=1],['t10','10','אימונים',s=>s.total>=10],['t25','25','אימונים',s=>s.total>=25],
  ['t50','50','אימונים',s=>s.total>=50],['t100','100','אימונים',s=>s.total>=100],['p1','1','שיא ראשון',s=>s.prs>=1],
  ['p10','10','שיאים',s=>s.prs>=10],['p25','25','שיאים',s=>s.prs>=25],['c30','30','ימי קריאטין',s=>s.cre>=30]
];

/* ---- the numbers ---- */
const back=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()-n);return x};
/* one missed day is a rest day and keeps the streak alive. Two in a row end it. */
function runFrom(d){let n=0,miss=0;for(let k=0;k<2000&&miss<2;k++){if(st.done[iso(back(d,k))]){n++;miss=0}else miss++}return n}
/* today is still open, so it only counts once it is done */
function trainStreak(){return st.done[TODAY]?runFrom(now):runFrom(back(now,1))}
function bestStreak(){let b=0;Object.keys(st.done).filter(k=>k<=TODAY).forEach(k=>{b=Math.max(b,runFrom(new Date(k+'T12:00:00')))});return b}
/* a record = heavier than ever, or more reps at the heaviest weight. The first log only sets the bar */
function isPR(n,d){const a=st.log[n]||[],x=a.find(e=>e.d===d),p=a.filter(e=>e.d<d);if(!x||!p.length)return false;
  const w=Math.max(...p.map(e=>e.w)),r=Math.max(...p.filter(e=>e.w===w).map(e=>e.r));return x.w>w||(x.w===w&&x.r>r)}
const prsOn=d=>Object.keys(st.log).filter(n=>isPR(n,d));
const prCount=()=>Object.keys(st.log).reduce((s,n)=>s+st.log[n].filter(e=>isPR(n,e.d)).length,0);
const XP={tick:5,log:5,pr:25,done:50,cre:10};
function dayXp(d){return (st.ticks[d]||[]).length*XP.tick+Object.keys(st.log).filter(n=>st.log[n].some(e=>e.d===d)).length*XP.log
  +prsOn(d).length*XP.pr+(st.done[d]?XP.done:0)+(st.cre[d]?XP.cre:0)}
function totalXp(){const ds=new Set([...Object.keys(st.ticks),...Object.keys(st.done),...Object.keys(st.cre)]);
  Object.values(st.log).forEach(a=>a.forEach(e=>ds.add(e.d)));let s=0;ds.forEach(d=>s+=dayXp(d));return s}
const need=l=>100*l*(l-1);                       // level 2 = 200 XP, 5 = 2000, 10 = 9000
function levelOf(x){let l=1;while(x>=need(l+1))l++;return l}
const lvName=l=>LEVELS[Math.min(l,LEVELS.length)-1];
const stats=()=>({best:bestStreak(),total:Object.keys(st.done).length,prs:prCount(),cre:Object.values(st.cre).filter(Boolean).length});
const earned=()=>{const s=stats();return BADGES.filter(b=>b[3](s)).map(b=>b[0])};

/* ---- the show ---- */
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const buzz=p=>{if(navigator.vibrate)navigator.vibrate(p)};
const bags={};
function line(k){let b=bags[k];if(!b||!b.length)b=bags[k]=[...HYPE[k]].sort(()=>Math.random()-.5);return b.pop()}
let shT=null;
function shout(t,sub){const el=$('shout');el.innerHTML=`<b></b>${sub?'<span></span>':''}`;el.firstChild.textContent=t;if(sub)el.lastChild.textContent=sub;
  el.classList.toggle('long',t.length>13);el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(shT);shT=setTimeout(()=>el.classList.remove('on'),sub?2200:1200)}
const COL=['#C9A44C','#ECE7DE','#E8703A','#7F97AA','#949E6E'];
let bits=[],raf=0;
function burst(x,y,n,pow){if(CALM)return;const c=$('fx');
  if(!bits.length){const r=Math.min(2,devicePixelRatio||1);c.width=innerWidth*r;c.height=innerHeight*r;c.getContext('2d').setTransform(r,0,0,r,0,0)}
  for(let i=0;i<n;i++){const a=Math.random()*6.283,v=pow*(.35+Math.random()*.65);
    bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-pow*.45,s:3+Math.random()*5,c:COL[i%COL.length],r:Math.random()*6,vr:(Math.random()-.5)*.4,l:1,d:.012+Math.random()*.014})}
  if(!raf)raf=requestAnimationFrame(step)}
function step(){const g=$('fx').getContext('2d');g.clearRect(0,0,innerWidth,innerHeight);
  bits=bits.filter(b=>b.l>0&&b.y<innerHeight+20);
  bits.forEach(b=>{b.vy+=.32;b.vx*=.985;b.x+=b.vx;b.y+=b.vy;b.r+=b.vr;b.l-=b.d;g.save();g.globalAlpha=Math.max(0,Math.min(1,b.l*2));g.translate(b.x,b.y);g.rotate(b.r);g.fillStyle=b.c;g.fillRect(-b.s/2,-b.s/3,b.s,b.s*.66);g.restore()});
  raf=bits.length?requestAnimationFrame(step):0}
function plus(x,y,n){if(n<=0)return;const e=document.createElement('div');e.className='plus num';e.textContent='+'+n;e.style.left=x+'px';e.style.top=y+'px';document.body.append(e);setTimeout(()=>e.remove(),900)}

/* snapshot before an action, celebrate what changed after it */
const snap=()=>({xp:totalXp(),lv:levelOf(totalXp()),bad:earned()});
function gains(b){const a=snap();return {xp:a.xp-b.xp,lv:a.lv>b.lv?a.lv:0,bad:a.bad.filter(x=>!b.bad.includes(x))}}
const badgeName=id=>{const b=BADGES.find(x=>x[0]===id);return b[2].includes('ראשון')?b[2]:b[1]+' '+b[2]};
let tickN=0;
/* kind: 'tick' or 'lift' */
function celebrateRow(row,before,kind){
  const k=dateOf(cur),g=gains(before),r=row.querySelector('.tick').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  row.classList.remove('popped');void row.offsetWidth;row.classList.add('popped');plus(x,y,g.xp);renderHero();
  const pr=kind==='lift'&&isPR(row.dataset.n,k);
  const rows=[...row.closest('.sec').querySelectorAll('.row')],sec=rows.every(q=>q.classList.contains('ticked'));
  if(pr){const e=todayLog(row.dataset.n,k);burst(innerWidth/2,innerHeight*.45,90,13);buzz([40,40,90]);shout(line('pr'),`${row.dataset.n} · ${fmt(e.w)} ק"ג × ${e.r}${g.lv?` · עלית לרמה ${g.lv}`:g.bad.length?` · תג חדש: ${badgeName(g.bad[0])}`:''}`)}
  else if(g.lv){burst(innerWidth/2,innerHeight*.45,90,13);buzz([40,40,90]);shout('עלית רמה!!!',`רמה ${g.lv} · ${lvName(g.lv)}`)}
  else if(g.bad.length){burst(innerWidth/2,innerHeight*.45,70,12);buzz([40,40]);shout('תג חדש!',badgeName(g.bad[0]))}
  else if(sec){burst(x,y,40,9);buzz([25,30,25]);shout(line('sec'))}
  else if(kind==='lift'){burst(x,y,26,8);buzz(25);shout(line('lift'))}
  else{burst(x,y,14,6);buzz(12);if(tickN++%3===0)shout(line('tick'))}
}

/* the card on top of the workout: streak, line of the day, level */
const FLAME='<svg class="flame" viewBox="0 0 48 60" aria-hidden="true"><path class="fo" d="M25 2c3 10 17 16 17 34a18 22 0 0 1-36 1c0-9 5-13 7-20 3 2 5 5 5 9 5-5 8-13 7-24z"/><path class="fi" d="M25 28c2 6 8 9 8 17a9 11 0 0 1-18 0c0-5 3-7 4-11 2 1 3 3 3 5 2-3 3-6 3-11z"/></svg>';
function dayLine(n){const total=Object.keys(st.done).length;
  if(st.done[TODAY])return 'היום כבר בכיס. איזה חיה אתה.';
  if(!n&&total)return 'רצף חדש מתחיל היום. טוב שחזרת.';
  if(n>1&&!st.done[iso(back(now,1))])return `אתמול נחת. היום שומרים על ה-${n}.`;
  return HYPE.day[Math.floor(Date.parse(TODAY)/864e5)%HYPE.day.length]}
function renderHero(){
  const n=trainStreak(),x=totalXp(),l=levelOf(x),a=need(l),z=need(l+1);
  $('hero').className='hero'+(n?' lit':'');
  $('hero').innerHTML=`<span class="h-top">${FLAME}<b class="num">${n}</b><span class="h-txt"><i>${n===1?'יום אחד ברצף':'ימי אימון ברצף'}</i><em></em></span><span class="chev"></span></span>
    <span class="h-lv"><span>רמה ${l} · ${lvName(l)}</span><span class="num">${x-a} / ${z-a} XP</span></span><span class="bar"><i style="width:${Math.round((x-a)/(z-a)*100)}%"></i></span>`;
  $('hero').querySelector('em').textContent=dayLine(n)}
function badgeSheet(){const have=earned(),s=stats();
  $('sheetIn').innerHTML=`<div class="grab"></div><div class="sh-top"><div><h3 id="shName">התגים שלך</h3><div class="mus">${have.length} מתוך ${BADGES.length} · רצף שיא: <b>${s.best}</b> · שיאי משקל: <b>${s.prs}</b></div></div><button class="close" id="shClose" aria-label="סגור">✕</button></div>
   <div class="badges">${BADGES.map(b=>`<div class="bdg${have.includes(b[0])?' got':''}"><b class="num">${b[1]}</b><span>${b[2]}</span></div>`).join('')}</div>
   <div class="mus">יום מנוחה אחד לא שובר את הרצף. יומיים ברצף בלי אימון כן.</div>`;
  openSheet()}

/* finish screen */
function countUp(el,to){if(CALM||!to){el.textContent=to;return}const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/800);el.textContent=Math.round(to*(1-(1-p)**3));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
let finFocus=null;
function finale(k,before){
  const g=gains(before),n=trainStreak(),prs=prsOn(k).length,extra=[];
  if(g.lv)extra.push(`עלית לרמה ${g.lv}: ${lvName(g.lv)}`);
  g.bad.forEach(b=>extra.push('תג חדש: '+badgeName(b)));
  $('finaleIn').innerHTML=`<div class="champ" role="img" aria-label="אמית מרים מוט מעל הראש"></div><h2 id="finT"></h2><p id="finS"></p>
   <div class="f-streak">${FLAME}<b class="num" id="finN">0</b><span>${n===1?'יום אחד ברצף':'ימי אימון ברצף'}</span></div>
   <div class="stats"><div><b class="num ok" id="finX">0</b><span>XP באימון</span></div><div><b class="num">${(st.ticks[k]||[]).length}</b><span>תרגילים</span></div><div><b class="num${prs?' ok':''}">${prs}</b><span>שיאים</span></div></div>
   ${extra.map(()=>'<div class="f-new"></div>').join('')}<button class="btn brass" id="finOk">יאללה, מקלחת</button>`;
  $('finT').textContent=line('fin');$('finS').textContent=line('finSub');
  document.querySelectorAll('.f-new').forEach((e,i)=>e.textContent=extra[i]);
  $('shout').classList.remove('on');finFocus=document.activeElement;$('finale').hidden=false;$('finale').scrollTop=0;document.body.style.overflow='hidden';
  countUp($('finN'),n);countUp($('finX'),dayXp(k));buzz([60,50,60,50,160]);
  burst(innerWidth/2,innerHeight*.35,140,16);[350,750,1200].forEach((t,i)=>setTimeout(()=>{if(!$('finale').hidden)burst(innerWidth*[.2,.8,.5][i],innerHeight*.3,70,12)},t));
  $('finOk').onclick=closeFinale;$('finOk').focus({preventScroll:true})}
function closeFinale(){if($('finale').hidden)return;$('finale').hidden=true;document.body.style.overflow='';if(finFocus)finFocus.focus({preventScroll:true})}
