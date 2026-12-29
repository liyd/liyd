// World coordinates: weeks along X, weekdays along Z, height along Y.
export const palette = [
  ['#322e62','#1c1b43','#24214f','#514985'],
  ['#91f6ff','#1776a4','#38b7ce','#c7ffff'],
  ['#a3afff','#4245b4','#6b75ec','#cfdeff'],
  ['#e3abff','#743bbb','#b96aff','#fbe0ff'],
  ['#ffaccd','#b33d88','#ff649b','#ffe2eb'],
  ['#ffedb4','#e26648','#ff975f','#fffbd8']
];
export const tier = n => n===0?0:n===1?1:n<4?2:n<7?3:n<12?4:5;
export function model(days) {
  const max = Math.max(1,...days.map(d=>d.count));
  const start = new Date(days[0].date+'T00:00:00Z').getUTCDay();
  return days.map(({date,count},i)=>({
    i,date,count,x:Math.floor((i+start)/7),z:(i+start)%7,
    height:count ? .68+7.7*Math.pow(count/Math.max(18,max),.69):.22,
    color:palette[tier(count)]
  }));
}
export function project(data,yaw,tilt,scale,originX,originY,focus=0) {
  const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.sin(tilt),b=Math.cos(tilt);
  const signX=s>0?-1:1, signZ=c>0?1:-1;
  function screen(x,z,h) {
    return [originX+scale*(c*(x-focus)+s*z),originY+scale*(a*(c*z-s*(x-focus))-b*h)];
  }
  return data.map(day=>{
    const {x,z,height:h}=day;
    const u=.435*signX,v=.435*signZ;
    const at=(ox,oz,k)=>screen(x+ox,z+oz,k);
    const A=at(-u,-v,h),B=at(u,-v,h),C=at(u,v,h),D=at(-u,v,h);
    const E=at(u,-v,0),F=at(u,v,0),G=at(-u,v,0);
    return {day,depth:c*z-s*x,top:screen(x,z,h),base:screen(x,z,0),
      faces:[[B,C,F,E],[C,D,G,F],[A,B,C,D]],outline:[A,B,E,F,G,D]};
  }).sort((l,r)=>l.depth-r.depth);
}
