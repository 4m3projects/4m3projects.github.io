(function(root,factory){const node=typeof module!=='undefined';const api=factory(node?require('./pflegestellen.js'):root.HamsterFoster);if(node)module.exports=api;else root.HamsterHome=api;})(globalThis,Foster=>{
'use strict';
const species={
 dsungare:{name:'Dsungarischer Zwerghamster',area:6000,width:50,height:50,preset:[120,50,50],depth:25,wheel:27,sand:[20,20],color:'#a9a8b2',tip:'Tiefe Einstreu ist wichtiger als eine zweite Etage: Hier kann dein Hamster Gänge buddeln.'},
 robo:{name:'Roborowski-Zwerghamster',area:6000,width:50,height:50,preset:[120,50,50],depth:25,wheel:25,sand:[50,40],color:'#c49465',tip:'Roborowskis brauchen viel Sand. Eine große Sandzone oder mehrere passende Schalen lassen sich getrennt vom Buddelbereich einrichten.'},
 gold:{name:'Goldhamster',area:10000,width:60,height:60,preset:[160,65,60],depth:30,wheel:30,sand:[30,25],color:'#d69244',tip:'Für Goldhamster planen wir im Spiel extra großzügig: mit über einem Quadratmeter am Stück und einem großen Rad.'}
};
const furniture={
 house:{name:'Mehrkammernhaus',icon:'house',tip:'Ein Haus mit mehreren dunklen Kammern bietet getrennte Schlaf- und Vorratsplätze.'},
 wheel:{name:'Laufrad',icon:'wheel',tip:'Eine durchgehende Lauffläche ohne Sprossen schützt die Pfoten. Im passenden Rad bleibt der Rücken beim Laufen gerade.'},
 sand:{name:'Sandbad',icon:'sand',tip:'Im Sand kann sich der Hamster wälzen und sein Fell pflegen. Das ist kein Wasserbad.'},
 sand2:{name:'Zweite Sandschale',icon:'sand',tip:'Diese Sandschale hat 25 × 40 cm Innenfläche und lässt sich getrennt vom ersten Sandbad aufstellen.'},
 sand3:{name:'Zusätzliche Sandschale',icon:'sand',tip:'Diese kleine Zusatzschale bietet freiwillig mehr Sandfläche. Die tiefe Einstreu bleibt getrennt.'},
 hide:{name:'Verstecke',icon:'hide',tip:'Kork und Keramik geben deinem Hamster Deckung auf dem Weg durchs Gehege.'},
 hide2:{name:'Keramikversteck 2',icon:'hide',tip:'Ein zweites Versteck gibt unterwegs Deckung.'},
 hide3:{name:'Keramikversteck 3',icon:'hide',tip:'Verteile Verstecke so, dass zwischen ihnen Wege frei bleiben.'},
 cork:{name:'Korkgang mit Höhle',icon:'cork',tip:'Eine hohle Korkrinde führt nach unten in eine geschützte Kammer. Die Ebene darüber steht stabil und der Eingang bleibt frei.'},
 ceramic:{name:'Keramikplatte',icon:'ceramic',tip:'Die glatte Keramikplatte bietet einen kühleren Ruheplatz. Stell sie kippsicher hin und lass deinem Hamster die Wahl.'},
 slate:{name:'Schieferplatte',icon:'slate',tip:'Wähle flachen, kantenfreien Schiefer und sichere ihn auf einer festen Unterlage. Sie bietet eine raue Fläche zum Darüberlaufen.'},
 digbox:{name:'Buddelbox am Glas',icon:'digbox',tip:'In der Box bleibt Maisspindelgranulat getrennt von der tiefen Einstreu. Stelle die Schauseite direkt an die geschlossene Frontscheibe, ohne Spalt. So kannst du beim Buddeln zuschauen.'},
 hazel:{name:'Haselnusszweig',icon:'hazel',tip:'Nimm nur sicher bestimmte, unbehandelte Hasel von sauberer Herkunft. Glätte scharfe Enden und entferne abstehende Spitzen, damit beim Buddeln nichts in die Augen ragt. Kein verschimmeltes, morsches oder verschmutztes Holz.'},
 water:{name:'Wassernapf',icon:'water',tip:'Auch Hamster brauchen jederzeit frisches Trinkwasser, in einem standfesten flachen Napf.'}
};
const cols=4,rows=3,count=cols*rows;
const positions=Array.from({length:count},(_,i)=>['Hinten','Mitte','Vorne'][Math.floor(i/cols)]+' '+['links','halb links','halb rechts','rechts'][i%cols]);
const required=['house','wheel','sand','hide','water'];
const offers=[
 {name:'Kompakt',size:[100,50,50]}, {name:'Zwergenheim',size:[120,50,50]},
 {name:'Breites Gehege',size:[120,60,60]}, {name:'Großes Gehege',size:[160,65,60]},
 {name:'Extra viel Platz',size:[180,70,65]}
];
const heavy=['house','wheel','sand','sand2','sand3','hide','hide2','hide3','cork','ceramic','slate','digbox'];
const sandOptions={
 small:{name:'Kleine Sandschale',size:[18,16],depth:3},
 dwarf:{name:'Kompaktes Sandbad',size:[20,20],depth:5},
 large:{name:'Große Sandschale',size:[30,25],depth:10},
 medium:{name:'Breite Sandschale',size:[25,32],depth:6},
 tray:{name:'Lange Sandschale',size:[25,40],depth:7},
 wide:{name:'Großes Sandbad',size:[50,40],depth:7},
 pair:{name:'Zwei Sandschalen (alter Spielstand)',size:[50,40],depth:7},
 zone:{name:'Sandzone (alter Spielstand)',size:null,depth:7}
};
const sandKeys=['sand','sand2','sand3'];
const sandBuys=sandKeys.flatMap((key,i)=>Object.entries(sandOptions).filter(([size])=>!i||!['pair','zone'].includes(size)).flatMap(([sandSize,o])=>{
 const id=key+'-'+sandSize,legacy=['pair','zone'].includes(sandSize),label=i?o.name+' · Schale '+(i+1):o.name;
 const plain={id,key,category:'sand',name:label,sandSize,legacy,covered:false};
 return legacy?[plain]:[plain,{...plain,id:id+'-covered',name:label+' mit Halbdeckel',covered:true}];
}));
const supplies={food:{name:'Hamsterfutter',tip:'Im Hamsterschrank aufbewahren. Die tägliche Fütterung kommt in einem späteren Kapitel.'},coolbox:{name:'Kühlbox',tip:'Ein eigener Platz für Vorräte, die gekühlt werden müssen. In dieser Beta ist die Box nur Teil des Hamsterschranks.'}};
const products=Object.fromEntries([
 ...offers.map((offer,i)=>({id:'cage-'+i,key:'cage',category:'cages',name:offer.name,offer})),
 ...[20,25,27,30,32].map(diameter=>({id:'wheel-'+diameter,key:'wheel',category:'wheels',name:`Laufrad Ø ${diameter} cm`,diameter})),
 {id:'wheel-bars',key:'wheel',category:'wheels',name:'Laufrad mit Sprossen',reject:'Zwischen den Sprossen können Pfoten hängen bleiben. Wähle eine geschlossene Lauffläche.'},
 ...sandBuys,
 {id:'sand-tray-second',key:'sand2',category:'sand',name:'Zweite Sandschale',sandSize:'tray',legacy:true,covered:false},
 {id:'sand-tray-extra',key:'sand3',category:'sand',name:'Zusätzliche Sandschale',sandSize:'dwarf',legacy:true,covered:false},
 ...Object.entries(supplies).map(([key,f])=>({id:'supply-'+key,key,name:f.name,category:'supplies'})),
 {id:'bedding-safe',key:'bedding',category:'fittings',name:'Grabfähige, staubarme Einstreu'},
 {id:'bedding-scent',key:'bedding',category:'fittings',name:'Parfümierte Einstreu',reject:'Nimm unparfümierte, staubarme Einstreu, in der Gänge halten.'},
 ...Object.entries(furniture).filter(([key])=>!['wheel','sand','sand2','sand3'].includes(key)).map(([key,f])=>({id:'item-'+key,key,category:'fittings',name:f.name}))
].map(p=>[p.id,p]));
const needs=['cage',...required,'bedding'];
const initial=()=>({version:3,species:'dsungare',petProfile:'',view:'2d',stage:0,length:120,width:50,height:50,depth:25,vent:false,owned:[],supports:[],bedding:false,diameter:20,sandSize:'small',sandExtras:{},sandCovers:{},slots:Array(count).fill(null),free:{},waterOnHouse:false,moved:false,purchasedHousing:false,purchasedBedding:false,cart:[]});
function applyPreset(s){[s.length,s.width,s.height]=species[s.species].preset;}
function owned(s,key){
 if(key==='cage')return s.purchasedHousing;
 if(key==='bedding')return s.purchasedBedding;
 return s.owned.includes(key);
}
function offered(s,p){
 if(!p||s.moved)return 'Hier kann gerade nichts bestellt werden.';
 if(p.reject)return p.reject;
 const a=species[s.species];
 if(p.offer){
  const [length,width,height]=p.offer.size;
  if(length*width<a.area||width<a.width||length<100)return `Da fehlt Platz. Im Spiel braucht dein Hamster mindestens ${(a.area/10000).toLocaleString('de-DE',{minimumFractionDigits:2})} m² Grundfläche am Stück und ${a.width} cm Breite.`;
  if(height<a.height)return `Das Gehege ist zu niedrig. Plane mindestens ${a.height} cm Innenhöhe ein.`;
 }
 if(p.diameter&&p.diameter<a.wheel)return `Das Rad ist zu klein. Für diese Hamsterart planen wir mindestens ${a.wheel} cm Innendurchmesser ein, damit der Rücken beim Laufen gerade bleibt.`;
 if(p.sandSize&&!p.legacy){
  const [w,d]=sandOptions[p.sandSize].size;
  if(s.purchasedHousing&&(w>s.length||d>s.width))return 'Diese Schale passt nicht in dein jetziges Gehege.';
 }
 return '';
}
function addToCart(s,id){
 const p=Object.hasOwn(products,id)?products[id]:null;
 const reason=offered(s,p);if(reason)return {ok:false,reason};
 s.cart=[...s.cart.filter(x=>products[x].key!==p.key),id];
 return {ok:true};
}
function removeFromCart(s,id){
 if(s.moved||!s.cart.includes(id))return false;
 s.cart=s.cart.filter(x=>x!==id);return true;
}
function orderCart(s){
 if(!s.cart.length)return {ok:false,reason:'Der Warenkorb ist leer.'};
 const order=s.cart.map(id=>products[id]), issue=order.map(p=>offered(s,p)).find(Boolean);
 if(issue)return {ok:false,reason:issue};
 const next={...s,owned:[...s.owned],slots:[...s.slots],supports:[...s.supports],free:{...s.free},sandExtras:{...s.sandExtras},sandCovers:{...s.sandCovers}};
 for(const p of order){
  if(p.offer){[next.length,next.width,next.height]=p.offer.size;next.vent=true;next.purchasedHousing=true;next.bedding=false;}
  else if(p.key==='bedding'){next.purchasedBedding=true;}
  else {
   if(!next.owned.includes(p.key))next.owned.push(p.key);
   const replaced=p.diameter&&p.diameter!==next.diameter||p.sandSize&&p.sandSize!==sandKind(next,p.key);
   if(replaced){remove(next,p.key);next.bedding=false;}
   if(p.diameter)next.diameter=p.diameter;
   if(p.sandSize){
    if(p.key==='sand')next.sandSize=p.sandSize;else next.sandExtras[p.key]=p.sandSize;
    if(p.covered)next.sandCovers[p.key]=true;else delete next.sandCovers[p.key];
   }
  }
 }
 if(order.some(p=>p.offer)&&s.purchasedHousing&&!layout(next).ok)return {ok:false,reason:'Deine Einrichtung passt nicht in dieses Gehege. Räume die betroffenen Stellplätze frei oder wähle ein größeres Gehege.'};
 const n=order.length;
 Object.assign(s,next,{cart:[]});
 return {ok:true,n};
}
function bought(s,p){
 if(!owned(s,p.key)||p.reject)return false;
 if(p.offer)return p.offer.size.every((n,i)=>n===[s.length,s.width,s.height][i]);
 if(p.diameter)return p.diameter===s.diameter;
 if(p.sandSize)return p.sandSize===sandKind(s,p.key)&&Boolean(p.covered)===coveredSand(s,p.key);
 return true;
}
function shoppingList(s){
 return needs.map(key=>{
  const label=key==='cage'?'Passendes Gehege':key==='bedding'?'Grabfähige Einstreu':key==='sand'?'Sandbad oder mehrere Schalen':furniture[key].name;
  const have=key==='sand'?sandProgress(s,'owned').missing===0:owned(s,key);
  const pending=s.cart.some(id=>key==='sand'?sandKeys.includes(products[id]?.key):products[id]?.key===key);
  return {key,label,have,pending,category:key==='cage'?'cages':key==='wheel'?'wheels':key==='sand'?'sand':'fittings'};
 });
}
function sandKind(s,key){
 return key==='sand'?s.sandSize:(s.sandExtras?.[key]||(key==='sand2'?'tray':'dwarf'));
}
function coveredSand(s,key){return Boolean(s.sandCovers?.[key]);}
function sandDepth(s,key){return sandOptions[sandKind(s,key)]?.depth||5;}
function sandTarget(s){return species[s.species].sand.reduce((a,b)=>a*b);}
function bowlArea(s,key,kind=sandKind(s,key)){
 const [w,d]=sandOptions[kind]?.size||[s.length,s.width/3];
 return Math.floor(w*d);
}
function coveredEntry(s,o,objects=rects(s)){
 const clearance=2;
 // Test both side openings of the uncovered half, plus the front on a few lanes.
 const candidates=[];
 for(const a of [.13,.30,.42]){
  candidates.push({x:o.x+o.w*a,y:o.front+clearance+.2},{x:o.x-o.w*a,y:o.front+clearance+.2});
 }
 candidates.unshift({x:o.x,y:o.front+clearance+.2});
 for(const a of [.19,.33,.41])candidates.push({x:o.left-clearance-.2,y:o.y+o.d*a},{x:o.right+clearance+.2,y:o.y+o.d*a});
 return candidates.find(p=>p.x>=clearance&&p.x<=s.length-clearance&&p.y>=clearance&&p.y<=s.width-clearance&&!objects.some(other=>other.id!==o.id&&!['house','ceramic','slate','hazel'].includes(other.id)&&p.x>other.left-clearance&&p.x<other.right+clearance&&p.y>other.back-clearance&&p.y<other.front+clearance))||null;
}
function inaccessibleBaths(s){
 const objects=rects(s);
 return objects.filter(o=>coveredSand(s,o.id)&&!coveredEntry(s,o,objects)).map(o=>o.id);
}
function sandArea(s){
 const excluded=inaccessibleBaths(s);
 return sandKeys.reduce((n,key)=>n+(placed(s,key)&&!excluded.includes(key)?bowlArea(s,key):0),0);
}

function sandProgress(s,where='placed'){
 const target=sandTarget(s);
 let area=sandArea(s);
 if(where!=='placed')area=sandKeys.reduce((n,key)=>{
  const pending=where==='cart'?s.cart.map(id=>products[id]).find(p=>p?.key===key):null;
  return n+(pending||owned(s,key)?bowlArea(s,key,pending?.sandSize):0);
 },0);
 const missing=Math.max(0,target-area);
 return {area,target,missing,missingPercent:Math.ceil(100*missing/target)};
}
function sandComplete(s){return sandArea(s)>=sandTarget(s);}

function itemSize(s,item){
 if(sandKeys.includes(item))return sandOptions[sandKind(s,item)]?.size||null;
 const large=s.species==='gold';
 return ({house:large?[32,22]:[24,18],wheel:[s.diameter,14],hide:[17,12],hide2:[17,12],hide3:[17,12],cork:[32,14],ceramic:[18,15],slate:[21,13],digbox:[28,14],hazel:[24,12],water:[8,8]})[item]||null;
}
function footprint(s,item,i){
 const row=Math.floor(i/cols),col=i%cols;
 if(item==='sand'&&s.sandSize==='zone')return Array.from({length:cols},(_,j)=>row*cols+j);
 if(item==='digbox'&&row!==rows-1)return null;
 const size=itemSize(s,item);
 if(!size)return null;
 const n=Math.ceil(size[0]/(s.length/cols)),m=Math.ceil(size[1]/(s.width/rows));
 if(col+n>cols||row+m>rows)return null;
 return Array.from({length:n*m},(_,j)=>(row+Math.floor(j/n))*cols+col+j%n);
}
const placed=(s,item)=>s.slots.includes(item)||Object.hasOwn(s.free||{},item);
function footprintRect(s,item,index){
 const area=footprint(s,item,index)||[index], xs=area.map(k=>k%cols),ys=area.map(k=>Math.floor(k/cols));
 const unitX=s.length/cols,unitY=s.width/rows;
 const l=unitX*Math.min(...xs),r=unitX*(1+Math.max(...xs)),t=unitY*Math.min(...ys),b=unitY*(1+Math.max(...ys));
 const [w,d]=itemSize(s,item)||[r-l,b-t];
 return box(item,(l+r)/2,(t+b)/2,Math.min(w,r-l-2),Math.min(d,b-t-2));
}
function box(id,x,y,w,d){return {id,x,y,w,d,left:x-w/2,right:x+w/2,back:y-d/2,front:y+d/2};}
function freeRect(s,id,x,y,clampEdges=false){
 const [w,d]=itemSize(s,id)||[s.length,s.width/3];
 if(!Number.isFinite(x)||!Number.isFinite(y)||w>s.length||d>s.width)return null;
 if(clampEdges){
  x=Math.max(w/2,Math.min(s.length-w/2,x));
  y=id==='digbox'?s.width-d/2:Math.max(d/2,Math.min(s.width-d/2,y));
 }
 if(x<w/2-.001||x>s.length-w/2+.001||y<d/2-.001||y>s.width-d/2+.001||(id==='digbox'&&Math.abs(y-(s.width-d/2))>.001))return null;
 return box(id,x,y,w,d);
}
const overlaps=(a,b)=>a.left<b.right-.001&&b.left<a.right-.001&&a.back<b.front-.001&&b.back<a.front-.001;
function rects(s){
 return [...s.slots.flatMap((id,i)=>id?[footprintRect(s,id,i)]:[]),...Object.entries(s.free||{}).flatMap(([id,p])=>{const r=freeRect(s,id,p.x,p.y);return r?[r]:[];})];
}
function checkPlacement(s,id,x,y){
 if(s.moved)return {reason:'Dein Hamster ist schon eingezogen; der Bauplan ist geschlossen.'};
 if(!s.purchasedHousing)return {reason:'Bestelle zuerst ein Gehege.'};
 if(!Object.hasOwn(furniture,id)||!owned(s,id))return {reason:'Das Teil ist noch nicht im Hamsterschrank. Bestelle es zuerst.'};
 const r=freeRect(s,id,x,y,true);
 if(!r)return {reason:'Das Teil passt in dieser Größe nicht auf den Gehegeboden.'};
 const clash=rects(s).find(o=>o.id!==id&&overlaps(r,o));
 if(clash)return {reason:`Hier steht schon: ${furniture[clash.id].name}. Wähle einen freien Platz.`};
 return {rect:r};
}
function moveFree(s,id,x,y){
 const {rect:r}=checkPlacement(s,id,x,y);if(!r)return false;
 s.free={...s.free,[id]:{x:r.x,y:r.y}};
 s.slots=s.slots.map(k=>k===id?null:k);
 if(id==='water')s.waterOnHouse=false;
 s.bedding=false;
 return true;
}
function layout(s){
 const cells=Array(count).fill(null);
 let ok=true;
 for(let i=0;i<count;i++){
  const item=s.slots[i];if(!item)continue;
  const area=footprint(s,item,i);
  if(!area||i!==area[0]){ok=false;cells[i]??={item,i};continue;}
  for(const cell of area){if(cells[cell])ok=false;else cells[cell]={item,i};}
 }
 const all=rects(s);
 if(all.length!==s.slots.filter(Boolean).length+Object.keys(s.free||{}).length)ok=false;
 if(all.some((r,i)=>all.slice(i+1).some(other=>overlaps(r,other))))ok=false;
 return {cells,ok};
}
function onRoof(s){
 if(s.moved||!s.purchasedHousing||!owned(s,'water')||!placed(s,'house'))return false;
 s.slots=s.slots.map(k=>k==='water'?null:k);if(s.free)delete s.free.water;s.waterOnHouse=true;s.bedding=false;return true;
}
function remove(s,item){
 if(s.moved)return false;
 const i=s.slots.indexOf(item);
 if(!placed(s,item)&&!(item==='water'&&s.waterOnHouse))return false;
 if(i>=0)s.slots[i]=null;if(s.free)delete s.free[item];
 s.supports=s.supports.filter(k=>k!==item);
 if(item==='house'||item==='water')s.waterOnHouse=false;
 s.bedding=false;return true;
}
function support(s,item){
 if(s.moved||!heavy.includes(item)||!placed(s,item))return false;
 if(!s.supports.includes(item))s.supports.push(item);
 return true;
}
function prepared(s){return checks(s).filter(c=>c.step<3).every(c=>c.ok);}
function spread(s){
 if(s.stage!==3||s.moved||!prepared(s)||!checks(s).filter(c=>c.step===3&&c.kind!=='spread').every(c=>c.ok))return false;
 s.bedding=true;return true;
}
function migrate(s){
 if(s?.version===2)return {...s,version:3,cart:[],purchasedHousing:s.stage>=2||s.vent===true||s.slots?.some?.(Boolean),purchasedBedding:s.stage>=3||s.bedding===true};
 if(s?.version!==1)return s;
 if(!Number.isInteger(s.stage)||s.stage<0||s.stage>3||typeof s.stands!=='boolean'||typeof s.moved!=='boolean')return null;
 if(!Array.isArray(s.slots)||s.slots.length!==6)return null;
 const n={...s,version:3,stage:s.moved?4:s.stage,supports:[],bedding:false,waterOnHouse:false,owned:[],slots:Array(count).fill(null),moved:false,cart:[],purchasedHousing:s.stage>=2||s.vent===true,purchasedBedding:s.stage>=3};
 if(s.length===100&&s.width===50&&s.height===50&&Object.hasOwn(species,s.species))applyPreset(n);
 if(!Object.hasOwn(species,n.species))return null;
 const old=[...new Set(s.slots.filter(k=>required.includes(k)))];n.owned=[...old];if(old.length)n.purchasedHousing=true;
 // Larger items now reserve their true grid footprint; find a clash-free layout.
 old.sort((a,b)=>['sand','house','wheel','hide','water'].indexOf(a)-['sand','house','wheel','hide','water'].indexOf(b));
 function fit(j){
  if(j===old.length)return true;
  const item=old[j];
  for(let i=0;i<count;i++)if(place(n,item,i)){
   if(fit(j+1))return true;
   remove(n,item);
  }
  return item==='water'&&onRoof(n);
 }
 if(!fit(0))for(const item of old)for(let i=0;i<count;i++)if(place(n,item,i))break;
 if(s.stands)n.supports=heavy.filter(k=>n.slots.includes(k));
 if(s.moved){n.stage=3;n.bedding=spread(n);if(n.bedding){n.stage=4;n.moved=true;}else n.stage=2;}
 return n;
}
function safe(s){
 s=migrate(s);
 const ints={length:[60,220],width:[35,120],height:[40,100],depth:[5,55],diameter:[18,36],stage:[0,4]};
 if(!s||s.version!==3||!Object.hasOwn(species,s.species)||!['2d','3d','front','back','left','right'].includes(s.view)||!Object.hasOwn(sandOptions,s.sandSize)||!['vent','bedding','waterOnHouse','moved','purchasedHousing','purchasedBedding'].every(k=>typeof s[k]==='boolean'))return null;
 if(!Object.entries(ints).every(([k,[lo,hi]])=>Number.isInteger(s[k])&&s[k]>=lo&&s[k]<=hi))return null;
 if(!Array.isArray(s.slots)||s.slots.length!==count)return null;
 for(let i=0;i<count;i++)if(!(i in s.slots)||(s.slots[i]!==null&&!Object.hasOwn(furniture,s.slots[i])))return null;
 if(!Array.isArray(s.cart)||s.cart.length>needs.length+Object.keys(furniture).length||Array.from(s.cart).some(id=>!Object.hasOwn(products,id)))return null;
 if(new Set(s.cart.map(id=>products[id].key)).size!==s.cart.length)return null;
 const extras=s.sandExtras===undefined?{}:s.sandExtras,covers=s.sandCovers===undefined?{}:s.sandCovers;
 if(!extras||typeof extras!=='object'||Array.isArray(extras)||Object.entries(extras).some(([k,v])=>!['sand2','sand3'].includes(k)||!Object.hasOwn(sandOptions,v)||['pair','zone'].includes(v)))return null;
 if(!covers||typeof covers!=='object'||Array.isArray(covers)||Object.entries(covers).some(([k,v])=>!sandKeys.includes(k)||v!==true))return null;
 const free=s.free===undefined?{}:s.free;
 if(!free||typeof free!=='object'||Array.isArray(free)||Object.keys(free).length>Object.keys(furniture).length)return null;
 if(Object.entries(free).some(([id,p])=>!Object.hasOwn(furniture,id)||!p||!freeRect(s,id,p.x,p.y)))return null;
 const used=[...s.slots.filter(Boolean),...Object.keys(free)];if(new Set(used).size!==used.length||(s.waterOnHouse&&(!used.includes('house')||used.includes('water'))))return null;
 if(!Array.isArray(s.supports)||s.supports.length>heavy.length||new Set(s.supports).size!==s.supports.length||Array.from(s.supports).some(k=>!heavy.includes(k)||!used.includes(k)))return null;
 const owned=s.owned===undefined?[...used,...(s.waterOnHouse?['water']:[])]:s.owned;
 if(!Array.isArray(owned)||owned.length>Object.keys(furniture).length+Object.keys(supplies).length||new Set(owned).size!==owned.length||Array.from(owned).some(k=>!Object.hasOwn(furniture,k)&&!Object.hasOwn(supplies,k)))return null;
 const out=Object.fromEntries(Object.keys(initial()).map(k=>[k,['slots','supports','cart'].includes(k)?[...s[k]]:s[k]]));
 out.petProfile=Foster?.get(s.petProfile)?.species===out.species?s.petProfile:'';
 out.sandExtras={...extras};out.sandCovers={...covers};
 out.free=Object.fromEntries(Object.entries(free).map(([id,{x,y}])=>[id,{x,y}]));
 if(Object.keys(free).length&&!layout(out).ok)return null;
 out.owned=[...new Set([...owned,...used,...(s.waterOnHouse?['water']:[])])];
 if(!out.purchasedHousing&&(out.stage>=2||used.length||out.waterOnHouse))return null;
 if(out.moved&&checks(out).some(c=>!c.ok))return null;
 if((out.stage===4)!==out.moved)return null;
 return out;
}
function checks(s){
 const a=species[s.species];
 const wide=s.width>=a.width&&s.length>=100&&s.length*s.width>=a.area;
 const fit=layout(s).ok;
 const missing=required.filter(k=>k==='sand'?sandArea(s)<=0:!placed(s,k)&&!(k==='water'&&s.waterOnHouse));
 const unstable=heavy.filter(k=>placed(s,k)&&!s.supports.includes(k));
 const inaccessible=inaccessibleBaths(s), sand=sandProgress(s);
 const minDepth=a.depth,maxDepth=s.height-15, cartHas=key=>s.cart.some(id=>products[id]?.key===key);
 const names=keys=>keys.map(k=>furniture[k].name).join(', ');
 const m2=n=>(n/10000).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' m²';
 return [
  {id:'order-cage',step:1,ok:s.purchasedHousing,title:'Gehege bestellt',tip:cartHas('cage')?'Dein Gehege liegt im Warenkorb. Tippe dort auf „Bestellen“.':'Wähle im Laden ein passendes Gehege. Lege es in den Warenkorb und bestelle es.'},
  {id:'area',step:1,ok:wide,title:'Zusammenhängende Grundfläche',tip:`Dein Gehege: ${m2(s.length*s.width)} und ${s.width} cm breit. Das Spielziel: mindestens ${m2(a.area)} am Stück, ${a.width} cm breit und 100 cm lang. Etagen zählen nicht mit.`},
  {id:'height',step:1,ok:s.height>=a.height,title:'Gehegehöhe',tip:`Dein Gehege ist innen ${s.height} cm hoch. Für diese Hamsterart sind im Spiel mindestens ${a.height} cm vorgesehen.`},
  {id:'vent',step:1,ok:s.vent,title:'Belüftung und Abdeckung',tip:'Wähle im Laden ein Gehege mit einer gut belüfteten, gesicherten Gitterabdeckung.'},
  {id:'furnishings',step:2,ok:!missing.length,title:'Alle fünf Dinge eingerichtet',items:missing,tip:missing.length?`Im Gehege fehlt noch: ${names(missing)}. Lege vorhandene Teile aus dem Hamsterschrank ins Gehege.`:'Mehrkammernhaus, Laufrad, Sandbad, Versteck und Wassernapf stehen bereit.'},
  {id:'stilts',step:2,ok:!unstable.length,title:'Schwere Einrichtung gesichert',items:unstable,tip:unstable.length?`Stützen fehlen unter: ${names(unstable)}. Tippe das Teil an und wähle „Auf Stützen stellen“, damit beim Buddeln nichts absackt.`:'Alle schweren Gegenstände stehen sicher.'},
  {id:'wheel',step:2,ok:s.diameter>=a.wheel&&s.diameter+5<=s.height,title:'Passendes Laufrad',tip:s.diameter<a.wheel?`Dein Laufrad hat ${s.diameter} cm Innendurchmesser. Für diese Hamsterart brauchst du im Spiel mindestens ${a.wheel} cm, damit der Rücken beim Laufen gerade bleibt.`:`Das ${s.diameter}-cm-Laufrad braucht mit Abstand nach oben mindestens ${s.diameter+5} cm Gehegehöhe. Wähle ein passendes Rad oder ein höheres Gehege.`},
  {id:'sand',step:2,ok:sandComplete(s),title:'Groß genug zum Sandbaden',items:inaccessible,tip:inaccessible.length?`Der Zugang ist versperrt bei: ${names(inaccessible)}. Lass an der offenen Hälfte Platz; erst dann zählt die Fläche mit.`:`Es fehlen ${sand.missingPercent} % Sandfläche (${sand.missing.toLocaleString('de-DE')} cm²). Die zugänglichen Innenflächen aller aufgestellten Bäder zählen zusammen.`},
  {id:'layout',step:2,ok:fit,title:'Platz für die Einrichtung',tip:'Einrichtungsstücke dürfen sich nicht überschneiden. Wähle einen freien Platz oder räume ein Teil zurück in den Hamsterschrank.'},
  {id:'order-bedding',step:3,ok:s.purchasedBedding,title:'Einstreu bestellt',tip:cartHas('bedding')?'Die Einstreu liegt im Warenkorb. Tippe dort auf „Bestellen“.':'Lege grabfähige, unparfümierte Einstreu in den Warenkorb und bestelle sie.'},
  {id:'depth',step:3,ok:s.depth>=minDepth&&s.depth<=maxDepth,title:'Grabfähige Einstreu',tip:s.depth<minDepth?`Du hast ${s.depth} cm eingestellt. Stelle mindestens ${minDepth} cm ein, damit der Hamster im Buddelbereich Gänge anlegen kann.`:`Bei ${s.depth} cm Einstreu bleiben nur ${s.height-s.depth} cm nach oben. Stelle höchstens ${maxDepth} cm ein, damit genug Platz bleibt.`},
  {id:'spread',step:3,kind:'spread',ok:s.bedding,title:'Einstreu ist verteilt',tip:'Wenn die anderen Häkchen gesetzt sind, tippe auf „Einstreu verteilen“, damit sich der Boden um die Stützen füllt.'}
 ];
}
function place(s,item,i){
 if(s.moved||!s.purchasedHousing||!Object.hasOwn(furniture,item)||!owned(s,item)||!Number.isInteger(i)||i<0||i>=count)return false;
 const area=footprint(s,item,i);if(!area)return false;
 const anchor=area[0],old=s.slots.indexOf(item);
 if(old===anchor)return true;
 if(s.slots[anchor]&&s.slots[anchor]!==item)return false;
 const occupied=layout(s).cells;
 if(area.some(k=>occupied[k]&&occupied[k].item!==item))return false;
 const next=[...s.slots]; if(old>=0)next[old]=null;next[anchor]=item;
 const trial={...s,slots:next,free:{...s.free}};delete trial.free[item];
 // A resize can invalidate multiple old placements. Allow one repair at a time.
 const nextCells=layout(trial);
 if(Object.keys(trial.free).length&&!nextCells.ok)return false;
 if(!nextCells.cells[anchor]||nextCells.cells[anchor].item!==item)return false;
 s.slots=next;s.free=trial.free; if(item==='water')s.waterOnHouse=false;s.bedding=false;return true;
}
return {species,furniture,supplies,placed,rects,freeRect,checkPlacement,moveFree,positions,heavy,initial,applyPreset,safe,checks,place,prepared,spread,layout,footprint,onRoof,remove,support,offers,products,sandOptions,sandKeys,sandKind,sandDepth,coveredSand,sandTarget,sandProgress,bowlArea,coveredEntry,inaccessibleBaths,needs,owned,bought,offered,addToCart,removeFromCart,orderCart,shoppingList,itemSize,sandArea};
});
