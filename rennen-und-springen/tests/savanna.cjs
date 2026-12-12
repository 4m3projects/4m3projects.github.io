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
 assert(!R.needsSimpleGraphics(c, [...R.savannaAnimals,undefined]));
 assert(R.needsSimpleGraphics(c, ['jackal','future-animal']));
 assert(G.create(1,'springhare',c)&&G.create(1,'warthog',c));
 for(let pass=1;pass<=5;pass++){
  const t=pass*R.total,p=R.track(t-.001,0,c),q=R.track(t+.001,0,c);
  assert(Math.hypot(p.x-q.x,p.z-q.z)<.003,'checkpoint is continuous');
 }
}
assert(!R.needsSimpleGraphics('oval',['warthog']));
assert(!R.needsSimpleGraphics('oval',['fox','deer']));
const initial=R.create(1,'acacia'),a={...initial,animal:'springhare',strikes:new Set(),seen:new Set()},b={...initial,animal:'warthog',strikes:new Set(),seen:new Set()};
for(let i=0;i<180;i++){R.step(a,1/60,{gas:1});R.step(b,1/60,{gas:1});}
assert.deepEqual([a.speed,a.s,a.time],[b.speed,b.s,b.time]);
console.log('Savanna progression, identical speed, separate ghost data, continuous passes and graphic fallback');
assert.equal(R.animalForCourse('hare',10,'trial','acacia'),'springhare');
assert.equal(R.animalForCourse('springhare',10,'trial','oval'),'hare');
assert.equal(R.animalForCourse('dog',10,'cpu','acacia'),'jackal');
assert.equal(R.animalForCourse('deer',12,'trial','acacia'),'zebra');
assert.equal(R.animalForCourse('cat',13,'trial','waterhole'),'lion');
assert.equal(R.animalForCourse('lioness',13,'trial','oval'),'cat');
assert.equal(R.animalForCourse('deer',1,'online','waterhole'),'zebra');
assert.deepEqual(R.animalChoices(1,'online','acacia'),R.savannaAnimals);
assert.deepEqual(R.animalChoices(1,'online','oval'),R.forestAnimals);
assert(!R.animalChoices(11,'cpu','waterhole').includes('deer'));
assert(R.animalChoices(13,'trial','waterhole').includes('lioness'));
assert(!R.animalChoices(11,'trial','waterhole').includes('lioness'));
console.log('Regional rosters, unlocked equivalents and offline/online differences');
