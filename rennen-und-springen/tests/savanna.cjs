const assert=require('node:assert/strict');
const R=require('../tier-rules'), G=require('../tier-ghost'), O=require('../tier-online');
const coast=['acacia','waterhole'];
assert.equal(R.nextUnlock(9,'squirrels'),10);
assert.equal(R.nextUnlock(10,'acacia'),11);
assert.equal(R.course('acacia').hazards.length,0);
assert.equal(R.course('waterhole').hazards.length,3);
assert(!R.animalChoices(9,'trial').includes('springhare'));
assert(R.animalChoices(10,'trial').includes('springhare'));
assert(!R.animalChoices(10,'cpu').includes('warthog'));
assert(R.animalChoices(11,'cpu').includes('warthog')&&R.animalChoices(1,'online').includes('warthog'));
for(const c of coast){
 assert(R.needsSimpleGraphics(c, ['fox']));
 assert(G.create(1,'springhare',c)&&G.create(1,'warthog',c));
 for(let pass=1;pass<=5;pass++){
  const t=pass*R.total,p=R.track(t-.001,0,c),q=R.track(t+.001,0,c);
  assert(Math.hypot(p.x-q.x,p.z-q.z)<.003,'checkpoint is continuous');
 }
}
assert(R.needsSimpleGraphics('oval',['warthog']));
assert(!R.needsSimpleGraphics('oval',['fox','deer']));
const initial=R.create(1,'acacia'),a={...initial,animal:'springhare',strikes:new Set(),seen:new Set()},b={...initial,animal:'warthog',strikes:new Set(),seen:new Set()};
for(let i=0;i<180;i++){R.step(a,1/60,{gas:1});R.step(b,1/60,{gas:1});}
assert.deepEqual([a.speed,a.s,a.time],[b.speed,b.s,b.time]);
console.log('Savanna progression, identical speed, separate ghost data, continuous passes and graphic fallback');
