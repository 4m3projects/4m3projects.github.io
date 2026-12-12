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
assert.equal(R.deckCount(h),2);
let yMin=Infinity,yMax=-Infinity,lMin=Infinity,lMax=-Infinity;
for(let t=0;t<3.6;t+=dt){const d=R.raftPose(h,t,0);yMin=Math.min(yMin,d.y);yMax=Math.max(yMax,d.y);lMin=Math.min(lMin,d.lane);lMax=Math.max(lMax,d.lane);}
assert(yMax-yMin>.22&&lMax-lMin>2);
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
 if(id==='hippoislands')assert.deepEqual([...set],[0,1]);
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
console.log('Ford: timed jump, safe return. Hippos: two boarding stages, bottom-driven motion and recovery. Both: five passes and online board/rescue payload roundtrip.');
