import {model,project,palette} from './model.mjs';
const $=id=>document.getElementById(id);
const canvas=$('city'),ctx=canvas.getContext('2d');
const small=matchMedia('(max-width:660px)');
const motion=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
let data;
try{
  const res=await fetch('./calendar.json');
  if(!res.ok) throw Error('calendar');
  data=model(await res.json());
}catch(e){
  $('hint').textContent='日历暂时无法加载，请刷新页面重试。';
  throw e;
}
const today=data.at(-1);
let width,height,ratio,scale,items,blocks,selected,peak;
let recent=small.matches, yaw=.28, tilt=.58, zoom=1, spinning=false;
let geometryDirty=true,dirty=true;
const stars=Array.from({length:148},()=>[Math.random(),Math.random(),Math.random()*7,Math.random()+.3]);
document.querySelectorAll('.legend i').forEach((el,i)=>el.style.background=palette[i][0]);
if(navigator.maxTouchPoints)$('hint').textContent='拖动旋转　·　双指缩放　·　点选日期';
function select(day){
  selected=day;
  $('date').dateTime=$('date').textContent=day.date;
  $('weekday').textContent='周'+'日一二三四五六'[day.z];
  $('counter').textContent=day.count+' 次贡献';
  $('prev').disabled=day===items[0];
  $('next').disabled=day===today;
  geometryDirty=true;
}
function reset(){
  yaw=recent ? .52 : .26;tilt=recent ? .61 : .57;zoom=1;
  spin(false);adjustZoom(1);geometryDirty=true;
}
function switchRange(short){
  recent=short;
  items=data.filter(d=>!short||d.x>today.x-13);
  peak=items.reduce((a,b)=>a.count>b.count?a:b);
  $('year').setAttribute('aria-pressed',!short);
  $('recent').setAttribute('aria-pressed',short);
  $('range').textContent=items[0].date.replaceAll('-','.')+' — '+today.date.replaceAll('-','.');
  $('total').textContent=items.reduce((n,d)=>n+d.count,0);
  $('active').textContent=items.filter(d=>d.count).length;
  $('peak').textContent=peak.count;
  reset();select(peak);
}
function spin(value){
  spinning=value;
  $('spin').setAttribute('aria-pressed',value);
}
function adjustZoom(amount){
  zoom=clamp(zoom*amount,1,5);
  $('less').disabled=zoom<=1;
  $('more').disabled=zoom>=5;
  geometryDirty=true;
}
function step(n){
  const idx=clamp(selected.i+n,items[0].i,today.i);
  select(data[idx]);
}
$('year').onclick=()=>switchRange(false);
$('recent').onclick=()=>switchRange(true);
$('goPeak').onclick=()=>select(peak);
$('prev').onclick=()=>step(-1);
$('next').onclick=()=>step(1);
$('reset').onclick=()=>{reset();adjustZoom(1)};
$('spin').onclick=()=>spin(!spinning);
$('less').onclick=()=>adjustZoom(1/1.32);
$('more').onclick=()=>adjustZoom(1.32);
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const dir={ArrowRight:1,ArrowLeft:-1,ArrowUp:-7,ArrowDown:7}[e.key];
  if(dir){step(dir);e.preventDefault()}
  if(e.key==='+'||e.key==='=') adjustZoom(1.2);
  if(e.key==='-')adjustZoom(1/1.2);
});
switchRange(recent);
function layout(){
  const all=project(items,yaw,tilt,1,0,0,items[0].x);
  const xs=[],ys=[];
  for(const b of all)for(const [x,y] of b.outline){xs.push(x);ys.push(y)}
  const x1=Math.min(...xs),x2=Math.max(...xs),y1=Math.min(...ys),y2=Math.max(...ys);
  scale=Math.min((width-30)/(x2-x1),(height-94)/(y2-y1));
  const main=all.find(b=>b.day===selected);
  const dx=width/2-scale*(x2+x1)/2-(zoom-1)*scale*main.top[0];
  const dy=(height-6)/2-scale*(y2+y1)/2-(zoom-1)*scale*(main.top[1]+main.base[1])/2;
  scale*=zoom;
  blocks=project(items,yaw,tilt,scale,dx,dy,items[0].x);
  geometryDirty=false;
}
function polygon(points,fill,stroke,line=1){
  ctx.beginPath();
  for(const p of points)ctx.lineTo(...p);
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}
}
function halo(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function light(x,y,r,color){
  polygon([[x-r,y],[x-r*.2,y-r*.2],[x,y-r*1.42],[x+r*.2,y-r*.2],[x+r,y],[x+r*.2,y+r*.2],[x,y+r*1.42],[x-r*.2,y+r*.2]],color);
}
function draw(t){
  if(geometryDirty)layout();
  ctx.clearRect(0,0,width,height);
  for(const [x,y,phase,r] of stars){
    ctx.globalAlpha=.4+.25*Math.sin(t*.86+phase);
    ctx.fillStyle='#eee7ff';
    ctx.fillRect(x*width,y*(height-46),r,r);
  }
  ctx.globalAlpha=1;
  const sel=blocks.find(b=>b.day===selected);
  const [sx,sy]=sel.top;
  for(const {day,base:[x,y]} of blocks){
    if(day.count)halo(x,y,scale*1.35,day.color[2]+'60');
  }
  for(const b of blocks){
    const {day:d,faces:[side,front,top],top:[x,y],base}=b;
    if(x<-scale||x>width+scale||base[1]<-scale||y>height+scale)continue;
    const c=d.color,h=base[1]-y;
    const active=d===selected;
    for(const [i,face] of [side,front].entries()){
      let fill=c[i+1];
      if(d.count){
        const gradient=ctx.createLinearGradient(0,y,0,base[1]);
        gradient.addColorStop(0,c[i+1]);gradient.addColorStop(1,i?'#473376':'#201943');
        fill=gradient;
      }
      polygon(face,fill,active?'#fff4cc':'#17133366',.8);
      const [a,b]=face;
      if(d.count&&Math.abs(b[0]-a[0])>4&&h>7){
        const rows=clamp(Math.floor(h/5),2,38);
        const cols=clamp(Math.floor(Math.abs(b[0]-a[0])/4),1,9);
        for(let j=1;j<rows;j++){
          for(let k=0;k<cols;k++){
            const u=(k+.5)/cols;
            const bright=(j*17+k*37+d.i)%9<3;
            ctx.fillStyle=bright?c[3]+'bc':c[1]+'ba';
            ctx.fillRect(a[0]+u*(b[0]-a[0])-1,a[1]+u*(b[1]-a[1])+j*h/rows-1,2.1,1.5);
          }
        }
      }
    }
    polygon(top,active?'#fff9da':c[0],active?'#ffffff':c[3],active?1.9:.8);
    const scan=(t*.1%1)*1.4-.2;
    const u=(d.x-items[0].x)/(today.x-items[0].x);
    if(!motion.matches&&Math.abs(scan-u)<.08){
      ctx.globalAlpha=.42*(1-Math.abs(scan-u)/.08);
      polygon(top,'#a0ebff');ctx.globalAlpha=1;
    }
  }
  const marker=sy-22-2*Math.sin(t*2.1);
  ctx.beginPath();ctx.moveTo(sx,marker);ctx.lineTo(sx,sy);
  ctx.strokeStyle='#fff4c7';ctx.lineWidth=1.35;ctx.stroke();
  halo(sx,marker,30,'#ffb77fb0');light(sx,marker,7,'#fff3b7');
  ctx.beginPath();ctx.ellipse(sx,sy,scale*.61,scale*.61*Math.sin(tilt),0,0,Math.PI*2);
  ctx.strokeStyle='#fff1ad';ctx.stroke();
  dirty=false;
}
let last=0;
function loop(ms){
  if(width && height && (ms-last>=32||dirty||geometryDirty)){
    if(spinning){yaw+=Math.min(ms-last,80)*.00025;geometryDirty=true}
    if(!motion.matches||dirty||geometryDirty)draw(motion.matches?0:ms/1000);
    last=ms;
  }
  requestAnimationFrame(loop);
}
new ResizeObserver(()=>{
  width=canvas.clientWidth;height=canvas.clientHeight;
  ratio=Math.min(2,window.devicePixelRatio||1);
  canvas.width=width*ratio;canvas.height=height*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.lineJoin='round';geometryDirty=true;
  draw(0);
}).observe(canvas);
requestAnimationFrame(loop);
function pick(x,y){
  for(let i=blocks.length-1;i>=0;i--){
    const b=blocks[i];
    for(const face of b.faces){
      ctx.beginPath();for(const p of face)ctx.lineTo(...p);ctx.closePath();
      if(ctx.isPointInPath(x*ratio,y*ratio))return b.day;
    }
  }
}
const touches=new Map();
let drag=false,start,dist=0;
const distance=()=>{const [a,b]=touches.values();return Math.hypot(a[0]-b[0],a[1]-b[1])};
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  const point=[e.clientX,e.clientY];
  touches.set(e.pointerId,point);
  if(touches.size===1){start=point;drag=false}
  if(touches.size===2){dist=distance();drag=true}
};
canvas.onpointermove=e=>{
  if(!touches.has(e.pointerId))return;
  const [x,y]=touches.get(e.pointerId);
  touches.set(e.pointerId,[e.clientX,e.clientY]);
  if(touches.size===2){
    const d=distance();if(dist>0)adjustZoom(d/dist);dist=d;return;
  }
  if(!drag&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<4)return;
  drag=true;spin(false);yaw+=(e.clientX-x)*.007;
  tilt=clamp(tilt+(e.clientY-y)*.005,.13,1.5);geometryDirty=true;
};
canvas.onpointerup=e=>{
  touches.delete(e.pointerId);
  if(drag)return;
  const d=pick(e.offsetX,e.offsetY);if(d)select(d);
};
canvas.onpointercancel=e=>touches.delete(e.pointerId);
canvas.addEventListener('wheel',e=>{
  e.preventDefault();adjustZoom(Math.exp(-e.deltaY*.0015));
},{passive:false});
