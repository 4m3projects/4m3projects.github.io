const assert=require('node:assert/strict');
const {test}=require('node:test');
const H=require('../model.js');
function bought(){
 const s=H.initial();s.stage=1;
 for(const id of ['cage-1','item-house','wheel-27','sand-dwarf','item-hide','item-water','item-digbox','supply-food','supply-coolbox','bedding-safe']){
  assert.ok(H.addToCart(s,id).ok);
 }
 assert.equal(s.purchasedHousing,false);
 assert.equal(s.owned.length,0);
 assert.ok(H.orderCart(s).ok);
 s.stage=2;return s;
}
test('Unsuitable stock cannot enter the cart; ordering owns supplies without furnishing the floor',()=>{
 const s=H.initial();
 for(const id of ['cage-0','wheel-20','wheel-bars','bedding-scent'])assert.equal(H.addToCart(s,id).ok,false);
 assert.equal(s.cart.length,0);
 const t=bought();assert.ok(t.owned.includes('food')&&t.owned.includes('coolbox'));
 assert.equal(H.rects(t).length,0);
 assert.equal(H.moveFree(t,'food',20,20),false);
 assert.ok(H.safe(t));
});
test('Continuous coordinates, walls, collision and digbox front',()=>{
 const s=bought();
 assert.ok(H.moveFree(s,'house',18.31,13.07));
 assert.deepEqual(s.free.house,{x:18.31,y:13.07});
 assert.equal(H.moveFree(s,'wheel',18.31,13.07),false);
 assert.ok(H.moveFree(s,'wheel',120,0));
 assert.equal(H.rects(s).find(x=>x.id==='wheel').right,120);
 assert.ok(H.moveFree(s,'digbox',85,7));
 assert.equal(H.rects(s).find(x=>x.id==='digbox').front,s.width);
 assert.ok(H.support(s,'house'));assert.ok(H.moveFree(s,'house',20,14));
 assert.ok(s.supports.includes('house'));
 assert.ok(H.onRoof(s));assert.ok(s.waterOnHouse);
 assert.ok(H.moveFree(s,'water',60,16));assert.ok(!s.waterOnHouse);
 assert.deepEqual(H.safe(s).free,s.free);
 assert.ok(H.remove(s,'digbox'));assert.equal(H.placed(s,'digbox'),false);
});
test('Legacy slots load unchanged and convert one piece on first move',()=>{
 const s=bought();delete s.free;assert.ok(H.place(s,'house',0));delete s.free;
 assert.ok(H.support(s,'house'));
 const restored=H.safe(s);assert.equal(restored.slots[0],'house');
 assert.deepEqual(H.rects(s),H.rects(restored));
 assert.ok(H.moveFree(restored,'house',18,12));
 assert.equal(restored.slots[0],null);
 assert.ok(restored.supports.includes('house'));
});
test('A complete free plan survives spreading and moving in',()=>{
 const s=bought();
 for(const [id,x,y] of [['house',20,12],['wheel',95,13],['sand',20,37],['hide',63,33]]){
  assert.ok(H.moveFree(s,id,x,y));assert.ok(H.support(s,id));
 }
 assert.ok(H.onRoof(s));s.stage=3;assert.ok(H.spread(s));
 s.stage=4;s.moved=true;
 assert.ok(H.safe(s));
 assert.equal(H.moveFree(s,'house',30,20),false);
});
