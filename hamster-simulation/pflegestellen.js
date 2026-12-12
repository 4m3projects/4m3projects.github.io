(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.HamsterFoster=api;})(globalThis,()=>{
'use strict';
// Fiktive Spielfiguren. Keine Herkunfts-, Kontakt- oder Vermittlungsdaten.
const ages={young:'Jung',adult:'Erwachsen',senior:'Älter'};
const sexes={f:'Weiblich',m:'Männlich'};
const shelters=[
 ['sonnenkorn','Sonnenkorn',[
  ['fips','Fips','dsungare','young','m',3,'Schaut neugierig aus dem Korkgang, wenn es abends ruhig wird.'],
  ['maja','Maja','robo','adult','f',9,'Erkundet neue Wege gern von Versteck zu Versteck.'],
  ['bruno','Bruno','gold','senior','m',20,'Mag einen ruhigen Start und ein dunkles Haus zum Schlafen.'],
 ]],
 ['nestlicht','Nestlicht',[
  ['motte','Motte','gold','young','f',3,'Sammelt Körner und trägt sie in ihre Vorratskammer.'],
  ['birk','Birk','robo','senior','m',18,'Wälzt sich gern im Sand und zieht sich danach zurück.'],
  ['keks','Keks','dsungare','adult','m',11,'Ist abends am liebsten zwischen Korkrinde und Einstreu unterwegs.'],
 ]],
 ['pfotenwinkel','Pfotenwinkel',[
  ['pippa','Pippa','robo','young','f',4,'Flitzt gern ein kurzes Stück und hält dann Ausschau.'],
  ['toffi','Toffi','gold','adult','m',10,'Untersucht neue Ecken am liebsten in seinem eigenen Tempo.'],
  ['lotti','Lotti','dsungare','senior','f',19,'Schläft tagsüber gern tief in ihrem weichen Nest.'],
 ]],
].map(([id,name,rows])=>({id,name,animals:rows.map(([key,name,species,age,sex,months,note])=>({id:key,name,species,age,sex,months,note,shelter:id}))}));
const profiles=Object.fromEntries(shelters.flatMap(s=>s.animals.map(a=>[a.id,a])));
function get(id){return typeof id==='string'&&Object.hasOwn(profiles,id)?profiles[id]:null;}
function details(a){return ages[a.age]+' · ca. '+a.months+' Monate · '+sexes[a.sex];}

function render(selected, species, onSelect, {el,button,icon}) {
 const box=el('section',undefined,'foster-picker');
 box.setAttribute('aria-label','Pflegestellen und Hamsterprofile im Spiel');
 const notice=el('p','Alle Pflegestellen und Hamster hier sind erfunden. Das ist keine echte Tiervermittlung.','foster-notice');
 const label=el('label','Pflegestelle im Spiel','field foster-select');
 const select=el('select');select.id='foster-selection';
 for(const shelter of shelters){const opt=el('option',shelter.name);opt.value=shelter.id;select.append(opt);}
 select.value=get(selected)?.shelter||shelters[0].id;
 label.append(select);
 const active=get(selected),chosen=el('p',active?'Ausgewählt: '+active.name+'. Das Gehege richtest du für '+active.name+' ein.':'Wähle einen Hamster aus, um sein Zuhause einzurichten.','foster-choice');
 const title=el('h3','Hamster dieser Pflegestelle','foster-title');title.id='foster-title';
 const list=el('div',undefined,'foster-grid');list.setAttribute('role','group');list.setAttribute('aria-labelledby',title.id);
 function draw(){
  const shelter=shelters.find(s=>s.id===select.value)||shelters[0];
  list.replaceChildren(...shelter.animals.map(a=>{
   const card=el('article',undefined,'foster-profile');
   const head=el('div',undefined,'foster-profile-head');
   head.append(icon('hamster',species[a.species].color),el('h4',a.name));
   const tags=el('p',details(a),'foster-tags');
   const selectPet=button(selected===a.id?'Ausgewählt':'Auswählen',()=>onSelect(a));
   selectPet.id='foster-'+a.id;selectPet.setAttribute('aria-pressed',String(selected===a.id));
   selectPet.setAttribute('aria-label',selected===a.id?a.name+' ausgewählt':a.name+' auswählen');
   card.append(head,el('p',species[a.species].name,'foster-species'),tags,el('p',a.note,'foster-note'),selectPet);
   return card;
  }));
 }
 select.addEventListener('change',draw);draw();
 box.append(notice,label,chosen,title,list);
 return box;
}
return {shelters,get,details,render};
});
