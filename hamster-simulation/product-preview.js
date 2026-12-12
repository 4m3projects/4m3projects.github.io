/* Lightweight, rotatable 3D product drawings. No WebGL, assets or network calls. */
const HamsterPreview=(()=>{
'use strict';
const NS='http://www.w3.org/2000/svg';
function svg(tag,attrs){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;}
function model(p,s,H,legs){
 const faces=[],wood='#bc8b55',edge='#875b3c',sand='#f3d9a1',green='#829a80';
 const poly=(ps,fill)=>faces.push({ps,fill});
 const cube=(x,y,z,w,d,h,fill=wood)=>{
  const a=[x,y,z],b=[x+w,y,z],c=[x+w,y+d,z],e=[x,y+d,z],top=v=>[v[0],v[1],v[2]+h];
  for(const [u,v] of [[a,b],[b,c],[c,e],[e,a]])poly([u,v,top(v),top(u)],fill);
  poly([a,b,c,e].map(top),fill);
 };
 const rim=(w,d,z,h,fill=wood,t=2)=>{
  cube(-w/2,-d/2,z,w,t,h,fill);cube(-w/2,d/2-t,z,w,t,h,fill);
  cube(-w/2,-d/2+t,z,t,d-t*2,h,fill);cube(w/2-t,-d/2+t,z,t,d-t*2,h,fill);
 };
 const circle=(r,y,z,n=28)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*2*Math.PI)*r,y,z+Math.sin(i/n*2*Math.PI)*r]);
 const cyl=(r,depth,z,[side,cap],back=true)=>{
  const a=circle(r,-depth/2,z),b=circle(r,depth/2,z);
  if(back)poly(b,cap);
  for(let i=0;i<a.length;i++){const j=(i+1)%a.length;poly([a[i],a[j],b[j],b[i]],side);}
 };
 const key=p.key, dsz=H.itemSize(s,key);
 let [w,d]=p.offer?.size||p.diameter&&[p.diameter,14]||p.sandSize&&H.sandOptions[p.sandSize].size||dsz||[28,20];
 if(p.sandSize==='zone')[w,d]=[s.length,s.width/3];
 let z=0;
 if(legs){
  z=15;
  for(const x of [-w/2+1,w/2-3])for(const y of [-d/2+1,d/2-3])cube(x,y,0,2,2,z,edge);
  cube(-w/2,-d/2,z-.8,w,d,.8,edge);
 }
 if(p.offer){
  const h=p.offer.size[2];cube(-w/2,-d/2,0,w,d,2,edge);
  rim(w,d,2,h-2,'#b5dbce55',1.8);
  rim(w,d,h-1,2.4,green,2);
  for(let x=-w/2+3;x<w/2-2;x+=w/19)cube(x,-d/2+2,h,.5,d-4,.5,'#879c88');
 }else if(key==='wheel'){
  const r=(p.diameter||s.diameter)/2,h=z+r+3;cyl(r,d,h,[p.reject?'#c29762':'#bc8b55','#9a775c']);
  if(p.reject){
   for(let i=0;i<8;i++){const k=i*Math.PI/4,w=Math.cos(k)*r*.9,t=Math.sin(k)*r*.9;poly([[w-1,-d/2,h+t],[w+1,-d/2,h+t],[w+1,-d/2,h],[w-1,-d/2,h]],edge);}
  }else{
   const a=circle(r,-d/2,h),b=circle(r-1.6,-d/2-.2,h);
   for(let i=0;i<a.length;i++){const j=(i+1)%a.length;poly([a[i],a[j],b[j],b[i]],'#e4b979');}
  }
  cube(-w/2,d/2-2,z,w,4,2,edge);cube(-1,d/2-.7,z,2,2,r+4,wood);
 }else if(key==='water'){
  const radial=(r,h)=>Array.from({length:28},(_,i)=>[Math.cos(i/28*2*Math.PI)*r,Math.sin(i/28*2*Math.PI)*r,h]);
  const base=radial(4.4,0),top=radial(6,3),inner=radial(4.9,3),surface=radial(4.4,2.1);
  poly(surface,'#a1cfdf');
  for(let i=0;i<base.length;i++){const j=(i+1)%base.length;
   poly([base[i],base[j],top[j],top[i]],'#4e8190');
   poly([top[i],top[j],inner[j],inner[i]],'#81a7b0');
   poly([inner[i],inner[j],surface[j],surface[i]],'#5c94a7');
  }
 }else if(key.startsWith('sand')||key==='digbox'){
  const h=key==='digbox'?8:Math.max(4,H.sandOptions[p.sandSize]?.depth||5);
  rim(w,d,z,h,wood,1.6);
  cube(-w/2+1.6,-d/2+1.6,z,w-3.2,d-3.2,h-1.4,sand);
  if(p.covered){
   for(const x of [-w/2+.5,w/2-2])for(const y of [0,d/2-2])cube(x,y,z+h,1.5,1.5,8,edge);
   cube(-w/2,0,z+h+8,w,d/2,1.1,'#c8945d');
  }
 }else if(key==='house'||key.startsWith('hide')||key==='cork'){
  const h=key==='house'?11:8,fill=key==='house'?wood:key==='cork'?'#9f7040':'#b97966';
  const ww=w/2-3;
  cube(-w/2,-d/2,z,ww,d,h-1,fill);cube(3,-d/2,z,ww,d,h-1,fill);
  cube(-3,0,z,6,d/2,h-1,fill);
  const slit=key==='house'?3:0;
  if(slit){cube(-w/2,-d/2,z+h-1,w,d/2-.5,1,fill);cube(-w/2,4,z+h-1,w,d/2-4,1,fill);cube(-w/2,-.5,z+h-1,w/2-slit,4.5,1,fill);cube(slit,-.5,z+h-1,w/2-slit,4.5,1,fill);}
  else cube(-w/2,-d/2,z+h-1,w,d,1,fill);
 }else if(key==='hazel'){
  cube(-w/2,-1,z,w,2,2,'#916648');cube(-5,-d/2,z+.5,1.3,d,1.2,'#9b7955');
 }else if(key==='ceramic'||key==='slate'){
  cube(-w/2,-d/2,z,w,d,1.3,key==='ceramic'?'#e1ddc7':'#6d7980');
 }else if(key==='coolbox'){
  cube(-w/2,-d/2,0,w,d,12,'#617e88');cube(-w/2-1,-d/2-1,12,w+2,d+2,2,'#adced4');cube(-4,-d/2-1,9,8,2,2,'#344e5b');
 }else{
  cube(-w/2,-d/2,0,w,d,8,key==='food'?'#ad8e64':'#dac8a4');
  cube(-w/2+1,-d/2+1,8,w-2,d-2,2,key==='food'?'#d9b677':'#efe2c5');
 }
 return faces;
}
function create(p,s,H,el,button){
 const wrap=el('div',undefined,'product-visual');
 const chart=svg('svg',{viewBox:'0 0 300 145',role:'img','aria-label':'Drehbares 3D-Modell: '+p.name});
 wrap.append(chart);
 const controls=el('div',undefined,'product-visual-tools');
 let angle=.55,legs=H.heavy.includes(p.key);
 const turn=n=>{angle+=n;draw();};
 const left=button('↶',()=>turn(-Math.PI/8)),right=button('↷',()=>turn(Math.PI/8));
 left.setAttribute('aria-label','Produkt nach links drehen');right.setAttribute('aria-label','Produkt nach rechts drehen');
 controls.append(left,el('span','3D-Vorschau'),right);
 if(legs){
  const toggle=button('Stützen zeigen',()=>{legs=!legs;toggle.setAttribute('aria-pressed',String(legs));draw();});
  toggle.setAttribute('aria-pressed','true');controls.append(toggle);
 }
 wrap.append(controls);
 function draw(){
  const c=Math.cos(angle),sn=Math.sin(angle),tilt=.57,co=Math.cos(tilt),si=Math.sin(tilt);
  const project=([x,y,z])=>[c*x-sn*y,(sn*x+c*y)*si-z*co,(sn*x+c*y)*co+z*si];
  const visible=model(p,s,H,legs).map(f=>({...f,points:f.ps.map(project)})).map(f=>({...f,dist:f.points.reduce((n,a)=>n+a[2],0)/f.points.length})).sort((a,b)=>a.dist-b.dist);
  const pts=visible.flatMap(f=>f.points),xs=pts.map(pt=>pt[0]),ys=pts.map(pt=>pt[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const scale=Math.min(244/(maxX-minX||1),123/(maxY-minY||1)),cx=(maxX+minX)/2,cy=(maxY+minY)/2;
  chart.replaceChildren(svg('ellipse',{cx:150,cy:135,rx:Math.min(96,(maxX-minX)*scale*.47),ry:6,fill:'#314b3755'}));
  for(const f of visible)chart.append(svg('polygon',{points:f.points.map(([x,y])=>[(150+(x-cx)*scale).toFixed(2),(70+(y-cy)*scale).toFixed(2)].join(',')).join(' '),fill:f.fill,stroke:'#56452b66','stroke-width':.55,'stroke-linejoin':'round'}));
 }
 let drag=null;
 chart.addEventListener('pointerdown',e=>{drag={x:e.clientX,id:e.pointerId};chart.setPointerCapture(e.pointerId);});
 chart.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){turn((e.clientX-drag.x)*.018);drag.x=e.clientX;}});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])chart.addEventListener(type,()=>{drag=null;});
 draw();return wrap;
}
return {create};
})();
