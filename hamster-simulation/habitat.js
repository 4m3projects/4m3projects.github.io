/* Dedicated, dependency-free observation scene. World coordinates are enclosure centimetres. */
window.HamsterHabitat=(()=>{
'use strict';
const NS='http://www.w3.org/2000/svg', H=window.HamsterHome;
const node=(tag,a={})=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);return n;};
const svg=document.querySelector('#habitat-scene'), status=document.querySelector('#habitat-status');
const enter=document.querySelector('#habitat-house'), turn=document.querySelector('#habitat-turn');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let state, view='3d', yaw=0, frame=0, started=0, elapsed=0, location, from, to, phase, facing=1, goal=0, house, project, animal;
let waypoints=[], furnishing=[], renderedFittings=[], route=[], afterRoute=null, act=null, pendingDoor=false;
// Echte 3D-Ansicht (three.js) wird erst beim ersten Öffnen von „3D“ geladen. Ohne WebGL bleibt die gezeichnete 3D-Ansicht.
const box3d=document.querySelector('#habitat-3d'), cameraTools=document.querySelector('#habitat-camera');
const pan=document.querySelector('#habitat-pan'), cameraReset=document.querySelector('#habitat-camera-reset');
let schieben=false;
function setPan(on){
 schieben=on;pan.setAttribute('aria-pressed',String(on));real3d?.panMode(on);
}
let real3d=null, loading3d=null, real3dFailed=false;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const inset=(o,x,y=x)=>[[o.left+x,o.back+y],[o.right-x,o.back+y],[o.right-x,o.front-y],[o.left+x,o.front-y]];
function geometry(){
 const L=state.length,W=state.width,z=state.depth;
 return state.slots.flatMap((id,i)=>{
  if(!id)return [];
  const footprint=H.footprint(state,id,i)||[i], xs=footprint.map(k=>k%4),ys=footprint.map(k=>Math.floor(k/4));
  const l=L/4*Math.min(...xs),r=L/4*(1+Math.max(...xs)),t=W/3*Math.min(...ys),b=W/3*(1+Math.max(...ys));
  const [ww,dd]=H.itemSize(state,id)||(id==='sand'?[r-l,b-t]:[12,12]);
  const w=Math.min(r-l-2,ww),d=Math.min(b-t-2,dd),x=(l+r)/2,y=(t+b)/2;
  return [{id,x,y,w,d,h:id==='house'?6:id==='digbox'?8:id.startsWith('sand')?3:4,z,
    left:x-w/2,right:x+w/2,back:y-d/2,front:y+d/2}];
 });
}
function display(){
 if(!state)return;
 const L=state.length,W=state.width,Z=state.depth;
 const flat=view==='2d',a=flat?0:yaw;
 const c=Math.cos(a),s=Math.sin(a);
 project=(x,y,z=Z)=>{
  const xx=x-L/2, yy=y-W/2;
  return [c*xx-s*yy,(s*xx+c*yy)*(flat?1:.64)-(flat?0:(z-Z)*.80)];
 };
 const corners=[[0,0],[L,0],[L,W],[0,W]];
 const extrema=corners.flatMap(([x,y])=>[project(x,y,0),project(x,y,Z+16)]);
 const xs=extrema.map(p=>p[0]),ys=extrema.map(p=>p[1]), minX=Math.min(...xs)-10,maxX=Math.max(...xs)+10;
 const minY=Math.min(...ys)-8,maxY=Math.max(...ys)+8;
 svg.setAttribute('viewBox',[minX,minY,maxX-minX,maxY-minY].join(' '));
 svg.replaceChildren();
 const defs=node('defs');
 const gradients={
  deck:['#f5e1b8','#c99861'], sand:['#faf0c8','#ddbd7a'], wood:['#dca969','#a76b43'],
  glass:['#dcfff5','#78b9ad'], oak:['#a7734b','#5b382e'], floor:['#fff0ce','#d3ac75']
 };
 for(const [id,stops] of Object.entries(gradients)){
  const g=node('linearGradient',{id:'h-'+id,x2:'.25',y2:'1'});stops.forEach((value,i)=>g.append(node('stop',{offset:i,'stop-color':value})));defs.append(g);
 }
 svg.append(defs);
 const poly=(points,fill,attrs={})=>node('polygon',{points:points.map(p=>project(...p).join(',')).join(' '),fill,...attrs});
 const p=(x,z=Z)=>x.map(v=>[...v,z]);
 const line=(a,b,color,width=.6,opacity=1)=>{
  const [x1,y1]=project(...a),[x2,y2]=project(...b);
  return node('line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,opacity,'stroke-linecap':'round'});
 };
 const face=(a,b,base,top,fill,props)=>poly([[...a,base],[...b,base],[...b,top],[...a,top]],fill,props);
 const cx=(x,y,z,rx,ry,fill,attrs={})=>{const [cx,cy]=project(x,y,z);return node('ellipse',{cx,cy,rx,ry,fill,...attrs});};
 svg.append(cx(L/2,W/2,0,L*.54,W*(flat?.54:.38),'#142d27',{opacity:.28}));
 if(!flat){
  for(const [start,end] of [[corners[0],corners[1]],[corners[0],corners[3]]]){
   svg.append(face(start,end,0,Z+12,'url(#h-glass)',{opacity:.33,stroke:'#6f9e94','stroke-width':.45}),line([...start,Z+12],[...end,Z+12],'#dcf8ed',.85,.85));
  }
 }
 svg.append(poly(p(corners),'url(#h-floor)',{'stroke':'#926e4e','stroke-width':1.3,'stroke-linejoin':'round'}));
 let seed=2179;
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 for(let i=0;i<240;i++){
  const x=2+rand()*(L-4),y=2+rand()*(W-4),len=.5+rand()*2.2;
  svg.append(line([x,y,Z],[Math.min(L-1,x+len),Math.min(W-1,y+rand()*.95),Z],i%4===0?'#976442':'#fff3d3',i%3===0?.6:.35,.56));
 }
 const fittings=geometry();furnishing=fittings;
 house=fittings.find(o=>o.id==='house');
 const fit=state.slots.some(Boolean);
 const entrance=house?hatch(house):null;
 if(!location){
  const preferred={x:L*.14,y:W-1.6,z:Z};
  location=preferred;
  if(blocked(preferred.x,preferred.y)){
   let nearest=Infinity;
   for(const candidate of grid().cells){
    if(blocked(candidate.x,candidate.y))continue;
    const dist=(candidate.x-preferred.x)**2+(candidate.y-preferred.y)**2;
    if(dist<nearest){nearest=dist;location=candidate;}
   }
  }
  waypoints=[{x:L*.15,y:W*.77},{x:L*.72,y:W*.8},{x:L*.81,y:W*.26},{x:L*.32,y:W*.33}];
  // Zwischendurch läuft der Hamster ins Laufrad und wälzt sich im Sand.
  const visits=fittings.filter(o=>o.id==='wheel'||o.id.startsWith('sand')).map(o=>({act:o.id}));
  waypoints.splice(1,0,...visits.slice(0,1));waypoints.splice(4,0,...visits.slice(1,2));
  if(entrance)waypoints.push({...entrance,door:true});
 }
 let petLayer=null;
 const bowl=(g,x,y,z)=>{
  if(!flat)g.append(cx(x,y,z+.25,2.85,1.35,'#47736d'));
  g.append(cx(x,y,z+(flat?0:.65),2.85,flat?2.55:1.55,'#c7e9dd',{stroke:'#376961','stroke-width':.42}),
    cx(x,y,z+(flat?0:.65),2.15,flat?1.83:1.10,'#78bcc4'));
 };
 const art=(o)=>{
  const {id,x,y,w,d,left,back,front}=o;
  const g=node('g',{'data-furniture':id,'data-depth':project(x,y)[1]});
  if(id==='house'){
   const roof=inset(o,.6),top=Z+(flat?0:.22), rim=hatch(o);
   g.setAttribute('data-placement','buried');
   g.append(poly(p(roof,top),'url(#h-wood)',{stroke:'#8f5e3b','stroke-width':.68}));
   for(let j=1;j<5;j++)g.append(line([left+j*w/5,back+.8,top],[left+j*w/5,front-.8,top],'#805237',.36,.62));
   g.append(cx(rim.x,rim.y,top,3.55,flat?3.15:2.08,'#40281e',{stroke:'#f1c48a','stroke-width':.80,'data-house-entrance':'top'}));
   if(state.waterOnHouse){
    const deck=node('g',{'data-roof-bowl':''});
    bowl(deck,o.right-4,back+3.8,top);g.append(deck);
   }
  }else if(id.startsWith('sand')||id==='digbox'){
   const dig=id==='digbox', fill=dig?'#ce935a':'url(#h-sand)';
   const lip=Z+(flat?0:.32),floor=Z-(flat?0:dig?.85:.55);
   const outer=inset(o,.15),inner=inset(o,.95);
   g.setAttribute('data-placement','inset');
   g.append(poly(p(outer,lip),dig?'#a56b43':'#987250',{stroke:'#76583e','stroke-width':.58,'stroke-linejoin':'round'}),
     poly(p(inner,floor),fill,{stroke:'#815e42','stroke-width':.32,'stroke-linejoin':'round'}));
   for(let j=0;j<20;j++){const u=(j*7%21+2)/24,v=(j*13%19+2)/22;g.append(cx(left+u*w,back+v*d,floor,dig?.66:.43,.32,j%2?'#fff5ce':'#a87944',{opacity:.7}));}
   g.append(line([...outer[3],lip],[...outer[2],lip],dig?'#b9865a':'#d4b28a',.75));
  }else if(id==='cork'){
   g.setAttribute('data-placement','buried');
   g.append(cx(x,y,Z,Math.min(w*.38,5.6),Math.min(d*(flat?.32:.23),4.3),'#98613c',{stroke:'#704931','stroke-width':.8}),
     cx(x,y,Z,Math.min(w*.28,4.0),Math.min(d*(flat?.23:.16),3.2),'#473125'));
  }else if(id==='water'){
   g.setAttribute('data-placement','surface');bowl(g,x,y,Z);
  }else if(id==='ceramic'||id==='slate'){
   g.setAttribute('data-placement','inset');
   g.append(poly(p(inset(o,.55),Z+.08),id==='slate'?'#777782':'#b8c2ad',{stroke:'#6f7169','stroke-width':.55,'stroke-linejoin':'round'}));
  }else{
   const [px,py]=project(x,y,Z);
   const idSym=H.furniture[id].icon;
   const k=id==='wheel'?Math.min(w,30):Math.min(w,18);
   const tall=id==='wheel'?k*.9:k*.43;
   g.setAttribute('data-placement','surface');
   g.append(cx(x,y,Z,k*.46,k*(flat?.27:.15),'#70523b',{opacity:.25}));
   g.append(node('use',{href:'#'+idSym,x:px-k/2,y:py-tall*(flat?.59:.84),width:k,height:tall}));
  }
  return g;
 };
 const artLayers=fit?fittings.sort((a,b)=>project(a.x,a.y)[1]-project(b.x,b.y)[1]).map(o=>art(o)):[];
 renderedFittings=artLayers.filter(o=>o.dataset.placement==='surface'&&o.dataset.furniture!=='water');
 svg.append(...artLayers.filter(o=>!renderedFittings.includes(o)),...renderedFittings);
 petLayer=node('g',{'aria-hidden':'true','pointer-events':'none','data-pet-layer':''});
 animal=node('g',{id:'habitat-hamster',color:H.species[state.species].color});
 const fur=H.species[state.species].color, attach=(tag,attrs)=>animal.append(node(tag,attrs));
 attach('ellipse',{cx:0,cy:1.1,rx:4.7,ry:1.55,fill:'#513527',opacity:.28});
 attach('ellipse',{cx:-.8,cy:-2.1,rx:4.0,ry:2.6,fill:fur,stroke:'#6d4a3e','stroke-width':.35});
 attach('ellipse',{cx:.25,cy:-1.22,rx:2.75,ry:1.45,fill:'#f6deb6',opacity:.78});
 attach('circle',{cx:2.05,cy:-3, r:2.1,fill:fur});
 attach('circle',{cx:1.61,cy:-4.68,r:.92,fill:fur,stroke:'#81564b','stroke-width':.25});
 attach('circle',{cx:1.61,cy:-4.68,r:.43,fill:'#e59285'});
 attach('circle',{cx:2.92,cy:-3.24,r:.44,fill:'#25201e'});
 attach('ellipse',{cx:4.05,cy:-2.04,rx:1.13,ry:.73,fill:'#f9e4c3'});
 attach('circle',{cx:4.98,cy:-2.13,r:.32,fill:'#874f4b'});
 attach('ellipse',{cx:-2.25,cy:-.10,rx:1.25,ry:.50,fill:'#ecc9a2','data-paw':'rear'});
 attach('ellipse',{cx:2.12,cy:-.10,rx:1.08,ry:.48,fill:'#ecc9a2','data-paw':'front'});
 petLayer.append(animal);svg.append(petLayer);
 if(!flat){
  for(const [a,b] of [[corners[3],corners[2]],[corners[1],corners[2]]]){
   svg.append(face(a,b,0,Z,'url(#h-oak)',{stroke:'#754d36','stroke-width':.75}));
   for(let i=3;i<Z-1;i+=3.4)svg.append(line([...a,i],[...b,i],i%2>1?'#eed09b':'#b37955',.42,.51));
   svg.append(face(a,b,Z,Z+10,'url(#h-glass)',{opacity:.23,stroke:'#62aaa0','stroke-width':.62}),line([...a,Z+10],[...b,Z+10],'#e2fff0',.85,.80));
  }
 }else{
  svg.append(poly(p(corners),'none',{stroke:'url(#h-glass)','stroke-width':2.8,'stroke-linejoin':'round'}));
 }
 pose(0);
}
function pose(t){
 if(!animal||!location)return;
 if(real3d&&view==='3d'){svg.dataset.behavior=phase;return;}
 const [x,y]=project(location.x,location.y,location.z);
 const layer=animal.parentNode;
 const depth=project(location.x,location.y)[1];
 const occluder=renderedFittings.find(o=>Number(o.dataset.depth)>depth+.8);
 if(occluder){if(layer.nextSibling!==occluder)svg.insertBefore(layer,occluder);}
 else if(layer.previousSibling?.hasAttribute('data-depth')===false||layer.nextSibling?.hasAttribute('data-depth')) {
  const last=renderedFittings.at(-1);if(last)last.after(layer);
 }
 const step=(phase==='walk'||phase==='wheel')&&!motion.matches?Math.sin(t*(phase==='wheel'?.05:.023)):0;
 animal.setAttribute('transform',`translate(${x} ${y-Math.abs(step)*.52}) scale(${facing} 1)`);
 animal.setAttribute('opacity',phase==='hidden'?'0':phase==='down'?String(1-elapsed/800):phase==='up'?String(elapsed/800):'1');
 animal.querySelector('[data-paw=rear]').setAttribute('transform',`translate(${step*.8} 0)`);
 animal.querySelector('[data-paw=front]').setAttribute('transform',`translate(${-step*.75} 0)`);
 svg.dataset.behavior=phase;
}
function say(text, next){
 status.textContent=text;enter.textContent=next;enter.setAttribute('aria-label',next);
}
function change(next,target,ms){
 phase=next;from={...location};to=target;elapsed=0;started=0;phaseDuration=motion.matches&&['walk','down','up'].includes(next)?20:ms;
 if(next==='walk')facing=from.x>to.x?-1:1;
 if(next==='wait')act=null;
 if(next==='walk'||next==='leave')say('Dein Hamster erkundet das Gehege.','Haus beobachten');
 if(next==='enter')say(act==='wheel'?'Dein Hamster steigt ins Laufrad.':'Dein Hamster hüpft ins Sandbad.','Haus beobachten');
 if(next==='wheel')say('Dein Hamster rennt im Laufrad.','Haus beobachten');
 if(next==='sand')say('Dein Hamster wälzt sich im Sand und pflegt so sein Fell.','Haus beobachten');
 if(next==='down')say('Dein Hamster klettert in das Mehrkammernhaus.','Haus beobachten');
 if(next==='hidden')say('Dein Hamster ist im Mehrkammernhaus und gerade nicht zu sehen.','Weiter beobachten');
 if(next==='up')say('Dein Hamster kommt aus dem Mehrkammernhaus.','Haus beobachten');
}
let phaseDuration=0;
// Das bündige Hausdach ist begehbar, der Abstieg erfolgt nur an der Dachluke.
function hatch(o){return {x:o.x,y:o.y+o.d*.23};}
function blocked(x,y){
 return furnishing.some(o=>!['house','ceramic','slate','hazel'].includes(o.id)&&x>o.left-.6&&x<o.right+.6&&y>o.back-.55&&y<o.front+.55);
}
// Route along openings between furnishings; the last short step is into the doorway.
function grid(){
 const step=3.5,nx=Math.ceil((state.length-2)/step)+1,ny=Math.ceil((state.width-2)/step)+1;
 const cells=Array.from({length:nx*ny},(_,i)=>({x:1+(state.length-2)*(i%nx)/(nx-1),y:1+(state.width-2)*Math.floor(i/nx)/(ny-1),z:state.depth}));
 return {nx,ny,cells};
}
function walk(target,after='wait'){
 const {nx,ny,cells}=grid();
 const pass=cells.map(p=>!blocked(p.x,p.y)),prev=new Int32Array(cells.length).fill(-1);
 const closest=(p,list)=>{
  let min=Infinity,idx=-1;for(const i of list){const d=(cells[i].x-p.x)**2+(cells[i].y-p.y)**2;if(d<min){min=d;idx=i;}}return idx;
 };
 const start=closest(location,pass.flatMap((ok,i)=>ok?[i]:[]));
 if(start<0)return;
 const q=[start];prev[start]=start;
 for(let j=0;j<q.length;j++){
  const i=q[j],d=[i-nx,i+nx];if(i%nx)d.push(i-1);if(i%nx<nx-1)d.push(i+1);
  for(const k of d)if(pass[k]&&prev[k]===-1){prev[k]=i;q.push(k);}
 }
 const dest=closest(target,q),path=[];
 for(let i=dest;i!==start;i=prev[i])path.unshift(cells[i]);
 path.unshift(cells[start]);
 // Remove unnecessary bends without cutting across the furniture.
 const clear=(a,b)=>{for(let i=1;i<=12;i++)if(blocked(a.x+(b.x-a.x)*i/12,a.y+(b.y-a.y)*i/12))return false;return true;};
 route=[];let last=location;
 for(let i=0;i<path.length;){
  let j=i;while(j+1<path.length&&clear(last,path[j+1]))j++;
  if(Math.hypot(path[j].x-last.x,path[j].y-last.y)>.6){route.push(path[j]);last=path[j];}i=j+1;
 }
 const reachable=clear(last,target);
 if(reachable)route.push(target);
 afterRoute=reachable?after:'wait';
 advance();
}
function advance(){
 const part=route.shift();
 if(part){
  const distance=Math.hypot(location.x-part.x,location.y-part.y);
  change('walk',part,clamp(150+distance*23,200,1800));
 }else if(afterRoute==='door')change('down',{...location,z:state.depth-6},800);
 else if(act&&afterRoute===act){const o=furnishing.find(f=>f.id===act);change('enter',{x:o.x,y:o.y,z:state.depth},700);}
 else change('wait',location,motion.matches?4200:950);
}
function doorTrip(){
 if(!house||!location)return;
 if(phase==='hidden'){change('up',{...location,z:state.depth},800);return;}
 if(phase==='down'||phase==='up')return;
 if(['enter','wheel','sand','leave'].includes(phase)){pendingDoor=true;if(phase==='wheel'||phase==='sand')leave();return;}
 walk({...hatch(house),z:state.depth},'door');
}
// Freier Platz direkt neben Laufrad oder Sandbad, möglichst vorn an der Öffnung.
function entryFor(o){
 const c=[{x:o.x,y:o.front+1.4},{x:o.left-1.4,y:o.y},{x:o.right+1.4,y:o.y},{x:o.x,y:o.back-1.4}];
 return c.find(p=>p.x>1&&p.x<state.length-1&&p.y>1&&p.y<state.width-1&&!blocked(p.x,p.y))||null;
}
let entry=null;
function visit(id){
 const o=furnishing.find(f=>f.id===id);entry=o&&entryFor(o);
 if(!entry){change('wait',location,950);return;}
 act=id;walk({...entry,z:state.depth},id);
}
function leave(){change('leave',{...entry,z:state.depth},700);}
function tick(t){
 if(!state)return;
 if(!started)started=t;
 elapsed=clamp(t-started,0,phaseDuration);
 const k=phaseDuration?elapsed/phaseDuration:1;
 const f=k*k*(3-2*k);
 if(to)location={x:from.x+(to.x-from.x)*f,y:from.y+(to.y-from.y)*f,z:from.z+(to.z-from.z)*f};
 pose(t);
 if(k===1){
  if(phase==='walk')advance();
  else if(phase==='down')change('hidden',location,4200);
  else if(phase==='hidden')change('up',{...location,z:state.depth},800);
  else if(phase==='up')change('wait',location,motion.matches?2600:950);
  else if(phase==='enter'){if(pendingDoor)leave();else change(act==='wheel'?'wheel':'sand',location,act==='wheel'?5200:3600);}
  else if(phase==='wheel'||phase==='sand')leave();
  else if(phase==='leave'){if(pendingDoor){pendingDoor=false;phase='wait';act=null;doorTrip();}else change('wait',location,950);}
  else{
   const target=waypoints[goal++%waypoints.length];
   if(target.door)doorTrip();else if(target.act)visit(target.act);else walk({...target,z:state.depth});
  }
 }
 frame=requestAnimationFrame(tick);
}
function setView(v){
 view=v;display();document.querySelectorAll('[data-habitat-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.habitatView===v)));turn.hidden=v==='2d';
 if(v==='3d')use3d();else{cameraTools.hidden=true;svg.toggleAttribute('hidden',false);box3d.hidden=true;real3d?.active(false);}
}
const api3d={
 snapshot:()=>state&&{location,phase,act,from,to,k:phaseDuration?elapsed/phaseDuration:1,duration:phaseDuration},
 houseClicked:()=>doorTrip(),
 sandDepth:s=>H.sandOptions[s.sandSize]?.depth||5
};
function use3d(){
 if(real3d){svg.toggleAttribute('hidden',true);box3d.hidden=false;cameraTools.hidden=false;setPan(schieben);real3d.active(true);if(state&&real3d.state!==state)real3d.build(state,geometry());return;}
 if(real3dFailed||loading3d)return;
 loading3d=import('./3d/gehege3d.min.js?v=4').then(m=>m.start(box3d,api3d)).then(r=>{
  real3d=r;loading3d=null;if(view==='3d'&&state)use3d();else r.active(false);
 },e=>{real3dFailed=true;loading3d=null;console.warn('3D-Ansicht nicht verfügbar, zeige die gezeichnete Ansicht.',e);});
}
document.querySelectorAll('[data-habitat-view]').forEach(b=>b.onclick=()=>setView(b.dataset.habitatView));
turn.onclick=()=>{if(real3d&&view==='3d')real3d.turn(1);else{yaw=yaw>.12?-.32:yaw<-.12?0:.32;display();}};
pan.onclick=()=>setPan(!schieben);
cameraReset.onclick=()=>real3d?.reset();
enter.onclick=doorTrip;
svg.addEventListener('click',e=>{if(e.target.closest('[data-furniture=house]'))doorTrip();});
return {
 open(s){if(state===s)return;this.close();state=s;location=null;goal=0;route=[];afterRoute=null;act=null;pendingDoor=false;yaw=0;setPan(false);
  setView(s.view==='2d'?'2d':'3d');enter.hidden=!house;
  say('Dein Hamster ist eingezogen und erkundet sein neues Zuhause.','Haus beobachten');
  phase='wait';change('wait',location,1400);frame=requestAnimationFrame(tick);
 },
 close(){cancelAnimationFrame(frame);state=null;location=null;phase='wait';to=null;real3d?.active(false);}
};
})();
