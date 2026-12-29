import {readFileSync,writeFileSync} from 'node:fs';
import {model,project,palette} from './model.mjs';
import assert from 'node:assert/strict';

// Parse only the same anonymous calendar seen by signed-out visitors.
const html=readFileSync(process.argv[2],'utf8');
const totals=html.match(/>\s*([\d,]+)\s+contributions?\s+in the last year/i);
assert(totals,'Unexpected GitHub calendar heading');
const total=Number(totals[1].replaceAll(',',''));
const counts=new Map();
for(const [,id,n] of html.matchAll(/<tool-tip [^>]*for="(contribution-day-component-[\d-]+)"[^>]*>(No|[0-9,]+) contributions? on /gi)){
  counts.set(id,n==='No'?0:Number(n.replaceAll(',','')));
}
const days=Array.from(html.matchAll(/data-date="([\d-]+)"[^>]*?id="(contribution-day-component-[\d-]+)"/g),
  ([,date,id])=>({date,count:counts.get(id)})).sort((a,b)=>a.date.localeCompare(b.date));
assert(days.length>=365&&days.length<=373,'Incomplete calendar');
for(const [i,{date,count}] of days.entries()){
  assert(/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isSafeInteger(count)&&count>=0);
  if(i)assert.equal(Date.parse(date)-Date.parse(days[i-1].date),86400000);
}
assert.equal(days.reduce((n,d)=>n+d.count,0),total);
const data=model(days),last=data.at(-1);
const active=data.filter(d=>d.count).length,peak=Math.max(...data.map(d=>d.count));
const size=1140/(last.x*Math.cos(.208)+6*Math.sin(.208));
const provisional=project(data,.208,.59,size,55,294);
const shift=Math.max(0,41-Math.min(...provisional.map(b=>b.top[1])));
const blocks=project(data,.208,.59,size,55,294+shift);
const path=pts=>'M'+pts.map(p=>p.map(n=>+n.toFixed(1)).join(',')).join('L')+'Z';
const fmt=n=>n.toFixed(1);
let seed=657;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
let out=[];
const add=s=>out.push(s);
add(`<svg xmlns="http://www.w3.org/2000/svg" width="1260" height="438" viewBox="0 0 1260 438" role="img" aria-labelledby="title">
<title id="title">liyd · ${total} contributions · ${active} active days · ${days[0].date} – ${last.date}</title>
<defs>
<linearGradient id="night" x2=".2" y2="1"><stop stop-color="#100e28"/><stop offset=".65" stop-color="#211942"/><stop offset="1" stop-color="#100f29"/></linearGradient>
<radialGradient id="halo"><stop stop-color="#9160ec" stop-opacity=".36"/><stop offset="1" stop-color="#6736bc" stop-opacity="0"/></radialGradient>
<radialGradient id="flame"><stop stop-color="#ffeebe" stop-opacity=".85"/><stop offset=".25" stop-color="#ff925b" stop-opacity=".42"/><stop offset="1" stop-color="#ff7052" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x2="0" y2="1"><stop stop-color="#fff1cd" stop-opacity="0"/><stop offset="1" stop-color="#fff4e6" stop-opacity=".9"/></linearGradient>
<style>
text{font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace}
.label{fill:#c1bce6;font-size:17px;letter-spacing:2px}
@keyframes wave{0%,11%,100%{opacity:0}4%{opacity:.64}}
@keyframes twinkle{0%,100%{opacity:.22}50%{opacity:1}}
@keyframes pulse{0%,100%{opacity:.45}50%{opacity:1}}
.wave{animation:wave 9s linear infinite;opacity:0}.spark{animation:twinkle 4s ease-in-out infinite}.pulse{animation:pulse 3.6s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.spark,.wave,.pulse{animation:none}}
</style>
</defs>
<rect width="1260" height="438" rx="19" fill="url(#night)"/>
<ellipse cx="938" cy="194" rx="485" ry="230" fill="url(#halo)"/>
<ellipse cx="220" cy="325" rx="405" ry="172" fill="url(#halo)" opacity=".42"/>`);
add(`<g class="pulse" opacity=".58"><path d="M600 123l162 -74" stroke="url(#beam)" stroke-width="1.7"/><circle cx="600" cy="123" r="2.2" fill="#ffe2ad"/><animateTransform attributeName="transform" type="translate" values="100 -45; -175 80; -175 80" keyTimes="0;0.17;1" dur="10s" repeatCount="indefinite"/><animate attributeName="visibility" values="visible;hidden;hidden" keyTimes="0;0.17;1" dur="10s" repeatCount="indefinite"/></g>`);
for(let i=0;i<172;i++){
  const x=Math.floor(random()*1244)+8,y=Math.floor(random()*420)+9;
  if(x<490&&y<161||x>729&&y>322)continue;
  if(i%11===0)add(`<path class="spark" style="animation-delay:-${fmt(random()*4)}s" d="M${x} ${y-4}l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#ffe1cc"/>`);
  else add(`<circle cx="${x}" cy="${y}" r="${i%4===0?1.3:.72}" fill="#c7ccff" opacity="${fmt(.17+random()*.55)}"/>`);
}
const big=total.toLocaleString('en-US');
const gap=54+big.length*46+24;
add(`<text x="50" y="100" font-size="76" font-weight="700" fill="#fff2d8">${big}</text>
<text x="${gap}" y="66" fill="#ffc39f" font-size="22" letter-spacing="2.4" font-weight="bold">CONTRIBUTIONS</text>
<text x="${gap}" y="97" class="label" style="letter-spacing:.6px">${days[0].date.replaceAll('-','.')} — ${last.date.replaceAll('-','.')}</text>
<text x="55" y="143" font-size="19" fill="#d4cef5">${active} active days<tspan fill="#8e84ba">&#160;·&#160;</tspan>${peak} in one day</text>`);
for(const b of blocks){
 const {day:d,base:[x,y]}=b;
 if(d.count)add(`<ellipse cx="${fmt(x)}" cy="${fmt(y+3)}" rx="24" ry="13" fill="${d.color[2]}" opacity=".14"/>`);
}
const sweep=Array.from({length:last.x+1},()=>[]);
for(const {day:d,faces:[side,front,top],top:[x,y],base} of blocks){
 const c=d.color;
 const h=base[1]-y;
 if(d.count>0){
   if(d.count===peak)add(`<circle class="pulse" cx="${fmt(x)}" cy="${fmt(y)}" r="68" fill="url(#flame)"/>`);
   add(`<path d="${path(side)}" fill="${c[1]}"/><path d="${path(front)}" fill="${c[2]}"/>`);
   const strip=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   for(let k=5;k<h-3;k+=5){
      const p=strip(front[0],front[1],.12);
      add(`<path d="M${fmt(p[0])} ${fmt(p[1]+k)}l15 -1.8" stroke="${k%15===0?c[3]:c[1]}" stroke-width="1.45" stroke-dasharray="2.6 1.7" opacity=".68"/>`);
   }
   add(`<path d="M${fmt(front[0][0])} ${fmt(front[0][1])}v${fmt(h)}" stroke="${c[3]}" opacity=".65"/>`);
 }else add(`<path d="${path(side)+path(front)}" fill="#1a183b"/>`);
 add(`<path d="${path(top)}" fill="${c[0]}" stroke="${c[3]}" stroke-width="${d.count?1.15:.72}"/>`);
 if(d.count===peak&&peak>0&&y>32) add(`<path d="M${fmt(x)} ${fmt(y-29)}v29" stroke="url(#beam)" stroke-width="1.6"/><path class="pulse" d="M${fmt(x)} ${fmt(y-31)}l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z" fill="#ffe5a6"/>`);
 sweep[d.x].push(path(top));
}
for(const [i,p] of sweep.entries())add(`<path class="wave" style="animation-delay:${fmt(-8.9+i*.125)}s" fill="#b7efff" d="${p.join('')}"/>`);
let lastMonth=-5;
for(const d of data){
 if(!d.date.endsWith('-01')||d.x-lastMonth<4||d.x>last.x-2) continue;
 const x=55+size*(d.x*Math.cos(.208)+6*Math.sin(.208)),y=294+shift+size*Math.sin(.59)*(6*Math.cos(.208)-d.x*Math.sin(.208));
 const month=new Date(d.date).toLocaleString('en-US',{month:'short',timeZone:'UTC'});
 add(`<text x="${fmt(x)}" y="${fmt(y+33)}" fill="#b6acd8" font-size="16" text-anchor="middle">${month}</text>`);
 lastMonth=d.x;
}
add('<text x="1207" y="390" text-anchor="end" class="label" style="letter-spacing:1.2px">OPEN 3D VIEW  ↗</text>');
for(let i=0;i<6;i++)add(`<rect x="${858+i*23}" y="375" width="17" height="17" rx="3" fill="${palette[i][0]}"/>`);
add('</svg>');
writeFileSync(new URL('calendar.json',import.meta.url),JSON.stringify(days)+'\n');
writeFileSync(new URL('city.svg',import.meta.url),out.join('\n')+'\n');
console.log({total,active,peak,through:last.date});
