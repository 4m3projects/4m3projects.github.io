const assert=require('node:assert/strict');
const R=require('../tier-rules.js');
const flight=R.createEagleFlight(),g=R.create(2,'eagle'),h=R.featureAt('eagle',0);
const p=(t,r=[])=>flight(h,t,r);
const d=(a,b)=>Math.hypot(a.s-b.s,a.lane-b.lane,a.y-b.y);
const cir=Array.from({length:113},(_,i)=>p(i*.05)[0]);
assert(d(cir[0],cir.at(-1))<.001);
assert(Math.max(...cir.map(x=>x.lane))>4.5&&Math.min(...cir.map(x=>x.lane))<-4.5);
g.s=h.gate;g.lane=1.5;
let prev=cir.at(-1), bird, carrying=false, t=5.6;
for(let j=1;j<=148;j++){
 R.step(g,1/60,{gas:1,jump:j===1});
 t+=1/60;
 bird=p(t,g.s>h.gate+.025&&g.s<h.end+.85?[{key:0,s:g.s,lane:g.lane,y:R.featureRise(h,g.s)+1.55}]:[])[0];
 assert(d(bird,prev)<.8);
 carrying ||= bird.carry;
 prev=bird;
}
assert(carrying&&g.s>h.end,'actual rule crosses and lands on the opposite bank');
const landed=bird;
for(let j=1;j<=260;j++){t+=1/60;bird=p(t)[0];assert(d(bird,prev)<.5);prev=bird;}
assert(landed.s-bird.s>15&&!bird.carry,'flies back instead of snapping');
t+=.1;assert(d(bird,p(t)[0])>.2,'orbit continues');
assert.equal(flight(null,t,[]).length,0);
const newPass=R.featureAt('eagle',R.total+1);assert(flight(newPass,t,[])[0].s>R.total);
const multi=R.createEagleFlight();
const both=multi(h,1,[{key:0,s:h.gate+4,lane:-2,y:4},{key:1,s:h.gate+5,lane:2,y:4}]);
assert.equal(both.length,2);
assert.equal(multi(h,2,[{key:1,s:h.gate+8,lane:2,y:4}]).length,2);
console.log('Closed orbit, launch via game rules, continuous pickup/carry/release/return, second pass, two riders and reset pass.');
