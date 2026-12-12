const assert=require('node:assert/strict');
const R=require('../tier-rules'),Online=require('../tier-online');
const dt=1/60;
function awaitRace(g,predicate,input={},limit=500){
 for(let i=0;i<limit&&!predicate(g);i++)R.step(g,dt,typeof input==='function'?input(g):input);
 assert(predicate(g),JSON.stringify({course:g.course,t:g.time,s:g.s,feature:g.feature}));
}
function waitAt(id,lane=0){
 const h=R.featureAt(id,0);
 return Object.assign(R.create(1,id),{s:h.gate,lane});
}
const a=waitAt('crocford');
const f=R.featureAt(a.course,a.s);
assert.equal(R.course('crocford').level,12);
assert.equal(R.course('hippoislands').level,13);
assert.equal(R.nextUnlock(11,'waterhole'),12);
assert.equal(R.nextUnlock(12,'crocford'),13);
assert(!R.needsSimpleGraphics('crocford',['lion']));
assert(!R.needsSimpleGraphics('hippoislands',['lioness']));
function chooseTime(g,f,clear){
 for(let t=0;t<6;t+=.08)if(R.fordClear(f,g.lane,t)===clear&&R.fordClear(f,g.lane,t+dt)===clear){
  g.time=t;return;
 }
 throw Error('Timed window missing');
}
chooseTime(a,f,false);
assert.equal(R.featureHint(a),'crocWait');
R.step(a,dt,{jump:true});
awaitRace(a,x=>x.recoveryTime!=null);
assert.equal(a.hit,'pond');
const splash=a.s;
awaitRace(a,x=>x.recoveryTime>1.15);
assert(a.s<splash&&a.s>f.gate);
assert(R.raftRescuePose(f,a).swimming);
assert(R.raftRescuePose(f,a).turn>2.7);
awaitRace(a,x=>x.recoveryTime==null);
assert.equal(a.s,f.gate);
chooseTime(a,f,true);
assert.equal(R.featureHint(a),'crocJump');
R.step(a,dt,{jump:true});
awaitRace(a,x=>x.s>f.end);
assert(a.recoveryTime==null);
const h=R.featureAt('hippoislands',0);
const b=waitAt('hippoislands',4.6);
assert.equal(R.deckCount(h),3);
assert(Math.abs(h.span-20.6)<1e-6);
for(let index=0;index<3;index++){
 const first=R.raftPose(h,0,index);
 assert.equal(first.halfWidth,2.28); // Same lateral timing window.
 assert(first.halfDepth<.8*first.halfWidth);
 const previousEdge=index?R.raftPose(h,0,index-1).s+first.halfDepth:h.at;
 assert(Math.abs(first.s-first.halfDepth-previousEdge-(index?3.64:1.62))<1e-6);
 assert(first.s-first.halfDepth>h.at&&first.s+first.halfDepth<h.end);
 let min=0,max=0,previous=first;
 for(let t=dt;t<7.2;t+=dt){
  const d=R.raftPose(h,t,index);
  min=Math.min(min,d.lane);max=Math.max(max,d.lane);
  assert(Math.abs(d.lane-previous.lane)<.05&&Math.abs(d.y-previous.y)<.005);
  assert.equal(R.platformAt(h,d.s,d.lane,t).index,index);
  previous=d;
 }
 assert(min< -2.6&&max>2.6);
}
// No steering or repeated tapping needed. Allow 200 ms to react to each prompt.
for(const start of [0,.5,1.3,2.1,3.8,5.1,6.6]){
 const g=waitAt('hippoislands');g.time=start;
 for(let index=0;index<3;index++){
  awaitRace(g,x=>R.featureHint(x)==='hippoJump');
  for(let i=0;i<12;i++)R.step(g,dt,{});
  R.step(g,dt,{jump:true});
  awaitRace(g,x=>x.feature?.phase==='ride'&&x.feature.raft===index);
  assert.equal(g.hitSerial,0);
 }
 assert.equal(R.featureHint(g),'hippoShore');
 R.step(g,dt,{jump:true});awaitRace(g,x=>x.s>h.end);
}
R.step(b,dt,{jump:true});awaitRace(b,x=>x.recoveryTime!=null);
awaitRace(b,x=>x.recoveryTime==null);
for(const id of ['crocford','hippoislands']){
 const g=R.create(5,id),set=new Set(),past=new Set();
 for(let i=0;i<9000&&!g.done;i++){
  R.step(g,dt,R.botInput(g,[g],1));
  if(g.feature?.phase==='ride')set.add(g.feature.raft);
  for(let n=0;n<5;n++)if(g.s>R.featureAt(id,R.total*n).end)past.add(n);
 }
 assert.equal(past.size,5,JSON.stringify(g));
 assert(g.done);
 if(id==='hippoislands')assert.deepEqual([...set],[0,1,2]);
 assert.equal(R.featureAt(id,R.total*4+.01).at-R.featureAt(id,0).at,4*R.total);
}
function roundTrip(g){
 const h=R.featureAt(g.course,g.s),pair=[g,{...g}],raw=Online.encodePack(pair,true),out=Online.decodePack(raw,R,pair);
 assert(out&&out.length===2,JSON.stringify({raw,course:g.course,phase:g.feature?.phase,h}));
 for(const key of ['recoveryTime','boardTime'])if(g[key]!=null)assert(Math.abs(out[0][key]-g[key])<.011,key);
}
for(const id of ['crocford','hippoislands','rafts']){
 const h=R.featureAt(id,0),g=waitAt(id,id==='crocford'?0:4.65);
 if(id==='crocford')chooseTime(g,h,false);
 R.step(g,dt,{jump:true});
 for(let i=0;i<2400&&g.s<h.end+.9;i++){roundTrip(g);R.step(g,dt,R.botInput(g,[g],1));}
 assert(g.s>=h.end+.9);
}
// CPU racers must swim and retry just like the player. A timing error is
// possible but never necessary. All three must finish without getting stuck.
const G=require('../tier-ghost');
for(const id of ['hippoislands','rafts','crocford']){
 const pack=R.createGrid(3,['springhare','jackal','zebra','lion'],id);
 const ghosts=pack.map(g=>G.create(3,g.animal,id));
 let falls=0;
 for(let tick=0;tick<8000&&!pack.every(g=>g.done);tick++){
  const inputs=pack.map((g,i)=>i?R.botInput(g,pack,i):{gas:1,jump:g.s>=R.featureAt(id,g.s).gate&&
   ['hippoJump','hippoShore','raftJump','raftShore','crocJump'].includes(R.featureHint(g))});
  R.stepPack(pack,dt,inputs);
  pack.forEach((g,i)=>{
   if(i&&g.recoveryTime===0)falls++;
   G.record(ghosts[i],g);
  });
 }
 assert(pack.every(g=>g.done),id);
 assert(falls>0&&falls<=9,id+' CPU falls: '+falls);
 if(id==='hippoislands'){
  const storage=new Map();
  const io={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)};
  for(const [i,g] of pack.entries()){
   assert(G.save(io,ghosts[i],g.time));
   assert(G.load(io,3,g.time,id),'replay after boarding and rescue');
  }
 }
}
console.log('Three moving hippos, delayed input, CPU mistakes and retries, replays, five passes and online pack roundtrip.');
