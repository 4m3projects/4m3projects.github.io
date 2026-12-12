(()=>{'use strict';
const lidGuide='https://hamsterrettung-nord.jimdofree.com/ratgeber/sandbad/';
const H=HamsterHome,Foster=HamsterFoster,S=FourM3Saves,$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const project='hamster-simulation',game='hamsterheim',url='https://4m3projects.github.io/hamster-simulation/';
const q=new URLSearchParams(location.search),requested=q.get('save');
let id=/^[a-z0-9-]{1,96}$/.test(requested||'')?requested:'aktuelles-gehege';
let aimPos=null, pieceDrag=null, placementClick=null;
let panX=0,panY=0,magnify=1,panning=false,drag=null,aim=null;
const sideNames={front:'Vorne',back:'Hinten',left:'Links',right:'Rechts'};
let s=H.initial(),chosen='house',status='',saveBlocked=false,liveReady=false,queue=Promise.resolve(),dialogFrom=null;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const stickerHome='https://4m3projects.github.io/sticker4m3/stickers/andy/web/';
const stillAndy=new URL('assets/andy.webp',location.href).href;
// Sticker4M3-Katalog: Winken (06), Einkaufen (49), Ablehnung (12), Nachdenken (04).
// Nur die gerade sichtbare Pose laden; Sticker4M3 bleibt die einzige Quelle: eigene WebP-Vorschauen für die Browser-Dialoge.
const andyPoses={welcome:'06',shop:'49',warning:'12',explain:'04'};
const reducedAndy=matchMedia('(prefers-reduced-motion: reduce)');
let andyLines=[],andyStep=0,andyFrom=null,andyAfter=null,andyReading=false,andySpeech=null,andyMotion=true;
function introSeen(){
 try{return localStorage.getItem('4m3-hamsterheim-andy-intro-v1')==='1';}catch{return false;}
}
function stopAndyVoice(){
 if(andySpeech){andySpeech=null;window.speechSynthesis?.cancel();}
}
function readAndy(){
 const speak=window.speechSynthesis,Voice=window.SpeechSynthesisUtterance;
 const voice=speak?.getVoices?.().find(v=>v.localService&&/^de(?:[-_]|$)/i.test(v.lang));
 const note=$('#andy-voice-status');
 if(!voice||!Voice){
  note.textContent='Auf diesem Gerät ist keine lokale deutsche Vorlesestimme verfügbar.';
  return false;
 }
 stopAndyVoice();
 const line=andyLines[andyStep],phrase=new Voice(line.title+'. '+line.text);phrase.voice=voice;phrase.lang=voice.lang;phrase.rate=.93;
 andySpeech=phrase;
 phrase.onend=()=>{if(andySpeech===phrase)andySpeech=null;};
 phrase.onerror=()=>{if(andySpeech===phrase){andySpeech=null;andyReading=false;$('#andy-read').setAttribute('aria-pressed','false');note.textContent='Das Vorlesen hat auf diesem Gerät nicht geklappt.';}};
 try{speak.speak(phrase);}catch{andySpeech=null;note.textContent='Das Vorlesen ist in diesem Browser nicht verfügbar.';return false;}
 note.textContent='';return true;
}
function drawAndy(){
 const line=andyLines[andyStep];
 $('.andy-scene').dataset.pose=line.pose;
 $('#andy-scene-title').textContent=line.title;$('#andy-scene-text').textContent=line.text;
 $('#andy-scene-count').textContent=andyLines.length>1?`${andyStep+1} von ${andyLines.length}`:'';
 $('#andy-pose-mark').textContent=line.pose==='warning'?'!':line.pose==='explain'?'i':'';
 $('#andy-next').textContent='Weiter';
 $('#andy-stickers').hidden=!['welcome','shop'].includes(line.pose);
 showAndyPortrait();
 if(andyReading&&!readAndy()){andyReading=false;$('#andy-read').setAttribute('aria-pressed','false');}
}
function showAndyPortrait(){
 const pose=andyPoses[andyLines[andyStep]?.pose],p=$('#andy-portrait'),fallback=$('#andy-fallback'),motion=$('#andy-motion');
 const animated=pose&&andyMotion&&!reducedAndy.matches;
 const src=animated?stickerHome+'andy-'+pose+'.webp':stillAndy;
 const label=animated?'Sticker-Animation pausieren':'Sticker-Animation abspielen';
 motion.dataset.mode=animated?'pause':'play';motion.title=label;motion.setAttribute('aria-label',label);
 if(p.dataset.src===src)return;
 p.dataset.src=src;p.hidden=true;fallback.removeAttribute('hidden');
 // Do not invite a pause until we actually have an animation, but keep the resume button focused and tappable.
 motion.hidden=!(pose&&!reducedAndy.matches&&(!animated||document.activeElement===motion));
 p.onload=()=>{
  if(p.dataset.src!==src||!p.naturalWidth)return;
  p.hidden=false;p.toggleAttribute('data-animated',p.src===src&&!!animated);fallback.setAttribute('hidden','');
  motion.hidden=!pose||reducedAndy.matches||(!!animated&&p.src!==src);
 };
 p.onerror=()=>{
  if(p.dataset.src!==src)return;
  if(p.src!==stillAndy){motion.hidden=true;p.src=stillAndy;return;}
  p.hidden=true;fallback.removeAttribute('hidden');
 };
 p.src=src;
 if(p.complete&&p.naturalWidth)p.onload();
}
$('#andy-motion').onclick=()=>{andyMotion=!andyMotion;showAndyPortrait();};
reducedAndy.addEventListener('change',()=>{if($('#andy-dialog').open)showAndyPortrait();});
function playAndy(lines,after=null){
 const d=$('#andy-dialog');if(d.open)return;
 andyLines=lines;andyStep=0;andyFrom=document.activeElement;andyAfter=after;andyReading=false;
 $('#andy-read').setAttribute('aria-pressed','false');$('#andy-voice-status').textContent='';
 drawAndy();d.showModal();$('#andy-next').focus();
}
function welcomeAndy(){
 playAndy([
  {pose:'welcome',title:'Hallo, schön, dass du da bist!',text:'Ich bin Andy. Gemeinsam richten wir ein Zuhause für deinen Hamster ein.'},
  {pose:'shop',title:'Im Laden helfe ich dir.',text:'Schau zuerst bei den Spiel-Pflegestellen und wähle einen Hamster. Dann zeige ich dir, welches Gehege und welches Zubehör zu ihm passen. Dein Hamster zieht erst ein, wenn alles bereit ist.'}
 ],()=>{try{localStorage.setItem('4m3-hamsterheim-andy-intro-v1','1');}catch{}});
}
function explainAndy(reason){
 playAndy([{pose:'warning',title:'Moment, das passt noch nicht!',text:reason}]);
}
$('#andy-next').onclick=()=>{
 if(andyStep+1>=andyLines.length){$('#andy-dialog').close();return;}
 stopAndyVoice();andyStep++;drawAndy();$('#andy-next').focus();
};
$('#andy-skip').onclick=()=>$('#andy-dialog').close();
$('#andy-read').onclick=()=>{
 if(andyReading){andyReading=false;stopAndyVoice();$('#andy-voice-status').textContent='';}
 else andyReading=readAndy();
 $('#andy-read').setAttribute('aria-pressed',String(andyReading));
};
$('#andy-dialog').addEventListener('close',()=>{
 stopAndyVoice();andyReading=false;const after=andyAfter,from=andyFrom;andyAfter=null;andyFrom=null;
 const p=$('#andy-portrait');
 p.onload=p.onerror=null;delete p.dataset.src;p.hidden=true;p.removeAttribute('src');$('#andy-fallback').removeAttribute('hidden');$('#andy-motion').hidden=true;
 after?.();if(from?.isConnected&&from!==document.body)from.focus({preventScroll:true});else $('#work-title').focus({preventScroll:true});
});

function el(tag,txt,cls){
 const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;
}
function icon(name,color){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const use=document.createElementNS(svg.namespaceURI,'use');use.setAttribute('href','#'+name);svg.setAttribute('aria-hidden','true');
 if(color)svg.style.color=color;svg.append(use);return svg;
}
function button(txt,action){const b=el('button',txt);b.type='button';b.onclick=action;return b;}
function format(n){return n.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:3});}
function persist(){
 const data=H.safe(s);if(!data||!liveReady)return;
 const record={project,game,id,data,updated:Date.now(),finished:false};
 queue=queue.then(()=>S.write(record)).catch(()=>{saveBlocked=true;updateStorageText();});
}
function updateStorageText(){const e=$('#storage');if(e)e.textContent=saveBlocked?'Dieser Browser speichert gerade nicht. Der Entwurf bleibt in diesem Tab.':'Der Spielstand bleibt in diesem Browser, ohne Konto und ohne Übertragung an einen Spielserver.';}
function select(label,values,key){
 const w=el('label',label,'field'),input=el('select');input.id=key;input.dataset.setting=key;
 for(const [value,name] of values){const o=el('option',name);o.value=value;input.append(o);}
 input.value=s[key];input.onchange=()=>{
  s[key]=typeof s[key]==='number'?Number(input.value):input.value;s.bedding=false;syncSetting(key,input);
  status='';persist();updatePlan();updateChecks();updateButton();
 };w.append(input);return w;
}
function syncSetting(key,changed){
 all('[data-setting="'+key+'"]').forEach(x=>{if(x!==changed)x.value=s[key];});
}
function number(label,key,lo,hi){
 const w=el('label',label,'field'),input=el('input');Object.assign(input,{type:'number',id:key,step:'1',min:lo,max:hi,value:s[key],inputMode:'numeric'});input.dataset.setting=key;
 input.onchange=()=>{const value=Number.isFinite(input.valueAsNumber)?clamp(Math.round(input.valueAsNumber),lo,hi):s[key];if(value!==s[key])s.bedding=false;s[key]=value;input.value=s[key];syncSetting(key,input);persist();updatePlan();updateChecks();updateButton();};w.append(input);return w;
}
const studio=$('#studio'), preview=$('.preview'), planningSide=$('.side'), originalWorkspace=$('.workspace');
const drawer=$('#studio-drawer'), narrowStudio=matchMedia('(max-width: 720px)');
let drawerMode='', drawerFocus=null, cabinetDrag=null, cabinetClickBlocked=false;
function studioActive(){return !studio.hidden;}
function openDrawer(mode,focus=true){
 if(!studioActive())return;
 drawerMode=mode||'';
 for(const [key,button] of [['cabinet',$('#studio-cabinet')],['tasks',$('#studio-checks')]])button.setAttribute('aria-expanded',String(mode===key));
 drawer.hidden=!mode;$('#studio-stock').hidden=mode!=='cabinet';$('#studio-work').hidden=mode!=='tasks';
 $('#studio-scrim').hidden=!(mode&&narrowStudio.matches);
 preview.inert=Boolean(mode&&narrowStudio.matches);
 studio.dataset.drawer=mode||'';
 if(mode){
  $('#studio-drawer-title').textContent=mode==='cabinet'?'Hamsterschrank':s.stage===3?'Einstreu und Prüfliste':'Prüfliste';
  if(mode==='cabinet')renderStudioStock();
  if(focus){drawerFocus=document.activeElement;$('#studio-drawer-close').focus({preventScroll:true});}
 }
}
function closeDrawer(focus=true){
 const before=drawerMode,origin=drawerFocus;
 openDrawer('',false);drawerFocus=null;
 if(focus)(origin?.isConnected&&!drawer.contains(origin)?origin:$(before==='cabinet'?'#studio-cabinet':'#studio-checks'))?.focus({preventScroll:true});
}
narrowStudio.addEventListener('change',()=>{openDrawer(drawerMode,false);});
function showStudio(on){
 if(on===studioActive())return;
 studio.hidden=!on;document.body.classList.toggle('studio-mode',on);
 if(on){
  $('#studio-plan').append(preview);$('#studio-work').append(planningSide);
 }else{
  originalWorkspace.append(preview,planningSide);preview.inert=false;
  drawerMode='';drawerFocus=null;drawer.hidden=true;studio.dataset.drawer='';
  $('#studio-scrim').hidden=true;
  $('#studio-cabinet').setAttribute('aria-expanded','false');$('#studio-checks').setAttribute('aria-expanded','false');
 }
}
function renderStudioStock(){
 if(!studioActive()||drawerMode!=='cabinet')return;
 const prev=$('#studio-stock'),sc=drawer.scrollTop;
 prev.replaceChildren(cabinetContents(true));drawer.scrollTop=sc;
}
function returnToCabinet(item,show=true){
 if(!H.remove(s,item))return;
 if(aim===item){aim=null;aimPos=null;}
 status=H.furniture[item].name+' ist wieder im Hamsterschrank.';
 refresh();
 if(show&&studioActive())openDrawer('cabinet');
}
const plan3dBox=$('#plan-3d');
let plan3d=null,planLoading=null,planFailed=false,planKey='',planDrag=null;
function realPlan(){return plan3d&&!plan3dBox.hidden;}
function stopPlan3d(){
 if(plan3d){const old=plan3d;plan3d=null;old.stop();}
 planKey='';planDrag=null;plan3dBox.hidden=true;
}
function planPreview(item=aim,point=aimPos){
 if(!realPlan())return;
 const r=item&&point&&H.freeRect(s,item,point.x,point.y,true);
 plan3d.placement(r,Boolean(r&&!H.moveFree({...s},item,r.x,r.y)));
}
function setupReal3d(){
 const wants=s.purchasedHousing&&!s.moved&&s.view==='3d';
 if(!s.purchasedHousing||s.moved||planFailed){stopPlan3d();return;}
 if(!wants){plan3d?.active(false);plan3dBox.hidden=true;return;}
 if(!plan3d){
  if(planLoading)return;
  planLoading=import('./3d/gehege3d.min.js?v=7')
    .then(m=>m.start(plan3dBox,{sandDepth:(state,key)=>H.sandDepth(state,key)},{editor:true}))
    .then(r=>{
      planLoading=null;plan3d=r;
      if(s.moved){stopPlan3d();return;}
      plan3dBox.querySelector('canvas').addEventListener('webglcontextlost',()=>{if(plan3d===r)useFallback();});
      updatePlan();
      if(realPlan()&&aim)focusPlan();
    },useFallback);
  return;
 }
 const rects=H.rects(s).map(r=>({...r,covered:H.coveredSand(s,r.id)}));
 const state={...s,bedding:s.stage===3&&s.bedding};
 const key=JSON.stringify([state.length,state.width,state.height,state.bedding,state.depth,state.diameter,state.supports,state.waterOnHouse,state.sandSize,rects.map(r=>[r,H.sandDepth(state,r.id)])]);
 plan3dBox.hidden=false;plan3d.active(true);
 $('#board').hidden=true;
 if(key!==planKey){planKey=key;plan3d.build(state,rects).catch(useFallback);}
 plan3d.panMode(panning);planPreview();camera();
}
function useFallback(){
 planLoading=null;planFailed=true;stopPlan3d();
 if(!s.moved)updatePlan();
}
function focusPlan(item){
 if(realPlan())plan3dBox.querySelector('canvas').focus({preventScroll:true});
 else ((item&&$('[data-piece="'+item+'"]'))||$('.free-floor'))?.focus({preventScroll:true});
}
function showPlacedOptions(){
 const list=el('div',undefined,'tool-actions');
 for(const {id} of H.rects(s))list.append(button(H.furniture[id].name,()=>switchDialog(()=>openEquipment(id))));
 if(s.waterOnHouse)list.append(button(H.furniture.water.name,()=>switchDialog(()=>openEquipment('water'))));
 if(!list.children.length)list.append(el('p','Noch nichts eingerichtet. Wähle zuerst ein Teil im Hamsterschrank.'));
 openDialog('Eingerichtete Teile',list);
}
function camera(){
 const board=$('#board'),scene=$('#scene');
 if(realPlan()){
  scene.dataset.pan='false';$('#pan-toggle').setAttribute('aria-pressed',String(panning));
  $('#rotate-left').hidden=$('#rotate-right').hidden=false;
  $('#zoom-out').disabled=$('#zoom-in').disabled=false;
  plan3d.panMode(panning);return;
 }

 const pad=getComputedStyle(scene), usableW=scene.clientWidth-parseFloat(pad.paddingLeft)-parseFloat(pad.paddingRight)-8;
 const usableH=scene.clientHeight-parseFloat(pad.paddingTop)-parseFloat(pad.paddingBottom)-12;
 if(usableW>1&&usableH>1){
  const w=studioActive()?Math.min(usableW-4,(usableH+1)*s.length/s.width):Math.min(usableW,530,Math.min(usableH,300)*s.length/s.width);
  board.style.width=w+'px';board.style.height=w*s.width/s.length+'px';
 }
 const x=clamp(panX,-scene.clientWidth*.44,scene.clientWidth*.44),y=clamp(panY,-scene.clientHeight*.42,scene.clientHeight*.42);
 scene.style.setProperty('--pan-x',x+'px');scene.style.setProperty('--pan-y',y+'px');scene.style.setProperty('--magnify',magnify);
 scene.dataset.pan=String(panning);$('#pan-toggle').setAttribute('aria-pressed',String(panning));
 $('#rotate-left').hidden=$('#rotate-right').hidden=true;
 $('#zoom-out').disabled=magnify<=.8;$('#zoom-in').disabled=magnify>=2.2;

}
function setView(view){
 s.view=view;panX=0;panY=0;magnify=1;panning=false;status='';persist();updatePlan();
}
function zoom(delta){magnify=clamp(Math.round((magnify+delta)*100)/100,.8,2.2);camera();}
function svgEl(tag,attrs={},txt){
 const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
 Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(txt)e.textContent=txt;return e;
}
function elevation(){
 const area=$('#elevation');area.replaceChildren();if(area.hidden)return;
 const back=s.view==='back',sideways=['left','right'].includes(s.view),right=s.view==='right',floor=164,scale=105/s.height,bed=s.bedding?Math.round(s.depth*scale):0;
 const svg=svgEl('svg',{viewBox:'0 0 480 193',role:'img','aria-label':({front:'Vorderansicht',back:'Rückansicht',left:'Ansicht von links',right:'Ansicht von rechts'}[s.view])+(bed?', Einstreu eingefüllt':', Stützen auf leerem Boden')});
 const rect=(x,y,w,h,fill,extra={})=>svgEl('rect',{x,y,width:w,height:h,fill,...extra});
 svg.append(rect(25,34,430,132,'#ecf8ed',{rx:7,stroke:'#6f9a81','stroke-width':3}),rect(24,164,432,8,'#875d42',{rx:3}),rect(30,36,420,9,s.vent?'#769f84':'#b18860',{opacity:.6}));
 if(bed)svg.append(rect(28,floor-bed,424,bed,'#d9b786',{opacity:.42}));
 const pins=H.rects(s).sort((a,b)=>sideways?(right?b.x-a.x:a.x-b.x):(back?a.y-b.y:b.y-a.y));
 for(const {id:item,x:cx,y:cy,w,d} of pins){
  const u=cx/s.length,v=cy/s.width;
  const x=sideways?40+398*(right?1-v:v):27+426*(back?1-u:u);
  const supported=s.supports.includes(item),bath=['sand','sand2','sand3'].includes(item);
  const under=['house','cork'].includes(item),height=supported?Math.round((item==='wheel'?9:under?20:25)*scale):0;
  const y=floor-height,groundBed=bed&&item!=='wheel'&&!bath,surface=groundBed?floor-bed+2:floor;
  const width=item==='water'?28:item==='wheel'?56:bath?Math.min(210,(sideways?d/s.width:w/s.length)*420):under?66:46;
  const zh=item==='wheel'?Math.max(41,s.diameter*scale):under?45:item==='water'?24:36;
  if(supported){
   const foot=bed&&groundBed?Math.min(y+7,surface+3):floor;
   if(foot>y)svg.append(rect(x-width*.28,y,5,foot-y,'#8e5e3b'),rect(x+width*.28-5,y,5,foot-y,'#8e5e3b'));
   if(!bed||!groundBed||y<surface)svg.append(rect(x-width*.4,y-2,width*.8,4,'#a77449',{rx:1}));
  }
  const buried=groundBed&&under;
  const use=svgEl('use',{href:'#'+(bath&&H.coveredSand(s,item)?'sand-covered':H.furniture[item].icon),x:x-width/2,y:(buried?surface+8:y)-zh*.88,width,height:zh});
  svg.append(use);
  if(buried){svg.append(svgEl('path',{d:`M${x-width*.34} ${surface+2}q7 -10 14 0v7h-14z`,fill:'#573c2b'}));}
  if(item==='digbox'&&s.moved&&s.view==='front'){
   const g=svgEl('g',{class:'digging',transform:`translate(${x} ${y-11})`});
   g.append(svgEl('ellipse',{cx:-5,cy:1,rx:11,ry:7,fill:H.species[s.species].color}),svgEl('circle',{cx:3,cy:-4,r:4,fill:H.species[s.species].color}),svgEl('circle',{cx:6,cy:-1,r:1.6,fill:'#2b2620'}));
   for(const [x1,y1] of [[10,-3],[13,-7],[16,-4]])g.append(svgEl('circle',{cx:x1,cy:y1,r:1.8,class:'corn-grain',fill:'#e8c373'}));
   svg.append(g);
  }
  if(item==='house'&&s.waterOnHouse)svg.append(svgEl('use',{href:'#water',x:x-15,y:(buried?surface:y)-41,width:30,height:23}));
 }
 svg.append(svgEl('text',{x:34,y:54,'font-size':11,fill:'#14452f','font-family':'system-ui','font-weight':700},sideNames[s.view].toLocaleUpperCase('de-DE')));
 if(bed)svg.append(svgEl('text',{x:34,y:156,'font-size':11,fill:'#423526','font-family':'system-ui','font-weight':700},s.depth+' cm Einstreu'));
 area.append(svg);
}
function updatePlan(){
 const scene=$('#scene');
 const has=s.purchasedHousing;
 $('.preview').hidden=!has;$('#setup-home').disabled=!has;
 $('.views').hidden=!has;$('#camera').hidden=!has;$('#measure').hidden=!has;
 $('#waiting-plan').hidden=has;scene.dataset.empty=String(!has);
 if(!has){
  stopPlan3d();$('#board').hidden=true;$('#elevation').hidden=true;$('#place-tip').textContent='';
  return;
 }scene.dataset.view=s.view==='3d'?'2d':s.view;scene.dataset.bedding=String(s.stage!==2&&s.bedding);scene.dataset.vent=String(s.vent);
 $('#side-view').value=Object.hasOwn(sideNames,s.view)?s.view:'';
 all('button[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===s.view)));
 const board=$('#board');board.hidden=Object.hasOwn(sideNames,s.view);$('#elevation').hidden=!board.hidden;
 board.dataset.bedding=String(s.stage!==2&&s.bedding);board.style.setProperty('--fill',Math.min(100,s.depth*2)+'%');board.replaceChildren();camera();
 const floor=el('div',undefined,'free-floor');
 floor.tabIndex=0;
 floor.setAttribute('aria-label','Freier Bauplan. Ein Teil wählen, dann mit Pfeiltasten den Platz bewegen und mit Enter ablegen.');
 for(const [x,y] of [[0,0],[1,0],[0,1],[1,1]]){
  const mark=el('i',undefined,'plan-mark');mark.style.left=x*100+'%';mark.style.top=y*100+'%';floor.append(mark);
 }
 for(const r of H.rects(s)){
  const item=r.id,b=button('',()=>{});b.className='free-piece';b.dataset.piece=item;
  b.setAttribute('aria-label',H.furniture[item].name+' – anklicken für Optionen oder mit Pfeiltasten verschieben');b.title=H.furniture[item].name;
  positionPiece(b,r);
  const group=el('span',undefined,'piece');group.append(icon(H.coveredSand(s,item)?'sand-covered':H.furniture[item].icon));
  if(item==='house'&&s.waterOnHouse){const bowl=icon('water');bowl.classList.add('roof-bowl');group.append(bowl);}
  if(s.supports.includes(item)&&!s.bedding)group.append(el('span',undefined,'stilts'));
  b.append(group);b.disabled=s.stage!==2;b.onclick=()=>{if(!aim&&!panning&&s.stage===2)openEquipment(item);};
  floor.append(b);
 }
 board.append(floor);
 floor.dataset.placing=String(Boolean(aim));
 if(aim){
  const cursor=el('span',undefined,'free-cursor');cursor.setAttribute('aria-hidden','true');
  if(!aimPos)aimPos={x:s.length/2,y:s.width/2};
  positionPiece(cursor,H.freeRect(s,aim,aimPos.x,aimPos.y,true));floor.append(cursor);
 }
 if(s.moved){const pet=icon('hamster',H.species[s.species].color);pet.id='resident';board.append(pet);}
 $('#measure').textContent=`${s.length} × ${s.width} × ${s.height} cm · ${format(s.length*s.width/10000)} m²`;
 const fill=$('#plan-sand-progress');fill.replaceChildren();if(s.stage>=2)fill.append(sandMeter('placed','Aufgestellt',studioActive()));
 if(s.stage===3&&s.bedding)$('#measure').textContent+=' · Buddeleinstreu getrennt';

 $('#place-tip').dataset.active=String(Boolean(status||aim||s.view==='3d'&&planFailed));
 $('#place-tip').textContent=status||(aim?`${H.furniture[aim].name}: Tippe auf die gewünschte Stelle. Mit Esc brichst du ab.`:'')||(s.view==='3d'&&planFailed?'3D ist in diesem Browser nicht verfügbar. Du kannst im 2D-Plan weiter einrichten.':'')||(s.stage===3&&s.bedding?s.depth+' cm Einstreu im Buddelbereich':s.stage===2?(board.hidden?'Zum Platzieren: 2D oder 3D wählen.':'Teil aus dem Schrank wählen oder vorhandene Einrichtung ziehen.'):'Innenmaße in Zentimetern');
 elevation();setupReal3d();
}
function beforeNext(){return s.stage===0?[]:H.checks(s).filter(c=>c.step<=s.stage&&!c.ok);}
function petMissing(){return s.stage===0&&!s.petProfile&&!s.purchasedHousing;}
function pendingCart(key){return s.cart.some(id=>H.products[id]?.key===key);}
function stepProblem(c){
 const buy=(key,category,label)=>pendingCart(key)?['Warenkorb öffnen',()=>openShop('cart')]:[label,()=>openShop(category)];
 switch(c.id){
  case 'order-cage':return buy('cage','cages','Gehege ansehen');
  case 'area':case 'height':case 'vent':return ['Passendes Gehege ansehen',()=>openShop('cages')];
  case 'furnishings':{
   const item=c.items[0];
   if(item==='sand'){
    const blocked=H.inaccessibleBaths(s)[0];
    if(blocked)return ['Zugang freimachen',()=>startPlace(blocked)];
    const owned=H.sandKeys.find(k=>H.owned(s,k)&&!H.placed(s,k));
    if(owned)return ['Sandschale aufstellen',()=>startPlace(owned)];
   }
   if(H.owned(s,item))return [H.furniture[item].name+' platzieren',()=>startPlace(item)];
   return buy(item,categoryFor(item),H.furniture[item].name+' im Laden ansehen');
  }
  case 'stilts': return ['Stützen setzen',()=>{
   if(s.stage!==2)go(2);
   openEquipment(c.items[0]);
  }];
  case 'wheel':return buy('wheel','wheels','Laufräder ansehen');
  case 'sand':{
   if(c.items.length)return ['Sandbad verschieben',()=>startPlace(c.items[0])];
   const item=H.sandKeys.find(k=>H.owned(s,k)&&!H.placed(s,k));
   if(item)return ['Vorhandene Schale aufstellen',()=>startPlace(item)];
   if(H.sandKeys.some(pendingCart))return ['Warenkorb öffnen',()=>openShop('cart')];
   return ['Sandbäder ansehen',()=>openShop('sand')];
  }
  case 'layout':return ['Bauplan öffnen',()=>{if(s.stage!==2)go(2);closeDrawer(false);focusPlan();}];
  case 'order-bedding':return buy('bedding','fittings','Einstreu im Laden ansehen');
  case 'depth':return ['Streutiefe ändern',()=>{$('#depth')?.focus();$('#depth')?.scrollIntoView({block:'nearest'});}];
  case 'spread':return ['Jetzt Einstreu verteilen',()=>$('#spread')?.click()];
  default:return null;
 }
}
function updateStepGuide(){
 const out=$('#step-guide');out.replaceChildren();out.hidden=s.stage===0||s.stage===4;
 if(out.hidden)return;
 const todo=beforeNext(), first=todo[0];
 const completed=['','Dein Gehege ist bereit. Jetzt kannst du einrichten.','Die Einrichtung passt und steht sicher. Jetzt kannst du einstreuen.','Alles ist bereit. Jetzt kann dein Hamster einziehen.'][s.stage];
 const copy=el('div',undefined,'step-guide-copy');copy.setAttribute('role','status');
 const prior=first&&first.step<s.stage, isSpread=first?.id==='spread';
 const actionTitle={'order-cage':'Gehege bestellen',area:'Grundfläche prüfen',height:'Gehegehöhe prüfen',vent:'Gitterabdeckung wählen',furnishings:'Einrichtung ergänzen',stilts:'Stützen setzen',wheel:'Laufrad prüfen',sand:'Sandfläche ergänzen',layout:'Freien Platz schaffen','order-bedding':'Einstreu bestellen',depth:'Streutiefe anpassen',spread:'Einstreu verteilen'};
 out.dataset.ready=String(!first);
 copy.append(el('strong',first?(prior?'Zuerst einen früheren Schritt abschließen':isSpread?'Jetzt fehlt nur noch: Einstreu verteilen':'Als Nächstes: '+(actionTitle[first.id]??first.title)):'Bereit zum Weitergehen'),
  el('p',first?.tip??completed));
 out.append(copy);
 if(first){
  const fix=stepProblem(first);
  if(fix)out.append(button(fix[0],fix[1]));
  if(todo.length>1)out.append(button(`Alle offenen Punkte (${todo.length})`,()=>focusStepGuide(true)));
 }
}
function focusStepGuide(list=false){
 const inStudio=studioActive();
 if(inStudio)openDrawer('tasks',false);
 const target=$(list?'#checks':'#step-guide');
 target.tabIndex=-1;target.focus({preventScroll:true});
 if(inStudio){
  const header=drawer.querySelector('.studio-drawer-head');
  drawer.scrollTop=Math.max(0,drawer.scrollTop+target.getBoundingClientRect().top-header.getBoundingClientRect().bottom-5);
 }else target.scrollIntoView({block:'nearest'});
}
function updateChecks(){
 const out=$('#checks');out.replaceChildren();
 updateStepGuide();
 if(s.stage<1||s.stage>3)return;
 const upTo=H.checks(s).filter(c=>c.step<=s.stage);
 const all=upTo.filter(c=>c.step===s.stage||!c.ok);
 const ul=el('ul',undefined,'checklist');ul.setAttribute('aria-label','Prüfliste für den Einzug');
 out.append(el('h3','Prüfliste · '+upTo.filter(c=>c.ok).length+' von '+upTo.length+' erfüllt'));
 for(const c of all){
  const li=el('li',undefined,c.ok?'ok':'');const mark=el('span',c.ok?'✓':'○');mark.setAttribute('aria-label',c.ok?'Erfüllt':'Noch offen');
  const t=el('span');t.append(el('b',c.title));if(!c.ok)t.append(el('small',c.tip));li.append(mark,t);ul.append(li);
 }out.append(ul);
}
function currentNextLabel(){
 if(petMissing())return 'Hamster auswählen';
 if(s.stage===1&&!s.purchasedHousing)return pendingCart('cage')?'Zum Warenkorb':'Zum Laden';
 return ['Zum Einkauf','Einrichten','Einstreuen','Einziehen','Eingezogen'][s.stage];
}
function updateButton(){
 const b=$('#next');b.textContent=currentNextLabel();
 b.disabled=s.stage===4;b.hidden=s.stage===4;b.onclick=next;
 const inline=$('#form .view-plan');if(inline)inline.textContent=currentNextLabel();
 const pending=beforeNext().length;
 if(studioActive())$('#studio-checks').textContent=(s.stage===3?'Einstreu':'Prüfliste')+(pending?` · ${pending}`:' ✓');
}
function guide(){
 const a=H.species[s.species];
 $('#benny').textContent=[
 'Hi, ich bin Andy, der KI-Hamster von 4M3. Schau in die Profile der Spiel-Pflegestellen und wähle einen Hamster aus. Dein Hamster bekommt später ein Gehege ganz für sich allein.',
 `Such im Laden ein Gehege aus, leg es in den Warenkorb und bestell es. Für deinen Hamster planen wir im Spiel mindestens ${format(a.area/10000)} m² am Stück. ${a.tip}`,
 'Noch keine Einstreu! Plane erst die Plätze. Haus, Rad, Sandbad und schwere Verstecke stehen auf sicheren Stützen. So sackt nichts ab, wenn dein Hamster darunter buddelt.',
 'Jetzt kommt die Einstreu um die Stützen herum. Das Mehrkammernhaus liegt darunter: Lass den Eingang frei und mach das Dach erreichbar. Die Rad- und Sandzone bleiben frei.',
 'Geschafft! Jetzt kann dein Hamster in Ruhe sein neues Zuhause erkunden. Wenn mal ein echter Hamster einziehen soll, besprich den Plan vorher mit seiner Pflegestelle.'
 ][s.stage];
}
const cm=n=>n.toLocaleString('de-DE')+' cm²';
function sandMeter(where,label,compact=false){
 const p=H.sandProgress(s,where),row=el('div',undefined,'sand-meter');
 const line=el('strong',compact?'Sand: '+p.area.toLocaleString('de-DE')+' / '+cm(p.target):label+': '+cm(p.area)+' von '+cm(p.target));row.append(line);
 const status=el('span',p.missing?(compact?'Es fehlen '+p.missingPercent+' %':'Es fehlen '+p.missingPercent+' % ('+cm(p.missing)+').'):where==='placed'?(compact?'Spielziel erreicht':'Spielziel erreicht.'):'Genug Sandfläche zum Aufstellen.');
 const gauge=el('progress');gauge.max=p.target;gauge.value=Math.min(p.target,p.area);gauge.setAttribute('aria-label',label+': Fläche für das Spielziel');
 row.append(gauge,status);if(where==='placed'&&H.inaccessibleBaths(s).length)row.append(el('span','Zugang am Halbdeckelbad freilassen. Versperrte Schalen zählen nicht.'));return row;
}
function sandGuide(where='placed'){
 const box=el('aside',undefined,'sand-guide');box.setAttribute('aria-label','Andy erklärt: Sandfläche und Halbdeckel');
 const a=el('a','Pflegestelle: Sandbad teilweise überdachen');a.href=lidGuide;a.target='_blank';a.rel='noopener';
 box.append(el('strong','Andy erklärt: Sandbäder ergänzen sich'),
  el('p','Ein großes Bad oder mehrere passende Schalen: Die nutzbaren Innenflächen zählen zusammen. Für das Spiel zählt Sand erst, wenn die Schalen im Gehege stehen. Tiefe Buddeleinstreu kommt zusätzlich dazu.'),
  sandMeter('placed','Aufgestellt'));
 if(where==='cart')box.append(sandMeter('cart','Mit deiner Bestellung verfügbar'));
 box.append(el('p','Ein Halbdeckel schafft einen geschützten Rückzugsplatz im Sand. Die andere Hälfte bleibt offen, und der Hamster muss bequem darunter und wieder herauskommen. Der Deckel verändert die nutzbare Sandfläche nicht.'),a,
  button('Als Sprechblase ansehen',()=>playAndy([{pose:'explain',title:'Klein oder groß?',text:'Du kannst mehrere Sandschalen kombinieren. Die Anzeige zeigt, wie viel Sandfläche noch fehlt. Unter einem Halbdeckel liegt ein geschützter Platz im Sand; die andere Hälfte bleibt zum Einsteigen und Wälzen offen.'}])));
 return box;
}
function itemHint(item){
 const size=H.itemSize(s,item);
 if(item==='wheel')return `${H.furniture.wheel.tip} Für diese Art: mindestens ${H.species[s.species].wheel} cm Innendurchmesser. Lass vor dem Rad Platz zum Einsteigen.`;
 if(item==='hazel')return H.furniture.hazel.tip+' Reinige geeignete Zweige vor der Verwendung. Manche Pflegestellen erhitzen geeignetes, unbehandeltes Holz nach der Reinigung. Das macht ungeeignetes Holz nicht sicher. Lass das Holz trocken und kühl werden.';
 if(item==='sand')return `${H.furniture.sand.tip} ${s.species==='robo'?'Für den Roborowski planen wir im Spiel mindestens 2.000 cm² Sandfläche. Zwei Schalen mit je 25 × 40 cm kannst du getrennt aufstellen.':'Im Spiel wählen wir mindestens '+H.species[s.species].sand.join(' × ')+' cm.'}`;
 const where={house:'Das Haus kommt in den tiefen Buddelbereich, der Eingang bleibt frei.',hide:'Gut erreichbar auf dem Weg zwischen Haus und Futter platzieren.',water:'Auf einer sicheren, ebenen Fläche oder auf dem Hausdach aufstellen.',digbox:'An die Frontscheibe stellen, damit man beim Buddeln zuschauen kann.'}[item]||'';
 return [H.furniture[item].tip,where,size?`Stellfläche im Plan: etwa ${size.join(' × ')} cm.`:''].filter(Boolean).join(' ');
}
function startPlace(item){
 if(s.moved||!s.purchasedHousing)return;
 if(!H.owned(s,item)){openShop(categoryFor(item));return;}
 if(s.stage!==2)go(2);
 chosen=item;aim=item;aimPos=null;panning=false;status='';
 if(Object.hasOwn(sideNames,s.view))setView('2d');else updatePlan();
 if(studioActive())closeDrawer(false);else $('.preview').scrollIntoView({block:'start'});
 focusPlan();
}
function positionPiece(el,r){
 if(!r)return;
 Object.assign(el.style,{left:r.left/s.length*100+'%',top:r.back/s.width*100+'%',width:r.w/s.length*100+'%',height:r.d/s.width*100+'%'});
}
function boardPoint(floor,x,y){
 // Invert the projected quadrilateral, including the perspective of the slanted plan.
 const [a,b,c,d]=[...floor.querySelectorAll('.plan-mark')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y];});
 const u=[b[0]-d[0],b[1]-d[1]],v=[c[0]-d[0],c[1]-d[1]];
 const k=[a[0]-b[0]-c[0]+d[0],a[1]-b[1]-c[1]+d[1]];
 const det=u[0]*v[1]-u[1]*v[0];if(!det)return null;
 const g=(k[0]*v[1]-k[1]*v[0])/det,h=(u[0]*k[1]-u[1]*k[0])/det;
 const ax=(1+g)*b[0]-a[0]-g*x,ay=(1+g)*b[1]-a[1]-g*y;
 const bx=(1+h)*c[0]-a[0]-h*x,by=(1+h)*c[1]-a[1]-h*y;
 const dx=x-a[0],dy=y-a[1],den=ax*by-ay*bx;if(!den)return null;
 return {x:s.length*(dx*by-dy*bx)/den,y:s.width*(ax*dy-ay*dx)/den};
}
function finishPlacement(item,point,focus=true){
 if(!point)return;
 if(H.moveFree(s,item,point.x,point.y)){
  aim=null;aimPos=null;status=H.furniture[item].name+' steht jetzt hier.';refresh();
 }else{
  status=H.checkPlacement(s,item,point.x,point.y).reason||'Wähle einen freien Platz.';updatePlan();
 }
 if(focus)focusPlan(item);
}
const plan=$('#board');
plan.addEventListener('click',e=>{
 const hit=placementClick;
 if(hit&&e.detail>0&&performance.now()-hit.t<320&&Math.hypot(e.clientX-hit.x,e.clientY-hit.y)<18){
  placementClick=null;e.preventDefault();e.stopImmediatePropagation();
 }
},true);
plan.addEventListener('pointerdown',e=>{
 placementClick=null;
 const floor=e.target.closest('.free-floor'),item=e.target.closest('[data-piece]')?.dataset.piece;
 if(!floor||panning||s.stage!==2||!e.isPrimary||e.button!==0||(!aim&&!item))return;
 const point=boardPoint(floor,e.clientX,e.clientY);if(!point)return;
 const r=!aim&&H.rects(s).find(x=>x.id===item);
 pieceDrag={floor,id:e.pointerId,item:aim||item,tap:!aim,x:e.clientX,y:e.clientY,dx:r?r.x-point.x:0,dy:r?r.y-point.y:0};
 (e.target.closest('[data-piece]')||plan).setPointerCapture(e.pointerId);
});
plan.addEventListener('pointermove',e=>{
 const d=pieceDrag;if(d?.id!==e.pointerId||Math.hypot(e.clientX-d.x,e.clientY-d.y)<5&&!d.dragged)return;
 d.dragged=true;const point=boardPoint(d.floor,e.clientX,e.clientY);if(!point)return;
 if(!d.ghost){d.ghost=el('span',undefined,'free-cursor');d.ghost.setAttribute('aria-hidden','true');d.floor.append(d.ghost);}
 const preview=H.freeRect(s,d.item,point.x+d.dx,point.y+d.dy,true);
 positionPiece(d.ghost,preview);
 d.ghost.dataset.conflict=String(!H.moveFree({...s},d.item,point.x+d.dx,point.y+d.dy));
});
plan.addEventListener('pointerup',e=>{
 const d=pieceDrag;if(d?.id!==e.pointerId)return;pieceDrag=null;d.ghost?.remove();
 if(d.tap&&!d.dragged)return;
 if(d.dragged&&d.tap&&drawerMode==='cabinet'&&drawer.contains(document.elementFromPoint(e.clientX,e.clientY))){returnToCabinet(d.item,false);return;}
 placementClick={x:e.clientX,y:e.clientY,t:performance.now()};
 const point=boardPoint(d.floor,e.clientX,e.clientY);
 if(point)finishPlacement(d.item,{x:point.x+d.dx,y:point.y+d.dy},e.pointerType!=='touch');
});
for(const type of ['pointercancel','lostpointercapture'])plan.addEventListener(type,()=>{pieceDrag?.ghost?.remove();pieceDrag=null;});
plan.addEventListener('keydown',e=>{
 if(s.stage!==2)return;
 if(e.key==='Escape'&&aim){aim=null;aimPos=null;status='Platzieren abgebrochen.';updatePlan();$('.free-floor')?.focus();return;}
 if(aim&&e.key==='Enter'){e.preventDefault();finishPlacement(aim,aimPos||{x:s.length/2,y:s.width/2});return;}
 const item=aim||e.target.closest('[data-piece]')?.dataset.piece;
 const r=aim?aimPos:H.rects(s).find(o=>o.id===item);
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!item||!r||!dir)return;
 e.preventDefault();const n=e.shiftKey?5:1, next={x:r.x+n*dir[0],y:r.y+n*dir[1]};
 if(aim){const fitted=H.freeRect(s,aim,next.x,next.y,true);if(fitted)aimPos={x:fitted.x,y:fitted.y};positionPiece($('.free-cursor'),fitted);}
 else finishPlacement(item,next);
});
// Empty-space dragging belongs to the camera. Dragging a model or choosing
// a placement spot is captured first so OrbitControls does not move the view.
function planEvent(e){return realPlan()&&e.target===plan3dBox.querySelector('canvas');}
plan3dBox.addEventListener('pointerdown',e=>{
 if(!planEvent(e)||panning||s.stage!==2||e.button!==0||!e.isPrimary||e.shiftKey||e.ctrlKey||e.metaKey)return;
 const item=aim||plan3d.pieceAt(e.clientX,e.clientY);
 if(!item)return;
 const point=plan3d.floorAt(e.clientX,e.clientY,!aim);
 if(!point)return;
 const r=!aim&&H.rects(s).find(x=>x.id===item);
 planDrag={id:e.pointerId,item,tap:!aim,x:e.clientX,y:e.clientY,dx:r?r.x-point.x:0,dy:r?r.y-point.y:0};
 e.stopPropagation();e.target.setPointerCapture(e.pointerId);
},true);
plan3dBox.addEventListener('pointermove',e=>{
 const d=planDrag;if(!planEvent(e)||d?.id!==e.pointerId)return;
 e.stopPropagation();
 if(!d.dragged&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;
 d.dragged=true;
 const p=plan3d.floorAt(e.clientX,e.clientY,true);
 planPreview(d.item,p&&{x:p.x+d.dx,y:p.y+d.dy});
},true);
plan3dBox.addEventListener('pointerup',e=>{
 const d=planDrag;if(!planEvent(e)||d?.id!==e.pointerId)return;
 e.stopPropagation();planDrag=null;planPreview();
 if(d.tap&&!d.dragged){openEquipment(d.item);return;}
 if(d.dragged&&d.tap&&drawerMode==='cabinet'&&drawer.contains(document.elementFromPoint(e.clientX,e.clientY))){returnToCabinet(d.item,false);return;}
 const p=plan3d.floorAt(e.clientX,e.clientY,d.dragged);
 if(p&&plan3dBox.contains(document.elementFromPoint(e.clientX,e.clientY)))finishPlacement(d.item,{x:p.x+d.dx,y:p.y+d.dy},e.pointerType!=='touch');
},true);
for(const type of ['pointercancel','lostpointercapture'])plan3dBox.addEventListener(type,()=>{
 if(planDrag){planDrag=null;planPreview();}
},true);
plan3dBox.addEventListener('keydown',e=>{
 if(!planEvent(e)||e.altKey||e.ctrlKey||e.metaKey)return;
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(aim&&(dir||e.key==='Enter'||e.key==='Escape')){
  e.preventDefault();e.stopPropagation();
  if(e.key==='Escape'){aim=null;aimPos=null;status='Platzieren abgebrochen.';updatePlan();return;}
  if(e.key==='Enter'){finishPlacement(aim,aimPos);return;}
  const n=e.shiftKey?5:1,r=H.freeRect(s,aim,aimPos.x+dir[0]*n,aimPos.y+dir[1]*n,true);
  if(r)aimPos={x:r.x,y:r.y};
  planPreview();return;
 }
 const cmd={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'zoom-in','=':'zoom-in','-':'zoom-out','[':'turn-left',']':'turn-right'}[e.key];
 if(cmd){e.preventDefault();plan3d.step(cmd);}
 else if(e.key==='Enter'&&s.stage===2){e.preventDefault();showPlacedOptions();}
},true);
function categoryFor(item){return item==='wheel'?'wheels':['sand','sand2','sand3'].includes(item)?'sand':item==='cage'?'cages':'fittings';}
function equipmentFields(item){
 const area=el('div',undefined,'equipment-fields');
 if(['wheel','sand','sand2','sand3'].includes(item)){
  const own=H.owned(s,item);
  const choice=item==='wheel'?`Ø ${s.diameter} cm innen`:H.sandOptions[H.sandKind(s,item)].name+(H.coveredSand(s,item)?' mit Halbdeckel':'');
  area.append(el('p',own?'Vorhanden: '+choice+' · Für eine andere Größe bestellst du die passende Variante.':'Noch nicht bestellt.'),button(item==='wheel'?'Laufräder im Laden':'Sandbäder im Laden',()=>switchDialog(()=>openShop(categoryFor(item)))));
 }
 return area;
}
function openEquipment(item){
 const body=el('div',undefined,'equipment-panel'),note=el('p',itemHint(item));
 const idx=H.placed(s,item)?0:-1,have=H.owned(s,item);
 const p=Object.values(H.products).find(p=>p.key===item&&H.bought(s,p));if(p)body.append(HamsterPreview.create(p,s,H,el,button));
 const actions=el('div',undefined,'tool-actions');
 if(have)actions.append(button(idx>=0?'Neuen Platz wählen':'Platz im Gehege wählen',()=>switchDialog(()=>startPlace(item))));
 else if(!['wheel','sand','sand2','sand3'].includes(item))actions.append(button('Im Zubehörladen suchen',()=>switchDialog(()=>openShop(categoryFor(item)))));
 if(idx>=0&&H.heavy.includes(item))actions.append(button(s.supports.includes(item)?'Stützen stehen':'Auf Stützen stellen',()=>{H.support(s,item);refresh();$('#dialog').close();}),button('Stütze selber bauen',()=>switchDialog(()=>openWorkshop(item))));
 if(item==='water'&&have&&H.placed(s,'house'))actions.append(button('Napf aufs Haus stellen',()=>{H.onRoof(s);refresh();$('#dialog').close();}));
 if(idx>=0||item==='water'&&s.waterOnHouse){
  if(studioActive())actions.append(button('Zurück in den Hamsterschrank',()=>switchDialog(()=>returnToCabinet(item))));
  else actions.append(button('Zurück in den Hamsterschrank',()=>{returnToCabinet(item,false);$('#dialog').close();}));
 }
 if(['sand','sand2','sand3'].includes(item))body.append(sandGuide());
 else body.append(note);
 body.append(equipmentFields(item),actions);
 if(item==='hazel'){
  const source=el('a','Pflegestelle: Holzzubehör reinigen');source.href='https://www.hamsternestnordwest-auffangstation.de/hamstergehege-reinigen/';source.target='_blank';source.rel='noopener';body.append(source);
 }
 openDialog(H.furniture[item].name,body);
}
function listCard(route,expanded=false){
 const details=el('details',undefined,'shopping-list');details.open=expanded;
 const list=H.shoppingList(s),missing=list.filter(x=>!x.have).length;
 details.append(el('summary',`Einkaufsliste · ${missing?`${missing} fehlen`:'alles da'}`));
 const ul=el('ul');
 for(const item of list){
  const li=el('li'),state=el('span',item.have?'✓ Vorhanden':item.pending?'Im Korb':'Fehlt','shopping-state');
  if(item.have)state.classList.add('have');
  const label=item.have?el('span',item.label):button(item.label,()=>route(item.pending?'cart':item.category));
  li.append(label,state);ul.append(li);
 }
 details.append(ul);
 return details;
}
function productDetail(p){
 if(p.offer){const [l,w,h]=p.offer.size;return `${l} × ${w} × ${h} cm innen · ${format(l*w/10000)} m² · gesicherter Gitterdeckel`;}
 if(p.diameter)return `${p.diameter} cm Innendurchmesser · geschlossene Lauffläche ohne Sprossen.`;
 if(p.sandSize){
  const a=H.sandOptions[p.sandSize],n=H.bowlArea(s,p.key,p.sandSize);
  if(!a.size)return 'Eine Sandzone für alte Spielstände.';
  const target=H.sandTarget(s);
  return `${a.size.join(' × ')} cm innen · ${cm(n)} · ${n<target?'Ergänzt die Sandfläche, reicht allein für dieses Spielziel nicht.':'Deckt das Spielziel für Sandfläche allein.'}`;
 }
 if(p.reject)return p.key==='wheel'?'Offene Sprossen statt durchgehender Lauffläche.':'Mit Duftzusatz.';
 if(p.key==='bedding')return 'Unparfümiert. Damit kann dein Hamster stabile Gänge in der tiefen Einstreu anlegen.';
 return H.supplies[p.key]?.tip||itemHint(p.key);
}
function cabinetContents(inStudio=false){
 const body=el('div',undefined,'cabinet-grid');
 body.append(el('p',inStudio?'Tippe auf „Ins Gehege stellen“ und dann auf den Boden. Bereits eingerichtete Dinge kannst du zurückräumen.':'Hier liegt, was du bestellt hast. Nimm Zubehör aus dem Schrank und platziere es im Gehege.'));
 const stock=[...s.owned,...(s.purchasedBedding?['bedding']:[])].sort((a,b)=>Number(isPlaced(a))-Number(isPlaced(b)));
 if(!stock.length)body.append(el('p','Im Schrank ist noch nichts. Schau zuerst im Hamsterladen vorbei.'));
 for(const key of stock){
  const f=H.furniture[key],name=f?.name||H.supplies[key]?.name||'Grabfähige Einstreu';
  const card=el('article',undefined,'cabinet-card');card.dataset.cabinetItem=key;
  const placed=isPlaced(key);
  if(f)card.append(icon(H.coveredSand(s,key)?'sand-covered':f.icon));
  card.append(el('strong',name));
  const note=f?(placed?'Im Gehege':'Im Schrank'):H.supplies[key]?.tip||(s.bedding?'Schon verteilt':'Bereit zum Einstreuen');
  card.append(el('small',note));
  if(f){
   const action=button(placed?'Versetzen':'Ins Gehege stellen',()=>{
    if(cabinetClickBlocked)return;
    if(inStudio)startPlace(key);else switchDialog(()=>startPlace(key));
   });
   action.disabled=!s.purchasedHousing;
   if(inStudio&&s.stage===2)action.dataset.cabinetDrag=key;
   const details=button('Details',()=>inStudio?openEquipment(key):switchDialog(()=>openEquipment(key)));
   card.append(action,details);
   if(inStudio&&placed)card.append(button('Zurück in den Schrank',()=>{if(s.stage===3)go(2);returnToCabinet(key,false);drawer.querySelector('[data-cabinet-item="'+key+'"] button')?.focus();}));
  }else if(key==='bedding'&&s.stage===3)card.append(button('Zur Einstreu',()=>inStudio?openDrawer('tasks'):switchDialog(()=>go(3))));
  body.append(card);
 }
 body.append(button('Zum Laden',()=>inStudio?openShop('fittings'):switchDialog(()=>openShop('fittings'))));
 if(inStudio)body.append(button('Hilfe zum Einrichten',()=>$('#help').click()));
 return body;
}
function openCabinet(){
 if(studioActive())openDrawer('cabinet');
 else openDialog('Hamsterschrank',cabinetContents());
}
const cabinet=$('#studio-stock');
cabinet.addEventListener('pointerdown',e=>{
 const handle=e.target.closest('[data-cabinet-drag]');
 cabinetClickBlocked=false;
 if(!handle||e.pointerType!=='mouse'||e.button!==0||narrowStudio.matches||Object.hasOwn(sideNames,s.view))return;
 cabinetDrag={id:e.pointerId,item:handle.dataset.cabinetDrag,x:e.clientX,y:e.clientY};
 handle.setPointerCapture(e.pointerId);
});
function moveCabinetGhost(e){
 const d=cabinetDrag;if(d?.id!==e.pointerId)return;
 if(!d.ghost){
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;
  d.ghost=el('span',H.furniture[d.item].name,'studio-drag-label');d.ghost.setAttribute('aria-hidden','true');studio.append(d.ghost);
 }
 d.ghost.style.transform=`translate(${e.clientX+10}px,${e.clientY+12}px)`;
}
cabinet.addEventListener('pointermove',moveCabinetGhost);
cabinet.addEventListener('pointerup',e=>{
 const d=cabinetDrag;if(d?.id!==e.pointerId)return;cabinetDrag=null;
 if(!d.ghost)return;
 d.ghost.remove();cabinetClickBlocked=true;setTimeout(()=>{cabinetClickBlocked=false;},0);
 const floor=$('.free-floor'),target=document.elementFromPoint(e.clientX,e.clientY);
 if(!panning&&realPlan()&&plan3dBox.contains(target))finishPlacement(d.item,plan3d.floorAt(e.clientX,e.clientY),false);
 else if(floor?.contains(target)&&!panning)finishPlacement(d.item,boardPoint(floor,e.clientX,e.clientY),false);
});
for(const type of ['pointercancel','lostpointercapture'])cabinet.addEventListener(type,()=>{cabinetDrag?.ghost?.remove();cabinetDrag=null;});
function openShop(tab){
 let mode=tab,sandSlot='sand';
 const body=el('div',undefined,'shop'),nav=el('div',undefined,'shop-nav'),feedback=el('p','Alles hier bleibt im Spiel. Du brauchst weder Geld noch Punkte.','shop-feedback'),items=el('div',undefined,'shop-stock'),footer=el('div',undefined,'shop-footer');
 const title=el('h3',undefined,'shop-heading');
 feedback.setAttribute('role','status');
 const labels={cages:'Gehege',fittings:'Zubehör',wheels:'Laufräder',sand:'Sandbäder',supplies:'Vorräte',list:'Einkaufsliste',cart:'Warenkorb'};
 const tabs=Object.fromEntries(Object.entries(labels).map(([id,name])=>[id,button(name,()=>draw(id))]));
 tabs.cart.id='show-cart';nav.append(...Object.values(tabs));body.append(nav,feedback,title,items,footer);
 function tell(txt,error=false){feedback.textContent=txt;feedback.dataset.error=String(error);feedback.scrollIntoView({block:'nearest'});}
 function draw(which,focus){
  mode=which;
  for(const [id,b] of Object.entries(tabs))b.setAttribute('aria-pressed',String(which===id));
  tabs.cart.textContent=`Warenkorb (${s.cart.length})`;title.textContent=labels[which]||'Zubehör';
  items.replaceChildren();footer.replaceChildren();
  if(which==='list'){items.append(listCard(draw,true));}
  else if(which==='cart'){
   if(!s.cart.length)items.append(el('p','Dein Warenkorb ist leer. Such dir im Laden aus, was auf deiner Einkaufsliste steht.'));
   for(const id of s.cart){
    const p=H.products[id],a=el('article',undefined,'cart-line');
    const remove=button('Entfernen',()=>{H.removeFromCart(s,id);persist();updateChecks();updateButton();draw('cart','cart');tell(p.name+' aus dem Korb genommen.');});
    remove.setAttribute('aria-label',p.name+' aus dem Warenkorb entfernen');
    a.append(el('strong',p.name),remove);items.append(a);
   }
   if(s.cart.some(id=>H.products[id]?.sandSize))items.append(sandMeter('cart','Mit deiner Bestellung verfügbar'));
   const order=button('Bestellen',()=>{
    const r=H.orderCart(s);
    if(!r.ok){tell('Andy: Nein. '+r.reason,true);explainAndy(r.reason);return;}
    status='Bestellung angekommen. Dein Zubehör ist im Hamsterschrank.';persist();render();draw('list','list');
    if(s.stage===1&&s.purchasedHousing&&beforeNext().length===0)footer.append(button('Gehege einrichten',()=>switchDialog(()=>go(2))));
    else if(s.stage===3&&s.purchasedBedding)footer.append(button('Zur Einstreu',()=>switchDialog(()=>focusStepGuide())));
    else footer.append(button('Hamsterschrank öffnen',()=>switchDialog(openCabinet)));
    tell(`Bestellung angekommen: ${r.n} Artikel. Erst jetzt gehören sie dir.`);
   });
   order.id='place-order';order.className='order';order.disabled=!s.cart.length;
   footer.append(el('span',s.cart.length+' im Warenkorb'),order);
  }else{
   if(which==='sand'){
    items.append(sandGuide('cart'));
    const bowls=el('div',undefined,'sand-slots');bowls.setAttribute('role','group');bowls.setAttribute('aria-label','Sandschale auswählen');
    for(const [i,key] of H.sandKeys.entries()){
     const b=button('Schale '+(i+1),()=>{sandSlot=key;draw('sand');items.querySelector('[aria-pressed=true]')?.focus();});
     b.setAttribute('aria-pressed',String(key===sandSlot));bowls.append(b);
    }
    items.append(bowls);
   }
   for(const p of Object.values(H.products).filter(x=>x.category===which&&!x.legacy&&!x.covered&&(which!=='sand'||x.key===sandSlot))){
    const card=el('article',undefined,'shop-card');
    const have=H.bought(s,p)||H.bought(s,H.products[p.id+'-covered']||p),pending=s.cart.includes(p.id)||s.cart.includes(p.id+'-covered');
    const inspect=button('Ansehen',()=>detail(s.cart.includes(p.id+'-covered')||H.bought(s,H.products[p.id+'-covered']||p)&&!H.bought(s,p)?H.products[p.id+'-covered']:p));inspect.dataset.product=p.id;
    inspect.setAttribute('aria-label',p.name+' ansehen');
    if(['sand','sand2','sand3'].includes(p.key))card.append(icon('sand'));
    else if(p.key==='wheel')card.append(icon('wheel'));
    else if(Object.hasOwn(H.furniture,p.key))card.append(icon(H.furniture[p.key].icon));
    card.append(el('strong',p.name),el('p',pending?'Im Warenkorb':have?'Vorhanden':productDetail(p)),inspect);
    items.append(card);
   }
  }
  if(which!=='cart')footer.append(el('span',s.cart.length+' im Warenkorb'),button('Warenkorb ansehen',()=>draw('cart','cart')));
  if(focus)(tabs[focus]||items.querySelector(`[data-product="${focus}"]:not(:disabled)`)||tabs.cart).focus({preventScroll:true});
  refreshShopLabels();
 }
 function detail(p){
  const current=mode, backId=p.id.replace(/-covered$/,''), reason=H.offered(s,p),have=H.bought(s,p),pending=s.cart.includes(p.id);
  title.textContent=p.name;items.replaceChildren();footer.replaceChildren();
  const panel=el('article',undefined,'product-detail');
  const preview=HamsterPreview.create(p,s,H,el,button);
  panel.append(button('← Zurück zur Auswahl',()=>draw(current,backId)),preview,el('p',productDetail(p)));
  if(p.sandSize&&!p.legacy){
   const variant=H.products[p.covered?backId:backId+'-covered'];
   const toggle=button('Halbdeckel',()=>{detail(variant);items.querySelector('.sand-cover-toggle')?.focus();});toggle.className='sand-cover-toggle';
   toggle.setAttribute('aria-pressed',String(p.covered));
   panel.append(toggle,el('p',p.covered?'Die hintere Hälfte bietet Deckung. Lass vor der offenen Hälfte oder seitlich davon genug Platz, damit der Hamster hinein- und herauskommt.':'Optional: Ein Halbdeckel bietet Deckung, ohne das Sandbad ganz zu verschließen.'));
  }
  if(H.heavy.includes(p.key))panel.append(el('p','Andy: Stell dieses Teil auf sichere Stützen, bevor Einstreu hineinkommt.'));
  if(reason){
   const why=el('p','Andy: '+reason,'product-warning');
   panel.append(why,button('Andy erklärt es',()=>explainAndy(reason)));
  }else if(!H.furniture[p.key]&&!H.supplies[p.key])panel.append(el('p',p.offer?'Andy: Die zusammenhängende Fläche und die Höhe passen zu deinem Hamster.':'Andy: Unparfümierte Einstreu eignet sich hier zum Buddeln.'));
  const take=button(have?'Schon vorhanden':pending?'Im Warenkorb':'In den Warenkorb',()=>{
   const r=H.addToCart(s,p.id);
   if(!r.ok){tell('Andy: '+r.reason,true);explainAndy(r.reason);return;}
   persist();updateChecks();updateButton();detail(p);tell(p.name+' liegt im Warenkorb. Noch nicht bestellt.');footer.lastElementChild.focus();
  });
  take.id='add-product';take.disabled=Boolean(reason)||have||pending;
  tabs.cart.textContent=`Warenkorb (${s.cart.length})`;refreshShopLabels();
  footer.append(take,button('Warenkorb ansehen',()=>draw('cart','cart')));
  items.append(panel);panel.firstElementChild.focus({preventScroll:true});panel.scrollIntoView({block:'nearest'});
 }
 draw(mode);openDialog('Hamsterladen',body);
}
function refreshShopLabels(){
 const e=$('#stock-count');if(e)e.textContent=availableStock()+' im Schrank';
 const label=`Warenkorb (${s.cart.length})`;for(const c of [$('#cart-shortcut'),$('#setup-cart')])if(c)c.textContent=label;
 $('#studio-cart').setAttribute('aria-label',label);$('#studio-cart span').textContent=s.cart.length;
}
function isPlaced(item){return H.placed(s,item)||item==='water'&&s.waterOnHouse;}
function availableStock(){return s.owned.filter(item=>!isPlaced(item)).length;
}
function refresh(){persist();updatePlan();updateChecks();updateButton();refreshShopLabels();renderStudioStock();}
function switchDialog(fn){
 $('#dialog').addEventListener('close',fn,{once:true});$('#dialog').close();
}
function openWorkshop(item){
 const body=el('div',undefined,'workshop');
 body.append(el('p','Andy: Schwere Dinge gehören auf eine feste Platte mit Stützen bis zum Gehegeboden. So kann beim Buddeln nichts absacken.'));
 const steps=el('ol');
 for(const line of [
  'Lass dir eine unbehandelte, ausreichend feste Buchen- oder Pappelsperrholzplatte im Baumarkt zuschneiden. Verwende hier kein Kiefern- oder anderes Nadelholz. Glätte Schnittkanten und kontrolliere das Holz auf Splitter.',
  'Nimm gleich lange Buchenrundstäbe. Hamsterpfötchen Oldenburg nennt 15 mm Durchmesser als Untergrenze für angenagte Stelzen. Verwende bei größeren oder schwereren Teilen stärkere Stützen und eine dickere Platte. Das Maß allein garantiert keine Tragfähigkeit.',
  'Befestige die Stützen fest und standsicher. Falls du schraubst: bohre vor und verwende nur Schrauben, deren Köpfe und Spitzen weder herausstehen noch für den Hamster erreichbar sind. Falls du leimst: lösemittelfreien Holzleim verwenden, Überstände abwischen und nach Herstellerangabe vollständig aushärten lassen.',
  'Gerade, trockene und kräftige Haselstücke kommen nur infrage, wenn sie nicht morsch sind, keine Spitzen haben und sich so stabil montieren lassen wie Rundholz. Bei Zweifeln nimm glattes Buchenrundholz. Bei angenagten oder lockeren Stützen sofort nachbessern.',
  'Stell die Ebene vor dem Einstreuen auf den festen Gehegeboden, prüfe sie mit dem vorgesehenen Gewicht auf Wackeln und Kippen und halte Einstieg und Laufwege frei.'
 ])steps.append(el('li',line));
 const source=el('a','Pflegestelle Hamsterpfötchen Oldenburg: Artgerechtes Zubehör');source.href='https://www.hamsterpfoetchen-oldenburg.de/artgerechtes-zubehor';source.target='_blank';source.rel='noopener';
 body.append(steps,source);
 if(item&&H.placed(s,item)&&H.heavy.includes(item)){
  const confirm=el('label',undefined,'switch'),tick=el('input');tick.type='checkbox';
  confirm.append(tick,el('span','Im Spiel geprüft: Stützen stehen fest, keine scharfen Kanten.'));
  const use=button('Selbstbau verwenden',()=>{
   if(!tick.checked)return;H.support(s,item);status='Selbstgebaute Stütze gesetzt: '+H.furniture[item].name+'.';refresh();$('#dialog').close();
  });use.disabled=true;tick.onchange=()=>use.disabled=!tick.checked;
  body.append(confirm,use);
 }else body.append(el('p','Tippe auf ein bereits platziertes schweres Zubehör, um dort eine selbstgebaute Stütze einzusetzen.','compact'));
 openDialog('Werkstatt: Stützen selber bauen',body);
}
function render(focus=false){
 const work=$('#form'),a=H.species[s.species],adopted=Foster.get(s.petProfile);work.replaceChildren();document.body.dataset.stage=s.stage;
 const habitat=s.stage===4&&s.moved;
 const build=s.purchasedHousing&&(s.stage===2||s.stage===3)&&!habitat;
 showStudio(build);
 $('#studio-title').textContent=s.stage===3?'Einstreu verteilen':'Gehege einrichten';
 $('#studio-checks').textContent=s.stage===3?'Einstreu':'Prüfliste';
 $('#setup-nav').hidden=s.stage<1||habitat;
 document.body.classList.toggle('habitat-mode',habitat);
 $('#habitat').hidden=!habitat;$('#main').hidden=habitat||build;$('.topbar').hidden=habitat||build;
 if(habitat){
  stopPlan3d();$('#habitat-title').textContent=adopted?'Gehege für '+adopted.name:'Dein Gehege';
  $('#habitat-title').title=adopted?adopted.name+' · '+a.name+' · '+Foster.details(adopted):'Dein Gehege';
  HamsterHabitat.open(s);updateButton();
  if(focus)$('#habitat-title').focus({preventScroll:true});
  return;
 }
 HamsterHabitat.close();
 $('#work-title').textContent=['Wähle deinen Hamster','Kaufe das Gehege ein','Richte das leere Gehege ein','Fülle die Einstreu ein','Willkommen zu Hause!'][s.stage];
 all('[data-step]').forEach(b=>{b.disabled=s.moved||Number(b.dataset.step)>s.stage;b.removeAttribute('aria-current');if(Number(b.dataset.step)===s.stage)b.setAttribute('aria-current','step');});
 if(s.stage===0){
  work.append(Foster.render(s.petProfile,H.species,pet=>{
   s.petProfile=pet.id;
   if(s.species!==pet.species){s.species=pet.species;if(!s.purchasedHousing)H.applyPreset(s);s.depth=H.species[pet.species].depth;s.bedding=false;}
   persist();render();$('#foster-'+pet.id)?.focus({preventScroll:true});
  },{el,button,icon}));
 }else if(s.stage===1){
  if(adopted)work.append(el('p','Du richtest für '+adopted.name+' ein: '+a.name+' · '+Foster.details(adopted)+'.','foster-summary'));
  const shop=button('Gehege im Laden ansehen',()=>openShop('cages'));shop.className='shop-launch';
  if(s.purchasedHousing)work.append(el('p',`Bestellt: ${s.length} × ${s.width} × ${s.height} cm innen mit belüftetem Deckel.`,'order-status'));
  else work.append(el('p','Ohne bestelltes Gehege bleibt der Bauplan geschlossen. Suche im Laden eine passende Größe.','compact'));
  work.append(shop);
 }else if(s.stage===2){
  const supply=el('div',undefined,'supply');
  const stock=el('span',availableStock()+' im Schrank','compact');stock.id='stock-count';
  supply.append(button('Hamsterschrank öffnen',openCabinet),button('Selber bauen',()=>openWorkshop()),stock);
  work.append(el('p','Wähle ein Teil im Hamsterschrank und tippe auf den Boden. Bereits platzierte Teile kannst du frei ziehen. Tippe auf ein Teil für Stützen und weitere Optionen.','compact'),supply);
 }else if(s.stage===3){
  const depth=number('Einstreu im Buddelbereich (cm)','depth',5,55);
  const spread=button('Einstreu verteilen',()=>{
   if(!H.spread(s)){focusStepGuide();return;}
   status='Einstreu verteilt. Der Hauseingang bleibt frei.';refresh();
  });spread.id='spread';
  if(s.purchasedBedding)work.append(depth,spread);else work.append(button('Einstreu im Laden ansehen',()=>openShop('fittings')));
  work.append(el('p','Tiefe Einstreu hält Gänge stabil. Das eingegrabene Mehrkammernhaus bleibt über den Eingang erreichbar.','compact'));
 }else{
  const result=el('div',undefined,'result');result.append(el('p',(adopted?.name||a.name)+' ist eingezogen.'),el('p','Kapitel 1 ist abgeschlossen. Füttern, Wasser wechseln und die tägliche Pflege folgen in einer späteren Version.'),button('Neu anfangen',confirmReset));work.append(result);
 }
 if(build){
  const goBack=button(s.stage===3?'Zurück zum Einrichten':'Zur Einkaufsübersicht',()=>go(s.stage===3?2:1));goBack.className='studio-back-step';work.append(goBack,button('Hilfe zum Einrichten',()=>$('#help').click()));
 }
 if(s.stage>=1&&s.stage<4){
  const shopbar=el('div',undefined,'order-bar'),cart=button(`Warenkorb (${s.cart.length})`,()=>openShop('cart'));cart.id='cart-shortcut';
  shopbar.append(cart);work.append(shopbar,listCard(openShop,s.stage===1));
 }
 if(s.stage<4){
  const c=button(['Zum Einkauf',s.purchasedHousing?'Zur Einrichtung':'Zum Laden','Weiter zur Einstreu','Hamster einziehen lassen'][s.stage],next);c.className='view-plan';work.append(c);
 }
 guide();updatePlan();updateChecks();updateButton();refreshShopLabels();renderStudioStock();
 if(build&&s.stage===3&&!drawerMode&&!focus)openDrawer('tasks',false);
 if(build&&focus){
  if(s.stage===3)openDrawer('tasks');else {closeDrawer(false);$('#studio-title').focus({preventScroll:true});}
  return;
 }
 if(focus){const title=$('#work-title');title.focus({preventScroll:true});if(s.stage>0&&innerWidth<730)title.scrollIntoView({block:'nearest'});}
}
function go(n){s.stage=n;aim=null;aimPos=null;panning=false;status='';persist();render(true);}
function next(){
 if(!liveReady||s.moved)return;
 if(s.stage===0){
  if(petMissing()){
   const hint=$('#step-guide'),message=el('div',undefined,'step-guide-copy');
   message.setAttribute('role','status');
   message.append(el('strong','Wähle zuerst deinen Hamster'),el('p','Öffne eine Spiel-Pflegestelle und bestätige ein Profil. Die Hamsterart bestimmt, welches Gehege und Zubehör passen.'));
   hint.dataset.ready='false';hint.hidden=false;hint.replaceChildren(message);
   const target=$('#foster-selection')||$('#work-title');
   target.focus({preventScroll:true});hint.scrollIntoView({block:'nearest'});
   return;
  }
  return go(1);
 }
 if(s.stage===1&&!s.purchasedHousing)return openShop(pendingCart('cage')?'cart':'cages');
 if(beforeNext().length){focusStepGuide();return;}
 if(s.stage<3)go(s.stage+1);
 else{
  s.moved=true;go(4);
  if(!document.fullscreenElement)try{document.documentElement.requestFullscreen?.()?.catch(()=>{});}catch{}
 }
}
function openDialog(title,...parts){dialogFrom=document.activeElement;$('#dialog-title').textContent=title;$('#dialog-content').replaceChildren(...parts);$('#dialog').showModal();$('#close').focus();}
$('#close').onclick=()=>$('#dialog').close();
 $('#dialog').addEventListener('close',()=>{if(!$('#dialog').open&&!document.activeElement?.closest('.free-floor,#plan-3d canvas'))dialogFrom?.focus({preventScroll:true});});
$('#help').onclick=()=>{
 const description=[
 'Wechsle die Spiel-Pflegestelle und vergleiche die Profile nach Alter, Geschlecht und Hamsterart. Wähle einen Hamster aus und tippe auf „Zum Einkauf“.',
 'Wähle im Laden ein passendes Gehege aus. Lege es in den Warenkorb und tippe dort auf „Bestellen“. Dann öffnet sich der Bauplan. In der Einkaufsliste siehst du, was noch fehlt.',
 'Bestelle Zubehör im Laden. Nimm ein Teil aus dem Hamsterschrank und tippe für seinen Platz auf den Gehegeboden. Ziehe ein Teil an einen neuen Platz oder tippe es an, um Stützen hinzuzufügen. In 3D dreht das Ziehen auf einem freien Bereich die Kamera. Im 2D-Plan lassen sich die Teile auch mit den Pfeiltasten verschieben.',
 'Bestelle grabfähige, staubarme Einstreu. Erst nach den Stützen verteilst du sie. Stelle die Tiefe ein, tippe „Einstreu verteilen“ und schau in der Seitenansicht nach. Wenn alle Häkchen da sind, kann dein Hamster einziehen.',
 'Dein Hamster erkundet das eingerichtete Gehege, rennt im Laufrad und wälzt sich im Sandbad. Wechsle zwischen 2D und 3D. In 3D dreht Ziehen die Ansicht. Mit „Verschieben“ bewegst du stattdessen den Bildausschnitt. Das geht auch mit zwei Fingern, gedrückter rechter Maustaste oder den Pfeiltasten im 3D-Bild. Mit einer Spreizgeste oder dem Mausrad zoomst du. ⤢ zeigt wieder das ganze Gehege; ↷ dreht um eine Achtelrunde. Tippe auf das Mehrkammernhaus, um zu sehen, wie dein Hamster darin verschwindet. Die tägliche Pflege kommt später.'
 ][s.stage];const sources=document.querySelector('.info details').cloneNode(true);
 openDialog('Hilfe',el('p',description),button('Andy kennenlernen',welcomeAndy),el('p','Unter „Seite“ wechselst du zwischen vorne, hinten, links und rechts. Mit + und − zoomst du. Aktiviere „Verschieben“, um den Plan zu ziehen. In 3D drehen die Pfeile, „Einpassen“ setzt die Kamera zurück.'),sources);
};
$('#habitat-help').onclick=()=>{
 openDialog('Gehege beobachten',
 el('p','3D: Links verschiebst du den Bildausschnitt. Rechts drehst du mit ↶ und ↷, zoomst mit + und − und passt mit ⤢ das ganze Gehege wieder ein.'),
 el('p','Ziehen und Pinch-Zoom funktionieren weiterhin. Am Computer: Gehege anklicken, dann Pfeiltasten zum Verschieben, + und − zum Zoomen, [ und ] zum Drehen. Alle Bildschirmtasten sind auch per Tab und Eingabetaste erreichbar.'),
 el('p','Wenn dein Hamster ins Haus geht, ist er eine Weile nicht zu sehen. Mit „Haus beobachten“ kannst du den Hamster zur Luke schicken oder ihn wieder herauslocken.'));
};
function confirmReset(){
 const question=el('p','Möchtest du wirklich neu anfangen? Dein aktuelles Gehege und dein Vorrat werden zurückgesetzt. Andere 4M3-Spielstände bleiben unberührt.');
 const cancel=button('Abbrechen',()=>$('#dialog').close());
 const accept=button('Ja, neu anfangen',()=>{
  s=H.initial();chosen='house';aim=null;panning=false;status='';panX=panY=0;magnify=1;persist();
  $('#dialog').addEventListener('close',()=>{render();window.scrollTo(0,0);$('#foster-selection')?.focus({preventScroll:true});},{once:true});
  $('#dialog').close();
 });
 if($('#dialog').open){$('#dialog-title').textContent='Wirklich neu anfangen?';$('#dialog-content').replaceChildren(question,cancel,accept);}
 else openDialog('Wirklich neu anfangen?',question,cancel,accept);
 cancel.focus();
}
$('#settings').onclick=()=>{
 const storage=el('p');storage.id='storage';
 const reset=button('Gehege neu beginnen',confirmReset);
 const profile=el('a','Gemeinsames 4M3-Spielerprofil');profile.href='https://4m3projects.github.io/infos/projekte/spiele/#spielerprofil';profile.target='_blank';profile.rel='noopener';const p=el('p');p.append(profile);
 openDialog('Einstellungen',storage,p,reset);updateStorageText();
};
$('#share').onclick=async()=>{
 if(navigator.share){try{await navigator.share({title:'Hamsterheim 4M3',url});return;}catch(e){if(e.name==='AbortError')return;}}
 const input=el('input');input.readOnly=true;input.value=url;input.setAttribute('aria-label','Öffentliche Spieladresse');input.style.cssText='max-width:100%;width:100%;min-height:44px;';
 openDialog('Spiel teilen',el('p','Der Link enthält keinen Spielstand.'),input,button('Link kopieren',async()=>{try{await navigator.clipboard.writeText(url);input.select();}catch{input.focus();input.select();}}));
};
const full=$('#fullscreen');
if(!document.documentElement.requestFullscreen)full.hidden=true;
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}};
document.addEventListener('fullscreenchange',()=>full.setAttribute('aria-label',document.fullscreenElement?'Vollbild beenden':'Vollbild'));
all('button[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
$('#side-view').onchange=e=>{if(e.target.value)setView(e.target.value);};
$('#rotate-left').onclick=()=>plan3d?.step('turn-left');
$('#rotate-right').onclick=()=>plan3d?.step('turn-right');
$('#zoom-in').onclick=()=>realPlan()?plan3d.step('zoom-in'):zoom(.20);$('#zoom-out').onclick=()=>realPlan()?plan3d.step('zoom-out'):zoom(-.20);
$('#pan-toggle').onclick=()=>{panning=!panning;camera();};
$('#camera-reset').onclick=()=>{if(realPlan())plan3d.reset();panX=panY=0;magnify=1;panning=false;camera();};
if(typeof ResizeObserver==='function')new ResizeObserver(camera).observe($('#scene'));else window.addEventListener('resize',camera);
$('#scene').addEventListener('pointerdown',e=>{if(!panning||realPlan())return;e.preventDefault();drag={id:e.pointerId,x:e.clientX,y:e.clientY,panX,panY};e.currentTarget.setPointerCapture(e.pointerId);});
$('#scene').addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;panX=drag.panX+e.clientX-drag.x;panY=drag.panY+e.clientY-drag.y;camera();});
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('#scene').addEventListener(event,()=>drag=null);
$('#setup-home').onclick=()=>{if(s.purchasedHousing)go(2);};
$('#setup-cabinet').onclick=openCabinet;
$('#setup-shop').onclick=()=>openShop(s.purchasedHousing?'fittings':'cages');
$('#setup-cart').onclick=()=>openShop('cart');
$('#studio-cabinet').onclick=()=>drawerMode==='cabinet'?closeDrawer():openDrawer('cabinet');
$('#studio-checks').onclick=()=>drawerMode==='tasks'?closeDrawer():openDrawer('tasks');
$('#studio-drawer-close').onclick=()=>closeDrawer();
$('#studio-scrim').onclick=()=>closeDrawer();
$('#studio-shop').onclick=()=>openShop('fittings');
$('#studio-cart').onclick=()=>openShop('cart');
$('#studio-help').onclick=()=>$('#help').click();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&studioActive()&&drawerMode&&!$('#dialog').open&&!$('#andy-dialog').open){e.preventDefault();closeDrawer();}});

all('[data-step]').forEach(b=>b.onclick=()=>go(Number(b.dataset.step)));
(async()=>{
 try{const row=await S.read(project,game,id);if(row){const data=H.safe(row.data);if(data)s=data;else {saveBlocked=true;id=S.randomId();}}else if(id!=='aktuelles-gehege'){id='aktuelles-gehege';const fallback=await S.read(project,game,id);if(fallback)s=H.safe(fallback.data)||s;}}catch{saveBlocked=true;}
 liveReady=true;render();if(q.has('hilfe'))$('#help').click();else if(s.stage===0&&!introSeen())welcomeAndy();
})();
})();
