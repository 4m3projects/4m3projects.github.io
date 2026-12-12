const test=require('node:test');
const assert=require('node:assert/strict');
const H=require('../model.js');
const F=require('../pflegestellen.js');
test('fictional shelters offer several individually identifiable animals',()=>{
 assert.ok(F.shelters.length>=2);
 const all=F.shelters.flatMap(s=>s.animals);
 assert.ok(F.shelters.every(s=>s.animals.length>=3));
 assert.equal(new Set(all.map(a=>a.id)).size,all.length);
 assert.deepEqual(new Set(all.map(a=>a.age)),new Set(['young','adult','senior']));
 assert.deepEqual(new Set(all.map(a=>a.sex)),new Set(['f','m']));
 assert.ok(all.every(a=>Object.hasOwn(H.species,a.species)&&a.note&&Number.isInteger(a.months)&&F.get(a.id)===a));
});
test('adoption is optional in saved data; incompatible/unknown IDs do not invalidate existing homes',()=>{
 const original=H.initial();delete original.petProfile;
 assert.equal(H.safe(original).petProfile,'');
 assert.equal(H.safe({...original,petProfile:'fips'}).petProfile,'fips');
 assert.equal(H.safe({...original,petProfile:'motte'}).petProfile,'');
 assert.equal(H.safe({...original,petProfile:'__proto__'}).petProfile,'');
 const existing=H.safe({...original,species:'gold',petProfile:'motte',stage:2,purchasedHousing:true,length:160,width:65,height:60});
 assert.equal(existing.petProfile,'motte');assert.deepEqual([existing.length,existing.width,existing.height],[160,65,60]);
});
